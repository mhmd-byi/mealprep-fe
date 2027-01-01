import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { AlertTriangle, Moon, RefreshCw, Sun, UtensilsCrossed } from "lucide-react";
import { EmptyState, Field, FilterSelect, RangePicker, ResultCount, SearchBox } from "./InventoryParts";
import {
  cardClass,
  errorText,
  formatDate,
  inputClass,
  inventoryApi,
  matchesSearch,
  monthStartKey,
  outlineButton,
  primaryButton,
  sortRows,
  todayKey,
  useInventoryQuery,
  useInventoryRefresh,
} from "./inventoryShared";

const SLOT_OPTIONS = [
  { value: "", label: "Lunch and dinner" },
  { value: "lunch", label: "Lunch only" },
  { value: "dinner", label: "Dinner only" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Sort: newest first" },
  { value: "oldest", label: "Sort: oldest first" },
  { value: "most-meals", label: "Sort: most meals served" },
  { value: "fewest-meals", label: "Sort: fewest meals served" },
  { value: "most-items", label: "Sort: most stock items used" },
  { value: "missing", label: "Sort: missing recipes first" },
];

const runKey = (run) => `${run.date} ${run.slot === "dinner" ? 2 : 1}`;

const SORTS = {
  newest: [runKey, "desc"],
  oldest: [runKey, "asc"],
  "most-meals": [(run) => run.mealsServed, "desc"],
  "fewest-meals": [(run) => run.mealsServed, "asc"],
  "most-items": [(run) => run.itemsUsed, "desc"],
  missing: [(run) => run.missing.reduce((sum, entry) => sum + (entry.portions || 0), 0), "desc"],
};

const reasonText = (entry, carbName) => {
  if (entry.reason === "not_in_library") return "isn't in the Meal Library, so it has no recipe";
  if (entry.reason === "no_recipe") return "has no recipe yet";
  return `has no quantities for ${carbName}`;
};

const groupPortions = (portions) => {
  const dishes = new Map();
  portions.forEach((entry) => {
    if (!dishes.has(entry.dishName)) dishes.set(entry.dishName, []);
    dishes.get(entry.dishName).push(entry);
  });
  return [...dishes.entries()];
};

const RunCard = ({ run, carbName, carbCode, onRecalculate, busy }) => {
  const navigate = useNavigate();
  const SlotIcon = run.slot === "dinner" ? Moon : Sun;
  return (
    <div className={`${cardClass} space-y-3`}>
      <div className="flex flex-wrap gap-3 justify-between items-start">
        <div className="flex gap-2.5 items-center">
          <span className={`flex justify-center items-center w-9 h-9 rounded-full ${run.slot === "dinner" ? "bg-indigo-50 text-indigo-600" : "bg-amber-50 text-amber-600"}`}>
            <SlotIcon className="w-4 h-4" />
          </span>
          <div>
            <p className="font-bold text-gray-900">
              {formatDate(run.date)} · {run.slot === "dinner" ? "Dinner" : "Lunch"}
            </p>
            <p className="text-xs text-gray-500">
              {run.mealsServed} meal{run.mealsServed === 1 ? "" : "s"} served · {run.itemsUsed} stock item{run.itemsUsed === 1 ? "" : "s"} used ·{" "}
              {run.runBy === "auto" ? "worked out automatically" : `recalculated by ${run.runBy}`}
            </p>
          </div>
        </div>
        <button type="button" className={outlineButton} disabled={busy} onClick={() => onRecalculate(run.date, run.slot)}>
          <RefreshCw className={`w-4 h-4 ${busy ? "animate-spin" : ""}`} />
          Recalculate
        </button>
      </div>

      {!run.hasMenu && run.mealsServed > 0 && (
        <p className="p-2.5 text-sm text-amber-800 bg-amber-50 rounded-lg border border-amber-200">No menu was published for this meal, so no stock was taken out.</p>
      )}

      {run.portions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {groupPortions(run.portions).map(([dishName, entries]) => (
            <div key={dishName} className="px-3 py-2 bg-gray-50 rounded-lg border border-gray-100">
              <p className="text-sm font-semibold text-gray-900">{dishName}</p>
              <p className="text-xs text-gray-500">{entries.map((entry) => `${carbCode(entry.carbTypeSlug)} ×${entry.portions}`).join(" · ")}</p>
            </div>
          ))}
        </div>
      )}

      {run.missing.length > 0 && (
        <div className="p-3 space-y-1 bg-amber-50 rounded-xl border border-amber-200">
          <p className="flex gap-2 items-center text-sm font-semibold text-amber-900">
            <AlertTriangle className="w-4 h-4" />
            Stock not taken out for these portions
          </p>
          <ul className="pl-6 space-y-0.5 text-sm list-disc text-amber-800">
            {run.missing.map((entry, index) => (
              <li key={`${entry.dishName}-${entry.carbTypeSlug}-${index}`}>
                <b>{entry.dishName}</b> ({carbName(entry.carbTypeSlug)}, {entry.portions} portion{entry.portions === 1 ? "" : "s"}) {reasonText(entry, carbName(entry.carbTypeSlug))}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => navigate("/dashboard/meal-library")} className="text-sm font-semibold text-theme-color-1 hover:underline">
            Add recipes in the Meal Library, then recalculate →
          </button>
        </div>
      )}
    </div>
  );
};

export const UsageTab = () => {
  const refresh = useInventoryRefresh();
  const [range, setRange] = useState({ start: monthStartKey(), end: todayKey() });
  const [manual, setManual] = useState({ date: todayKey(), slot: "both" });
  const [busyKey, setBusyKey] = useState("");
  const { data, isLoading } = useInventoryQuery("usage", range);
  const [slot, setSlot] = useState("");
  const [dish, setDish] = useState("");
  const [missingOnly, setMissingOnly] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const runs = useMemo(() => data?.runs || [], [data]);
  const visible = useMemo(() => {
    const [getter, dir] = SORTS[sortBy];
    return sortRows(
      runs.filter(
        (run) =>
          (!slot || run.slot === slot) &&
          (!missingOnly || run.missing.length > 0 || (!run.hasMenu && run.mealsServed > 0)) &&
          matchesSearch(dish, [...run.portions.map((entry) => entry.dishName), ...run.missing.map((entry) => entry.dishName)])
      ),
      getter,
      dir
    );
  }, [runs, slot, dish, missingOnly, sortBy]);
  const filtered = Boolean(slot || dish || missingOnly);
  const clearFilters = () => {
    setSlot("");
    setDish("");
    setMissingOnly(false);
  };
  const carbs = new Map((data?.carbTypes || []).map((carbType) => [carbType.slug, carbType]));
  const carbName = (slug) => carbs.get(slug)?.name || (slug === "unknown" ? "no carb type" : slug);
  const carbCode = (slug) => carbs.get(slug)?.shortCode || (slug === "unknown" ? "—" : slug);

  const recalculate = async (date, slot) => {
    const key = `${date}-${slot}`;
    try {
      setBusyKey(key);
      await inventoryApi.post("usage/recalculate", { date, slot });
      toast.success(`Recalculated ${slot === "both" ? "lunch and dinner" : slot} for ${formatDate(date)}.`);
      refresh();
    } catch (error) {
      toast.error(errorText(error, "Could not recalculate."));
    } finally {
      setBusyKey("");
    }
  };

  return (
    <div className="space-y-4">
      <div className={`${cardClass} space-y-3`}>
        <p className="text-sm text-gray-600">
          After the 10:45 lunch and 4:45 dinner deliveries, stock is taken out using each dish's recipe for every customer's carb type. Veg customers count for veg
          dishes, non-veg customers for non-veg dishes, and everyone for shared dishes like rice and salad. If you fix a recipe or a menu afterwards, recalculate
          that day.
        </p>
        <div className="flex flex-wrap gap-3 items-end">
          <Field label="Day">
            <input type="date" className={`${inputClass} w-auto`} value={manual.date} max={todayKey()} onChange={(e) => e.target.value && setManual({ ...manual, date: e.target.value })} />
          </Field>
          <Field label="Meal">
            <select className={`${inputClass} w-auto`} value={manual.slot} onChange={(e) => setManual({ ...manual, slot: e.target.value })}>
              <option value="both">Lunch and dinner</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
            </select>
          </Field>
          <button type="button" className={primaryButton} disabled={Boolean(busyKey)} onClick={() => recalculate(manual.date, manual.slot)}>
            <RefreshCw className={`w-4 h-4 ${busyKey === `${manual.date}-${manual.slot}` ? "animate-spin" : ""}`} />
            Recalculate
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 items-center">
          <RangePicker start={range.start} end={range.end} onChange={setRange} />
          <FilterSelect label="Meal" value={slot} onChange={setSlot} options={SLOT_OPTIONS} />
          <FilterSelect label="Sort" value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} />
          <label className="flex gap-2 items-center text-sm text-gray-700">
            <input type="checkbox" checked={missingOnly} onChange={(e) => setMissingOnly(e.target.checked)} className="rounded text-theme-color-1 focus:ring-theme-color-1" />
            Only with missing recipes
          </label>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <SearchBox value={dish} onChange={setDish} placeholder="Search by dish..." />
        </div>
        {runs.length > 0 && <ResultCount shown={visible.length} total={runs.length} noun="meals" filtered={filtered} onClear={clearFilters} />}
      </div>

      {isLoading ? (
        <p className="py-8 text-center text-gray-500">Loading meal usage...</p>
      ) : runs.length === 0 ? (
        <div className={cardClass}>
          <EmptyState icon={UtensilsCrossed} title="No meal usage in these dates">
            Usage is recorded automatically after each delivery once at least one dish has a recipe. To fill in earlier days, recalculate them above.
          </EmptyState>
        </div>
      ) : visible.length === 0 ? (
        <div className={cardClass}>
          <p className="py-6 text-sm text-center text-gray-500">No meals match.</p>
        </div>
      ) : (
        visible.map((run) => (
          <RunCard
            key={run._id}
            run={run}
            carbName={carbName}
            carbCode={carbCode}
            busy={busyKey === `${run.date}-${run.slot}`}
            onRecalculate={recalculate}
          />
        ))
      )}
    </div>
  );
};
