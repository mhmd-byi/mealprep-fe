import { useMemo, useState } from "react";
import { AlertTriangle, Boxes, Download } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import { useCarbLookup } from "../../../carbTypes";
import { downloadCSV } from "../Finance-Dashboard/exportCsv";
import { EmptyState, FilterSelect, RangePicker, ResultCount, SearchBox, SortTh, Tile, useSort } from "./InventoryParts";
import {
  KIND_LABELS,
  cardClass,
  formatDate,
  formatINR,
  formatQty,
  formatSignedQty,
  matchesSearch,
  monthStartKey,
  outlineButton,
  sortRows,
  todayKey,
  useInventoryQuery,
} from "./inventoryShared";

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const STATUS_OPTIONS = [
  { value: "", label: "All items" },
  { value: "low", label: "Low stock or below zero" },
  { value: "below", label: "Below zero" },
  { value: "moved", label: "Used or bought in these dates" },
  { value: "idle", label: "No movement in these dates" },
  { value: "active", label: "Active items only" },
  { value: "archived", label: "Archived items only" },
];

const keepStatus = (status) => (line) => {
  const moved = line.purchased || line.used || line.wasted || line.adjusted;
  if (status === "low") return line.isLow || line.closing < 0;
  if (status === "below") return line.closing < 0;
  if (status === "moved") return Boolean(moved);
  if (status === "idle") return !moved;
  if (status === "active") return line.isActive;
  if (status === "archived") return !line.isActive;
  return true;
};

const SORT_VALUE = {
  name: (line) => line.name,
  opening: (line) => line.opening,
  purchased: (line) => line.purchased,
  used: (line) => line.used,
  wasted: (line) => line.wasted,
  adjusted: (line) => line.adjusted,
  closing: (line) => line.closing,
  value: (line) => line.value,
};

