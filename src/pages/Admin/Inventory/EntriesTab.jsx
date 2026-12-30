import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, ShoppingCart, Trash2 } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import { EmptyState, Field, ItemSelect, RangePicker } from "./InventoryParts";
import {
  PAYMENT_METHODS,
  cardClass,
  errorText,
  formatDate,
  formatINR,
  formatQty,
  inputClass,
  inventoryApi,
  monthStartKey,
  primaryButton,
  todayKey,
  useInventoryQuery,
  useInventoryRefresh,
} from "./inventoryShared";

const WASTAGE_REASONS = ["Spoiled", "Expired", "Dropped or spilled", "Over-cooked", "Returned by customer"];

const COPY = {
  purchase: {
    add: "Record purchase",
    edit: "Edit purchase",
    empty: "No purchases in these dates",
    emptyHint: "Record stock as it comes in. Each purchase is also added to Expenses under Raw Material, unless you untick it.",
    saved: "Purchase saved.",
  },
  wastage: {
    add: "Record wastage",
    edit: "Edit wastage",
    empty: "No wastage in these dates",
    emptyHint: "Record stock that was thrown away so the closing balance stays right.",
    saved: "Wastage saved.",
  },
};

const EntryFormPopup = ({ kind, entry, items, onClose, onSaved }) => {
  const isPurchase = kind === "purchase";
  const [form, setForm] = useState(() => ({
    date: entry?.date || todayKey(),
    itemId: entry ? String(entry.itemId) : "",
    quantity: entry ? String(Math.abs(entry.quantity)) : "",
    amount: entry ? String(entry.amount || "") : "",
    paymentMethod: entry?.paymentMethod || "UPI",
    supplier: entry?.supplier || "",
    note: entry?.note || "",
    addToExpenses: entry ? entry.inExpenses : true,
  }));
  const [isSaving, setIsSaving] = useState(false);
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));
  const item = items.find((option) => option._id === form.itemId);
  const quantity = Number(form.quantity) || 0;
  const amount = Number(form.amount) || 0;

  const save = async () => {
    if (isSaving) return;
    if (!form.itemId) return toast.error("Choose an item.");
    if (!(quantity > 0)) return toast.error("Enter a quantity above 0.");
    if (!isPurchase && !form.note.trim()) return toast.error("Add a reason.");
    try {
      setIsSaving(true);
      const body = isPurchase
        ? { date: form.date, itemId: form.itemId, quantity, amount, paymentMethod: form.paymentMethod, supplier: form.supplier, note: form.note, addToExpenses: form.addToExpenses }
        : { date: form.date, itemId: form.itemId, quantity, note: form.note };
      if (entry) await inventoryApi.put(`${isPurchase ? "purchases" : "wastage"}/${entry._id}`, body);
      else await inventoryApi.post(isPurchase ? "purchases" : "wastage", body);
      toast.success(COPY[kind].saved);
      onSaved();
    } catch (error) {
      toast.error(errorText(error, "Could not save this entry."));
      setIsSaving(false);
    }
  };

  return (
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title={entry ? COPY[kind].edit : COPY[kind].add}
      maxWidthClass="max-w-xl"
      content={
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Date">
              <input type="date" className={inputClass} value={form.date} max={todayKey()} onChange={(e) => set("date")(e.target.value)} />
            </Field>
            <Field label="Item">
              <ItemSelect items={items} value={form.itemId} onChange={set("itemId")} />
            </Field>
            <Field label={`Quantity${item ? ` (${item.unit})` : ""}`}>
              <input type="number" min="0" step="any" className={inputClass} value={form.quantity} onChange={(e) => set("quantity")(e.target.value)} placeholder="e.g. 10" />
            </Field>
            {isPurchase && (
              <Field label="Total price paid (₹)" hint={quantity > 0 && amount > 0 ? `${formatINR(amount / quantity)} per ${item?.unit || "unit"}` : "Enter 0 if it was free"}>
                <input type="number" min="0" step="any" className={inputClass} value={form.amount} onChange={(e) => set("amount")(e.target.value)} placeholder="e.g. 3200" />
              </Field>
            )}
          </div>

          {isPurchase ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Supplier (optional)">
                  <input className={inputClass} maxLength={80} value={form.supplier} onChange={(e) => set("supplier")(e.target.value)} placeholder="e.g. Amul Dairy" />
                </Field>
                <Field label="Paid by">
                  <select className={inputClass} value={form.paymentMethod} onChange={(e) => set("paymentMethod")(e.target.value)} disabled={!form.addToExpenses}>
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field label="Note (optional)">
                <input className={inputClass} maxLength={300} value={form.note} onChange={(e) => set("note")(e.target.value)} placeholder="e.g. Bill no. 1432" />
              </Field>
              <label className="flex gap-3 items-center p-3 bg-green-50 rounded-xl border border-green-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.addToExpenses}
                  onChange={(e) => set("addToExpenses")(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
                />
                <span>
                  <span className="block text-sm font-semibold text-gray-900">Also add to Expenses</span>
                  <span className="block text-xs text-gray-500">Saved under Raw Material, so the Monetary Dashboard includes it. Untick if you've already entered it there.</span>
                </span>
              </label>
            </>
          ) : (
            <Field label="Reason">
              <input className={inputClass} maxLength={300} value={form.note} onChange={(e) => set("note")(e.target.value)} placeholder="Why it was thrown away" />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {WASTAGE_REASONS.map((reason) => (
                  <button
                    key={reason}
                    type="button"
                    onClick={() => set("note")(reason)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-full ${form.note === reason ? "bg-theme-color-1 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </Field>
          )}
        </div>
      }
      buttons={[
        { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isSaving ? "Saving..." : "Save", onClick: save, className: "bg-theme-color-1 text-white hover:bg-black" },
      ]}
    />
  );
};

export const EntriesTab = ({ kind, items }) => {
  const isPurchase = kind === "purchase";
  const refresh = useInventoryRefresh();
  const [range, setRange] = useState({ start: monthStartKey(), end: todayKey() });
  const [itemFilter, setItemFilter] = useState("");
  const [form, setForm] = useState(null);
  const params = { kind, ...range, ...(itemFilter ? { itemId: itemFilter } : {}) };
  const { data, isLoading } = useInventoryQuery("movements", params);
  const entries = data?.movements || [];
  const activeItems = items.filter((item) => item.isActive);
  const spend = entries.reduce((sum, entry) => sum + (entry.amount || 0), 0);

  const remove = async (entry) => {
    const message = entry.inExpenses
      ? `Delete this purchase of ${formatQty(entry.quantity, entry.unit)} ${entry.itemName}? Its Expenses entry is deleted too.`
      : `Delete this entry for ${entry.itemName}?`;
    if (!window.confirm(message)) return;
    try {
      await inventoryApi.remove(`movements/${entry._id}`);
      toast.success("Entry deleted.");
      refresh();
    } catch (error) {
      toast.error(errorText(error, "Could not delete this entry."));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <div className="flex flex-wrap gap-2 items-center">
          <RangePicker start={range.start} end={range.end} onChange={setRange} />
          <div className="w-56">
            <ItemSelect items={items} value={itemFilter} onChange={setItemFilter} placeholder="All items" />
          </div>
        </div>
        <button type="button" className={primaryButton} disabled={activeItems.length === 0} onClick={() => setForm({ entry: null })}>
          <Plus className="w-4 h-4" />
          {COPY[kind].add}
        </button>
      </div>

      <div className={cardClass}>
        {isLoading ? (
          <p className="py-8 text-center text-gray-500">Loading...</p>
        ) : entries.length === 0 ? (
          <EmptyState icon={isPurchase ? ShoppingCart : Trash2} title={COPY[kind].empty}>
            {activeItems.length === 0 ? "Add stock items in the Items & opening tab first." : COPY[kind].emptyHint}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-100">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Item</th>
                  <th className="py-2 pr-3 text-right">Quantity</th>
                  {isPurchase && <th className="py-2 pr-3 text-right">Price</th>}
                  <th className="py-2 pr-3">{isPurchase ? "Supplier / note" : "Reason"}</th>
                  <th className="py-2 pr-3">By</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {entries.map((entry) => (
                  <tr key={entry._id} className="align-top">
                    <td className="py-2.5 pr-3 text-gray-600 whitespace-nowrap">{formatDate(entry.date)}</td>
                    <td className="py-2.5 pr-3 font-semibold text-gray-900">{entry.itemName}</td>
                    <td className="py-2.5 pr-3 text-right whitespace-nowrap">{formatQty(Math.abs(entry.quantity), entry.unit)}</td>
                    {isPurchase && (
                      <td className="py-2.5 pr-3 text-right whitespace-nowrap">
                        <p className="font-semibold text-gray-900">{formatINR(entry.amount)}</p>
                        <p className="text-xs text-gray-500">{formatINR(entry.unitCost)} / {entry.unit}</p>
                        {entry.inExpenses && <p className="text-[11px] font-semibold text-theme-color-1">In Expenses · {entry.paymentMethod}</p>}
                      </td>
                    )}
                    <td className="py-2.5 pr-3 text-gray-600">{[entry.supplier, entry.note].filter(Boolean).join(" · ") || "—"}</td>
                    <td className="py-2.5 pr-3 text-xs text-gray-500 whitespace-nowrap">{entry.createdByName}</td>
                    <td className="py-2.5 whitespace-nowrap text-right">
                      <button type="button" onClick={() => setForm({ entry })} className="p-2 text-gray-500 rounded-lg hover:bg-gray-100" aria-label="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => remove(entry)} className="p-2 text-red-500 rounded-lg hover:bg-red-50" aria-label="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {isPurchase && <p className="mt-3 text-sm text-right text-gray-700">Total spent: <b>{formatINR(spend)}</b></p>}
            {data?.truncated && <p className="mt-2 text-xs text-amber-700">Showing the latest 1,000 entries. Narrow the dates to see older ones.</p>}
          </div>
        )}
      </div>

      {form && (
        <EntryFormPopup
          key={form.entry?._id || "new"}
          kind={kind}
          entry={form.entry}
          items={form.entry ? items.filter((item) => item.isActive || item._id === String(form.entry.itemId)) : activeItems}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            refresh();
          }}
        />
      )}
    </div>
  );
};
