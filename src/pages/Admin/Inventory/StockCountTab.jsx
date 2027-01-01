import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ClipboardCheck } from "lucide-react";
import { EmptyState, Field, FilterSelect, ResultCount, SearchBox } from "./InventoryParts";
import {
  cardClass,
  errorText,
  formatDate,
  formatQty,
  formatSignedQty,
  inputClass,
  inventoryApi,
  itemsByCategory,
  matchesSearch,
  primaryButton,
  sortRows,
  todayKey,
  useInventoryQuery,
  useInventoryRefresh,
} from "./inventoryShared";

const SHOW_OPTIONS = [
  { value: "", label: "All items" },
  { value: "todo", label: "Not counted yet" },
  { value: "counted", label: "Counted (entered)" },
  { value: "different", label: "Counted with a difference" },
  { value: "negative", label: "Below zero in the system" },
];

const SORT_OPTIONS = [
  { value: "category", label: "Group by category" },
  { value: "name", label: "Sort: A to Z" },
  { value: "system-desc", label: "Sort: most in system" },
  { value: "system-asc", label: "Sort: least in system" },
  { value: "difference", label: "Sort: biggest difference" },
];

export const StockCountTab = () => {
  const refresh = useInventoryRefresh();
  const [date, setDate] = useState(todayKey());
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [show, setShow] = useState("");
  const [sortBy, setSortBy] = useState("category");
  const [counts, setCounts] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const { data, isLoading } = useInventoryQuery("items", { asOf: date });

  const items = useMemo(() => (data?.items || []).filter((item) => item.isActive), [data]);
  const categories = useMemo(() => [...new Set(items.map((item) => item.categoryName || "Other"))].sort(), [items]);
  const differenceOf = (item) => (counts[item._id] === undefined || counts[item._id] === "" ? null : Number(counts[item._id]) - item.balance);
  const keep = (item) => {
    const difference = differenceOf(item);
    if (show === "todo") return difference === null;
    if (show === "counted") return difference !== null;
    if (show === "different") return difference !== null && Math.abs(difference) >= 0.001;
    if (show === "negative") return item.balance < 0;
    return true;
  };
  const visible = items.filter((item) => matchesSearch(search, [item.name]) && (!category || (item.categoryName || "Other") === category) && keep(item));
  const groups =
    sortBy === "category"
      ? itemsByCategory(sortRows(visible, (item) => item.name))
      : [
          [
            "",
            sortBy === "name"
              ? sortRows(visible, (item) => item.name)
              : sortBy === "difference"
              ? sortRows(visible, (item) => (differenceOf(item) === null ? null : Math.abs(differenceOf(item))), "desc")
              : sortRows(visible, (item) => item.balance, sortBy === "system-desc" ? "desc" : "asc"),
          ],
        ];
  const filtered = Boolean(search || category || show);
  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setShow("");
  };
  const filled = Object.entries(counts).filter(([, value]) => value !== "");
  const differences = filled.filter(([itemId, value]) => {
    const item = items.find((entry) => entry._id === itemId);
    return item && Math.abs(Number(value) - item.balance) >= 0.001;
  }).length;

  const save = async () => {
    if (isSaving) return;
    if (filled.length === 0) return toast.error("Enter the counted quantity for at least one item.");
    if (!window.confirm(`Save the count for ${filled.length} item${filled.length === 1 ? "" : "s"} on ${formatDate(date)}? ${differences} will be corrected.`)) return;
    try {
      setIsSaving(true);
      const result = await inventoryApi.post("stock-count", {
        date,
        note,
        counts: filled.map(([itemId, counted]) => ({ itemId, counted: Number(counted) })),
      });
      toast.success(`Count saved: ${result.checked} checked, ${result.adjusted} corrected.`);
      setCounts({});
      setNote("");
      refresh();
    } catch (error) {
      toast.error(errorText(error, "Could not save the count."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className={`${cardClass} space-y-3`}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Field label="Count date" hint="Includes everything recorded up to the end of this day. Count after dinner has gone out.">
            <input
              type="date"
              className={inputClass}
              value={date}
              max={todayKey()}
              onChange={(e) => {
                if (!e.target.value) return;
                setDate(e.target.value);
                setCounts({});
              }}
            />
          </Field>
          <Field label="Note (optional)">
            <input className={inputClass} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Monthly count" />
          </Field>
          <div className="flex items-end">
            <button type="button" className={`${primaryButton} justify-center w-full`} disabled={isSaving || filled.length === 0} onClick={save}>
              <ClipboardCheck className="w-4 h-4" />
              {isSaving ? "Saving..." : `Save count${filled.length ? ` (${filled.length})` : ""}`}
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-500">
          Enter what's actually on the shelf. Any difference from the system quantity is saved as a correction, so the closing balance matches what you counted. Leave an item empty to skip it.
        </p>
      </div>

      <div className={cardClass}>
        {isLoading ? (
          <p className="py-8 text-center text-gray-500">Loading items...</p>
        ) : items.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="No stock items yet">
            Add stock items in the Items &amp; opening tab first.
          </EmptyState>
        ) : (
          <>
            <div className="mb-3 space-y-2">
              <div className="flex flex-wrap gap-2 items-center">
                <SearchBox value={search} onChange={setSearch} placeholder="Search items..." />
                <FilterSelect label="Category" value={category} onChange={setCategory} options={[{ value: "", label: "All categories" }, ...categories.map((name) => ({ value: name, label: name }))]} />
                <FilterSelect label="Show" value={show} onChange={setShow} options={SHOW_OPTIONS} />
                <FilterSelect label="Sort" value={sortBy} onChange={setSortBy} options={SORT_OPTIONS} />
              </div>
              <ResultCount shown={visible.length} total={items.length} noun="items" filtered={filtered} onClear={clearFilters} />
            </div>
            {visible.length === 0 && <p className="py-6 text-sm text-center text-gray-500">No items match.</p>}
            <div className="space-y-4">
              {groups.filter(([, group]) => group.length > 0).map(([groupName, group]) => (
                <div key={groupName || "all"}>
                  {groupName && <p className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">{groupName}</p>}
                  <div className="rounded-xl border border-gray-100 divide-y divide-gray-100">
                    {group.map((item) => {
                      const value = counts[item._id] ?? "";
                      const difference = value === "" ? null : Number(value) - item.balance;
                      return (
                        <div key={item._id} className="grid grid-cols-[1fr_auto] gap-3 items-center px-3 py-2 sm:grid-cols-[1fr_140px_160px_120px]">
                          <p className="font-semibold text-gray-900">{item.name}</p>
                          <p className="hidden text-sm text-right text-gray-600 sm:block">
                            System: <b className={item.balance < 0 ? "text-red-600" : "text-gray-900"}>{formatQty(item.balance, item.unit)}</b>
                          </p>
                          <div className="flex gap-1.5 items-center">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              value={value}
                              onChange={(e) => setCounts((current) => ({ ...current, [item._id]: e.target.value }))}
                              placeholder="Counted"
                              className={`${inputClass} text-right`}
                            />
                            <span className="w-12 text-xs text-gray-500">{item.unit}</span>
                          </div>
                          <p
                            className={`hidden text-sm font-semibold text-right sm:block ${
                              difference === null ? "text-gray-300" : Math.abs(difference) < 0.001 ? "text-gray-500" : difference < 0 ? "text-red-600" : "text-theme-color-1"
                            }`}
                          >
                            {difference === null ? "—" : Math.abs(difference) < 0.001 ? "Matches" : formatSignedQty(difference, item.unit)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
