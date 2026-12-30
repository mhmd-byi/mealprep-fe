import { useState } from "react";
import { toast } from "sonner";
import { ClipboardCheck, Search } from "lucide-react";
import { EmptyState, Field } from "./InventoryParts";
import {
  cardClass,
  errorText,
  formatDate,
  formatQty,
  formatSignedQty,
  inputClass,
  inventoryApi,
  itemsByCategory,
  primaryButton,
  todayKey,
  useInventoryQuery,
  useInventoryRefresh,
} from "./inventoryShared";

export const StockCountTab = () => {
  const refresh = useInventoryRefresh();
  const [date, setDate] = useState(todayKey());
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const [counts, setCounts] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const { data, isLoading } = useInventoryQuery("items", { asOf: date });

  const items = (data?.items || []).filter((item) => item.isActive);
  const visible = items.filter((item) => !search || item.name.toLowerCase().includes(search.toLowerCase()));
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
            <div className="flex gap-2 items-center px-3 py-2 mb-3 rounded-lg border border-gray-300">
              <Search className="w-4 h-4 text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items..." className="w-full text-sm focus:outline-none" />
            </div>
            <div className="space-y-4">
              {itemsByCategory(visible).map(([category, group]) => (
                <div key={category}>
                  <p className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">{category}</p>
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
