import { useMemo, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { CheckSquare, Download, FlaskConical, Palette, Pencil, Printer, RefreshCw, Search, Square, Tag } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { useCarbLookup } from "../../../carbTypes";
import { getCoverageCodeFromMealCounts } from "../../../mealDeliveryLabel";
import {
  LABEL_TEXTS_KEY,
  SAMPLE_LABEL,
  applyLabelText,
  buildLabel,
  fetchLabelTexts,
  formatLabelDate,
  indexLabelTexts,
  labelDietText,
  mergeDesign,
  printLabels,
  useLabelSettings,
} from "../../../labelDesign";
import { downloadXlsx } from "../../../xlsxWriter";
import { LabelDesignPopup } from "./LabelDesignPopup";
import { LabelEditPopup } from "./LabelEditPopup";
import { LabelPreview, LabelStyles, previewScale } from "./LabelPreview";

const SCOPE = "mpl-saved";

const SLOTS = [
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
];

const DIETS = [
  { key: "all", label: "All diets" },
  { key: "veg", label: "Veg" },
  { key: "non-veg", label: "Non-veg" },
];

const SORTS = [
  { key: "packing", label: "Diet, then carb type" },
  { key: "name", label: "Name A–Z" },
  { key: "list", label: "Delivery list order" },
];

const EXCEL_COLUMNS = [
  { header: "Name", width: 26 },
  { header: "Address", width: 52 },
  { header: "Date", width: 14 },
  { header: "Mobile", width: 14 },
  { header: "Macros", width: 32 },
  { header: "Diet", width: 10 },
  { header: "Carb Code", width: 11 },
  { header: "Carb Type", width: 26 },
  { header: "Tag", width: 12 },
  { header: "Website", width: 24 },
  { header: "Meal", width: 9 },
];

const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

const fetchRows = async (date, slot) => {
  const { data } = await axios.get(`${process.env.REACT_APP_API_URL}subscription/get-meal-delivery-details`, {
    params: { date, mealType: slot },
    headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
  });
  return Array.isArray(data) ? data : [];
};

const pillClass = (active) =>
  `px-3 py-1.5 text-xs font-semibold rounded-full transition-colors ${active ? "bg-theme-color-1 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`;

const fieldClass =
  "block h-10 rounded-lg border-0 px-3 text-sm text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-theme-color-1";

const outlineButton =
  "flex gap-2 items-center px-3.5 py-2 text-sm font-semibold bg-white rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white disabled:opacity-50 disabled:pointer-events-none";

const compare = (a, b) => a.localeCompare(b, "en", { sensitivity: "base" });

export const Labels = () => {
  const carbs = useCarbLookup();
  const settingsQuery = useLabelSettings();
  const design = useMemo(() => mergeDesign(settingsQuery.data?.design), [settingsQuery.data]);

  const [date, setDate] = useState(todayKey);
  const [slot, setSlot] = useState("lunch");
  const [search, setSearch] = useState("");
  const [diet, setDiet] = useState("all");
  const [carb, setCarb] = useState("all");
  const [sort, setSort] = useState("packing");
  const [selected, setSelected] = useState(() => new Set());
  const [showDesign, setShowDesign] = useState(false);
  const [editing, setEditing] = useState(null);

  const rowsQuery = useQuery({
    queryKey: ["label-rows", date, slot],
    queryFn: () => fetchRows(date, slot),
    enabled: /^\d{4}-\d{2}-\d{2}$/.test(date),
  });

  const textsQuery = useQuery({
    queryKey: [LABEL_TEXTS_KEY, date, slot],
    queryFn: () => fetchLabelTexts(date, slot),
    enabled: /^\d{4}-\d{2}-\d{2}$/.test(date),
  });
  const texts = useMemo(() => indexLabelTexts(textsQuery.data), [textsQuery.data]);

  const entries = useMemo(
    () =>
      (rowsQuery.data || []).map((row, index) => {
        const base = buildLabel(row, { coverageCode: getCoverageCodeFromMealCounts(row), date, carbs });
        return {
          key: `${row.userId || "row"}-${index}`,
          index,
          row,
          base,
          label: applyLabelText(base, texts.saved.get(base.id), texts.edits.get(base.id)),
        };
      }),
    [rowsQuery.data, date, carbs, texts]
  );

  const carbOptions = useMemo(() => {
    const slugs = [...new Set(entries.map((entry) => entry.row.carbType).filter(Boolean))];
    return slugs.map((slug) => ({ slug, label: carbs.label(slug) })).sort((a, b) => compare(a.label, b.label));
  }, [entries, carbs]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = entries.filter((entry) => {
      if (diet !== "all" && entry.label.dietType !== diet) return false;
      if (carb !== "all" && entry.row.carbType !== carb) return false;
      if (!term) return true;
      return [entry.label.name, entry.label.mobile, entry.label.address].some((value) => value.toLowerCase().includes(term));
    });
    if (sort === "name") return [...list].sort((a, b) => compare(a.label.name, b.label.name));
    if (sort === "packing") {
      return [...list].sort(
        (a, b) =>
          (a.label.dietType === b.label.dietType ? 0 : a.label.dietType === "veg" ? -1 : 1) ||
          compare(a.label.carbCode, b.label.carbCode) ||
          compare(a.label.name, b.label.name)
      );
    }
    return list;
  }, [entries, search, diet, carb, sort]);

  const counts = useMemo(() => {
    const byCarb = new Map();
    visible.forEach((entry) => {
      const code = entry.label.carbCode || "—";
      byCarb.set(code, (byCarb.get(code) || 0) + 1);
    });
    return {
      edited: visible.filter((entry) => entry.label.isEdited).length,
      veg: visible.filter((entry) => entry.label.dietType === "veg").length,
      nonVeg: visible.filter((entry) => entry.label.dietType === "non-veg").length,
      byCarb: [...byCarb.entries()].sort((a, b) => compare(a[0], b[0])),
    };
  }, [visible]);

  const chosen = visible.filter((entry) => selected.has(entry.key));
  const toPrint = chosen.length > 0 ? chosen : visible;
  const allShownSelected = visible.length > 0 && chosen.length === visible.length;
  const slotLabel = SLOTS.find((item) => item.key === slot)?.label || "";
  const scale = previewScale(design, 88);

  const toggle = (key) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const toggleAll = () => setSelected(allShownSelected ? new Set() : new Set(visible.map((entry) => entry.key)));

  const changeDay = (update) => {
    setSelected(new Set());
    setCarb("all");
    update();
  };

  const print = (list) => {
    if (list.length === 0) return;
    printLabels(
      list.map((entry) => entry.label),
      design,
      `Labels ${formatLabelDate(date)} ${slotLabel}`
    );
  };

  const testPrint = () => printLabels([{ ...SAMPLE_LABEL, date: formatLabelDate(date) }], design, "Test label");

  const exportExcel = () => {
    if (toPrint.length === 0) return;
    const up = (value) => (design.uppercase ? String(value || "").toUpperCase() : String(value || ""));
    downloadXlsx(`Labels ${formatLabelDate(date)} ${slotLabel}`, {
      sheetName: `${slotLabel} ${formatLabelDate(date)}`,
      columns: EXCEL_COLUMNS,
      rows: toPrint.map(({ label }) => [
        up(label.name),
        up(label.address),
        up(label.date),
        label.mobile,
        up(label.macros),
        up(labelDietText(label, design)),
        up(label.carbCode),
        up(label.carbName),
        up(label.tag),
        up(design.websiteText),
        slotLabel,
      ]),
    });
    toast.success(`Exported ${toPrint.length} ${toPrint.length === 1 ? "label" : "labels"} to Excel.`);
  };

  const previewLabel = visible[0]?.label || { ...SAMPLE_LABEL, date: formatLabelDate(date) };

  return (
    <DashboardLayoutComponent>
      <LabelStyles design={design} scope={SCOPE} />
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-5 w-full">
          <div className="flex flex-wrap gap-3 justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Labels</h2>
              <p className="text-sm text-gray-500">
                The sticker for every lunch or dinner box, shown exactly as it will print. Press Edit on a label to change it, then print
                straight to the label printer or export to Excel for OpenLabel+.
              </p>
            </div>
            <button type="button" data-tour="lbl-design" onClick={() => setShowDesign(true)} className={outlineButton}>
              <Palette className="w-4 h-4" />
              Label design
            </button>
          </div>

          <div data-tour="lbl-controls" className="p-4 space-y-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex flex-wrap gap-3 items-center">
              <input type="date" value={date} onChange={(event) => event.target.value && changeDay(() => setDate(event.target.value))} className={fieldClass} />
              <div className="flex gap-2">
                {SLOTS.map((item) => (
                  <button key={item.key} type="button" onClick={() => changeDay(() => setSlot(item.key))} className={pillClass(slot === item.key)}>
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => rowsQuery.refetch()}
                disabled={rowsQuery.isFetching}
                className="flex gap-1.5 items-center px-3 py-1.5 text-xs font-semibold text-gray-600 rounded-lg hover:bg-gray-100 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${rowsQuery.isFetching ? "animate-spin" : ""}`} />
                Refresh
              </button>
            </div>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 w-4 h-4 text-gray-400 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name, mobile or address"
                  className={`${fieldClass} w-full pl-9`}
                />
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                {DIETS.map((item) => (
                  <button key={item.key} type="button" onClick={() => setDiet(item.key)} className={pillClass(diet === item.key)}>
                    {item.label}
                  </button>
                ))}
                <select value={carb} onChange={(event) => setCarb(event.target.value)} className={fieldClass} aria-label="Carb type">
                  <option value="all">All carb types</option>
                  {carbOptions.map((option) => (
                    <option key={option.slug} value={option.slug}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <select value={sort} onChange={(event) => setSort(event.target.value)} className={fieldClass} aria-label="Sort">
                  {SORTS.map((option) => (
                    <option key={option.key} value={option.key}>
                      Sort: {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 xl:flex-row xl:justify-between xl:items-center">
            <div data-tour="lbl-summary" className="flex flex-wrap gap-2 items-center text-sm">
              <span className="font-bold text-gray-900">
                {visible.length} {visible.length === 1 ? "label" : "labels"}
              </span>
              <span className="px-2.5 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">{counts.veg} veg</span>
              <span className="px-2.5 py-1 text-xs font-semibold text-red-700 bg-red-50 rounded-full">{counts.nonVeg} non-veg</span>
              {counts.edited > 0 && (
                <span className="px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-100 rounded-full">{counts.edited} edited</span>
              )}
              {counts.byCarb.map(([code, count]) => (
                <span key={code} className="px-2.5 py-1 text-xs font-semibold text-gray-700 bg-gray-100 rounded-full">
                  {code} {count}
                </span>
              ))}
            </div>
            <div data-tour="lbl-actions" className="flex flex-wrap gap-2">
              <button type="button" onClick={toggleAll} disabled={visible.length === 0} className={outlineButton}>
                {allShownSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                {allShownSelected ? "Clear ticks" : "Tick all"}
              </button>
              <button type="button" onClick={testPrint} className={outlineButton}>
                <FlaskConical className="w-4 h-4" />
                Test print
              </button>
              <button type="button" onClick={exportExcel} disabled={toPrint.length === 0} className={outlineButton}>
                <Download className="w-4 h-4" />
                Export Excel{chosen.length > 0 ? ` (${chosen.length})` : ""}
              </button>
              <button
                type="button"
                onClick={() => print(toPrint)}
                disabled={toPrint.length === 0}
                className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black disabled:opacity-50 disabled:pointer-events-none"
              >
                <Printer className="w-4 h-4" />
                {chosen.length > 0 ? `Print ticked (${chosen.length})` : `Print all (${visible.length})`}
              </button>
            </div>
          </div>

          {rowsQuery.isLoading ? (
            <p className="py-10 text-sm text-center text-gray-500">Loading labels...</p>
          ) : rowsQuery.isError ? (
            <p className="py-10 text-sm text-center text-red-600">Could not load the deliveries for this day. Press Refresh to try again.</p>
          ) : visible.length === 0 ? (
            <div className="flex flex-col gap-2 items-center py-12 text-center bg-white rounded-2xl border border-gray-100 shadow-sm">
              <Tag className="w-9 h-9 text-gray-300" />
              <p className="font-semibold text-gray-700">{entries.length === 0 ? `No ${slotLabel.toLowerCase()} deliveries on this day` : "No labels match"}</p>
              <p className="max-w-md text-sm text-gray-500">
                {entries.length === 0 ? "Pick another date, or switch between Lunch and Dinner." : "Clear the search or change the filters."}
              </p>
            </div>
          ) : (
            <div data-tour="lbl-grid" className="grid grid-cols-1 gap-4 sm:grid-cols-[repeat(auto-fill,minmax(360px,1fr))]">
              {visible.map((entry, position) => {
                const isSelected = selected.has(entry.key);
                return (
                  <div
                    key={entry.key}
                    className={`flex flex-col gap-3 p-3 bg-white rounded-2xl border shadow-sm ${isSelected ? "border-theme-color-1 ring-1 ring-theme-color-1" : "border-gray-100"}`}
                  >
                    <div className="flex gap-2 justify-between items-center">
                      <label className="flex flex-1 gap-2 items-center min-w-0 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggle(entry.key)}
                          className="w-4 h-4 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
                        />
                        <span className="text-sm font-semibold text-gray-900 truncate">{entry.label.name || "No name"}</span>
                      </label>
                      <div className="flex flex-shrink-0 gap-1">
                        <button
                          type="button"
                          data-tour={position === 0 ? "lbl-edit" : undefined}
                          onClick={() => setEditing(entry)}
                          className="flex gap-1.5 items-center px-2.5 py-1.5 text-xs font-semibold text-gray-600 rounded-lg hover:bg-gray-100"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => print([entry])}
                          className="flex gap-1.5 items-center px-2.5 py-1.5 text-xs font-semibold rounded-lg text-theme-color-1 hover:bg-green-50"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Print
                        </button>
                      </div>
                    </div>
                    {(entry.label.isEdited || entry.label.hasSavedText) && (
                      <div className="flex flex-wrap gap-1.5">
                        {entry.label.isEdited && (
                          <span className="px-2 py-0.5 text-[11px] font-semibold text-amber-800 bg-amber-100 rounded-full">Edited for this print</span>
                        )}
                        {entry.label.hasSavedText && (
                          <span className="px-2 py-0.5 text-[11px] font-semibold text-blue-700 bg-blue-50 rounded-full">Saved label name or address</span>
                        )}
                      </div>
                    )}
                    <div className="flex justify-center">
                      <LabelPreview label={entry.label} design={design} scope={SCOPE} scale={scale} />
                    </div>
                    {!entry.label.macros && design.show.macros && (
                      <p className="text-xs text-amber-700">No macros: add nutrition to the {entry.label.carbName} carb type in Manage Carb Types.</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {editing && (
        <LabelEditPopup
          key={editing.key}
          entry={editing}
          saved={texts.saved.get(editing.base.id) || null}
          edit={texts.edits.get(editing.base.id) || null}
          design={design}
          date={date}
          slot={slot}
          slotLabel={slotLabel}
          onClose={() => setEditing(null)}
        />
      )}

      {showDesign && <LabelDesignPopup settings={settingsQuery.data} previewLabel={previewLabel} onClose={() => setShowDesign(false)} />}
    </DashboardLayoutComponent>
  );
};

export default Labels;