const exportSummary = (data, lines) => {
  const header = ["Item", "Category", "Unit", "Opening", "Purchased", "Used in meals", "Wasted", "Count corrections", "Closing", "Avg cost per unit", "Closing value", "Low stock"];
  const rows = lines.map((line) => [
    line.name,
    line.categoryName,
    line.unit,
    line.opening,
    line.purchased,
    line.used,
    line.wasted,
    line.adjusted,
    line.closing,
    line.avgCost,
    line.value,
    line.isLow ? "Yes" : "",
  ]);
  const csv = [[`Stock summary ${data.start} to ${data.end}`], [], header, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  downloadCSV(csv, `stock-summary-${data.start}-to-${data.end}.csv`);
};

const usageDetail = (movement, carbs) =>
  (movement.breakdown || [])
    .map((entry) => `${entry.dishName}: ${carbs.shortCode(entry.carbTypeSlug)} ×${entry.portions}`)
    .join(" · ");

const movementDetail = (movement, carbs) => {
  if (movement.kind === "usage") return `${movement.slot === "dinner" ? "Dinner" : "Lunch"} · ${usageDetail(movement, carbs)}`;
  if (movement.kind === "purchase") {
    return [movement.amount ? `${formatINR(movement.amount)} (${formatINR(movement.unitCost)} each)` : "", movement.supplier, movement.note].filter(Boolean).join(" · ");
  }
  if (movement.kind === "adjustment") {
    return `Counted ${formatQty(movement.countedQuantity, movement.unit)}, system had ${formatQty(movement.systemQuantity, movement.unit)}${movement.note && movement.note !== "Stock count" ? ` · ${movement.note}` : ""}`;
  }
  return movement.note;
};

const HistoryPopup = ({ item, start, end, onClose }) => {
  const carbs = useCarbLookup();
  const { data, isLoading } = useInventoryQuery(`items/${item._id}/history`, { start, end });
  return (
    <Popup
      isOpen
      onClose={onClose}
      title={`${item.name} · ${formatDate(start)} to ${formatDate(end)}`}
      maxWidthClass="max-w-3xl"
      content={
        isLoading || !data ? (
          <p className="py-6 text-center text-gray-500">Loading history...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-100">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Entry</th>
                  <th className="py-2 pr-3">Details</th>
                  <th className="py-2 pr-3 text-right">Change</th>
                  <th className="py-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="bg-gray-50">
                  <td className="py-2 pr-3 text-gray-500">{formatDate(start)}</td>
                  <td className="py-2 pr-3 font-semibold text-gray-700" colSpan={3}>
                    Balance at the start
                  </td>
                  <td className="py-2 font-semibold text-right text-gray-900">{formatQty(data.openingBalance, item.unit)}</td>
                </tr>
                {data.movements.map((movement) => (
                  <tr key={movement._id} className="align-top">
                    <td className="py-2 pr-3 text-gray-600 whitespace-nowrap">{formatDate(movement.date)}</td>
                    <td className="py-2 pr-3 font-medium text-gray-900 whitespace-nowrap">{KIND_LABELS[movement.kind]}</td>
                    <td className="py-2 pr-3 text-xs text-gray-500">{movementDetail(movement, carbs)}</td>
                    <td className={`py-2 pr-3 text-right whitespace-nowrap font-semibold ${movement.quantity < 0 ? "text-red-600" : "text-theme-color-1"}`}>
                      {formatSignedQty(movement.quantity, item.unit)}
                    </td>
                    <td className="py-2 text-right text-gray-900 whitespace-nowrap">{formatQty(movement.balance, item.unit)}</td>
                  </tr>
                ))}
                <tr className="bg-green-50">
                  <td className="py-2 pr-3 text-gray-500">{formatDate(end)}</td>
                  <td className="py-2 pr-3 font-semibold text-gray-700" colSpan={3}>
                    Closing balance
                  </td>
                  <td className={`py-2 font-bold text-right ${data.closingBalance < 0 ? "text-red-600" : "text-gray-900"}`}>{formatQty(data.closingBalance, item.unit)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )
      }
      buttons={[{ label: "Close", onClick: onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" }]}
    />
  );
};

export const StockTab = ({ onGoTo }) => {
  const [range, setRange] = useState({ start: monthStartKey(), end: todayKey() });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, onSort] = useSort({ key: "name", dir: "asc" });
  const [historyItem, setHistoryItem] = useState(null);
  const { data, isLoading } = useInventoryQuery("summary", range);

  const lines = useMemo(() => data?.lines || [], [data]);
  const categories = useMemo(() => [...new Set(lines.map((line) => line.categoryName || "Other"))].sort(), [lines]);
  const visible = useMemo(
    () =>
      sortRows(
        lines.filter((line) => matchesSearch(search, [line.name]) && (!category || (line.categoryName || "Other") === category)).filter(keepStatus(status)),
        SORT_VALUE[sort.key],
        sort.dir
      ),
    [lines, search, category, status, sort]
  );
  const filtered = Boolean(search || category || status);
  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setStatus("");
  };

  if (!isLoading && lines.length === 0) {
    return (
      <div data-tour="inv-setup" className={cardClass}>
        <EmptyState icon={Boxes} title="Set up your inventory">
          <ol className="mt-2 space-y-1 text-left list-decimal list-inside">
            <li>Add your stock items (paneer, vegetables, sauces…) in the Items &amp; opening tab.</li>
            <li>Enter the opening balance of each item on the day you start.</li>
            <li>Add a recipe for each dish in the Meal Library, per carb type.</li>
            <li>Record purchases as stock comes in. Meal usage is then taken out automatically after each delivery.</li>
          </ol>
          <button type="button" className={`${outlineButton} mt-4`} onClick={() => onGoTo("items")}>
            Go to Items &amp; opening
          </button>
        </EmptyState>
      </div>
    );
  }

  const totals = data?.totals || {};

  return (
    <div className="space-y-4">
      <div data-tour="inv-range" className="flex flex-wrap gap-3 justify-between items-center">
        <RangePicker start={range.start} end={range.end} onChange={setRange} />
        <button type="button" className={outlineButton} disabled={!data} onClick={() => exportSummary(data, visible)}>
          <Download className="w-4 h-4" />
          Export (Excel)
        </button>
      </div>

      <div data-tour="inv-tiles" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Stock value" value={formatINR(totals.stockValue)} hint={`On ${formatDate(range.end)}, at average cost`} />
        <Tile label="Purchases" value={formatINR(totals.purchaseSpend)} hint="In the dates shown" />
        <Tile
          label="Low stock"
          value={totals.lowStock ?? "—"}
          tone={totals.lowStock ? "text-amber-600" : ""}
          hint={totals.belowZero ? `${totals.belowZero} below zero` : "At or under the low-stock level"}
        />
        <Tile label="Meals served" value={totals.mealsServed ?? "—"} hint={totals.usageWarnings ? `${totals.usageWarnings} meal(s) with missing recipes` : "Counted for stock usage"} />
      </div>

      {totals.usageWarnings > 0 && (
        <button
          type="button"
          onClick={() => onGoTo("usage")}
          className="flex gap-2 items-center p-3 w-full text-sm text-left text-amber-800 bg-amber-50 rounded-xl border border-amber-200 hover:bg-amber-100"
        >
          <AlertTriangle className="flex-shrink-0 w-4 h-4" />
          Some dishes were served without a recipe, so their stock wasn't taken out. See Meal usage.
        </button>
      )}

      <div data-tour="inv-table" className={cardClass}>
        <div data-tour="inv-filters" className="flex flex-wrap gap-2 items-center mb-2">
          <SearchBox value={search} onChange={setSearch} placeholder="Search items..." />
          <FilterSelect
            label="Category"
            value={category}
            onChange={setCategory}
            options={[{ value: "", label: "All categories" }, ...categories.map((name) => ({ value: name, label: name }))]}
          />
          <FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
        </div>
        <div className="mb-3">
          <ResultCount shown={visible.length} total={lines.length} noun="items" filtered={filtered} onClear={clearFilters} />
        </div>

        {isLoading ? (
          <p className="py-8 text-center text-gray-500">Loading stock...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead data-tour="inv-sort">
                <tr className="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-100">
                  <SortTh label="Item" column="name" sort={sort} onSort={onSort} />
                  <SortTh label="Opening" column="opening" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Purchased" column="purchased" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Used" column="used" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Wasted" column="wasted" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Corrections" column="adjusted" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Closing" column="closing" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Value" column="value" sort={sort} onSort={onSort} numeric className="pr-0" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((line) => (
                  <tr key={line._id} onClick={() => setHistoryItem(line)} className={`cursor-pointer hover:bg-green-50/60 ${line.isActive ? "" : "opacity-60"}`}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-gray-900">{line.name}</p>
                      <p className="text-xs text-gray-500">
                        {line.categoryName || "Other"}
                        {!line.isActive && " · Archived"}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3 text-right text-gray-700 whitespace-nowrap">{formatQty(line.opening, line.unit)}</td>
                    <td className="py-2.5 pr-3 text-right text-gray-700 whitespace-nowrap">{line.purchased ? formatQty(line.purchased, line.unit) : "—"}</td>
                    <td className="py-2.5 pr-3 text-right text-gray-700 whitespace-nowrap">{line.used ? formatQty(line.used, line.unit) : "—"}</td>
                    <td className="py-2.5 pr-3 text-right text-gray-700 whitespace-nowrap">{line.wasted ? formatQty(line.wasted, line.unit) : "—"}</td>
                    <td className="py-2.5 pr-3 text-right text-gray-700 whitespace-nowrap">{line.adjusted ? formatSignedQty(line.adjusted, line.unit) : "—"}</td>
                    <td className="py-2.5 pr-3 text-right whitespace-nowrap">
                      <span className={`font-bold ${line.closing < 0 ? "text-red-600" : line.isLow ? "text-amber-600" : "text-gray-900"}`}>{formatQty(line.closing, line.unit)}</span>
                      {(line.isLow || line.closing < 0) && (
                        <span className={`block text-[11px] font-semibold ${line.closing < 0 ? "text-red-600" : "text-amber-600"}`}>
                          {line.closing < 0 ? "Below zero" : "Low stock"}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-right text-gray-700 whitespace-nowrap">{line.value ? formatINR(line.value) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 && <p className="py-6 text-center text-sm text-gray-500">No items match.</p>}
            <p className="mt-3 text-xs text-gray-400">
              Closing = opening + purchased − used − wasted ± count corrections. Click a column heading to sort, and an item to see every entry. Export saves what is shown.
            </p>
          </div>
        )}
      </div>

      {historyItem && <HistoryPopup item={historyItem} start={range.start} end={range.end} onClose={() => setHistoryItem(null)} />}
    </div>
  );
};
