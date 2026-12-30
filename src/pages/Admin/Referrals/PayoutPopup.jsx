import { useState } from "react";
import { createPortal } from "react-dom";
import axios from "axios";
import { toast } from "sonner";
import Popup from "../../../components/common/Popup/Popup";
import { formatINR } from "../../../wallet";
import { PAYOUT_METHODS, api, authHeaders, errorText, fieldClass, todayKey, useWalletRefresh } from "./referralsShared";

const REASONS = ["Refers friends but doesn't order", "Asked for cash instead of credit", "No longer uses Mealprep"];

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="block mb-1 text-sm font-medium text-gray-700">{label}</span>
    {children}
    {hint && <span className="block mt-1 text-xs text-gray-500">{hint}</span>}
  </label>
);

export const PayoutPopup = ({ customer, available, onClose }) => {
  const refresh = useWalletRefresh();
  const [form, setForm] = useState(() => ({
    amount: available > 0 ? String(available) : "",
    paymentMethod: "UPI",
    date: todayKey(),
    reference: "",
    reason: "",
    addToExpenses: true,
  }));
  const [isSaving, setIsSaving] = useState(false);

  const set = (key) => (event) => {
    const { type, checked, value } = event.target;
    setForm((current) => ({ ...current, [key]: type === "checkbox" ? checked : value }));
  };

  const amount = Number(form.amount) || 0;
  const left = Math.round((available - amount) * 100) / 100;
  const firstName = customer.name.split(" ")[0] || "The customer";

  const save = async () => {
    if (isSaving) return;
    if (!(amount > 0)) return toast.error("Enter an amount above ₹0.");
    if (amount > available) return toast.error(`${firstName} only has ${formatINR(available)} to pay out.`);
    if (!form.reason.trim()) return toast.error("Add a reason for the payout. It goes in the Audit Log.");
    try {
      setIsSaving(true);
      await axios.post(
        api(`admin/wallet/${customer._id}/payout`),
        {
          amount,
          paymentMethod: form.paymentMethod,
          date: form.date,
          reference: form.reference,
          reason: form.reason,
          addToExpenses: form.addToExpenses,
        },
        authHeaders()
      );
      toast.success(`Recorded a ${formatINR(amount)} payout to ${customer.name}.`);
      refresh();
      onClose();
    } catch (error) {
      toast.error(errorText(error, "Could not record the payout."));
      setIsSaving(false);
    }
  };

  return createPortal(
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title="Pay out wallet credit"
      maxWidthClass="max-w-xl"
      content={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 justify-between items-center p-3 bg-green-50 rounded-xl border border-green-100">
            <div>
              <p className="font-semibold text-gray-900">{customer.name}</p>
              {customer.mobile && <p className="text-xs text-gray-500">{customer.mobile}</p>}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Available to pay out</p>
              <p className="text-lg font-bold text-theme-color-1">{formatINR(available)}</p>
            </div>
          </div>

          <ol className="pl-5 space-y-1 text-sm text-gray-600 list-decimal">
            <li>Speak to {firstName} and agree the amount.</li>
            <li>Send them the money by UPI, bank transfer or cash.</li>
            <li>Record it here. The amount comes off their wallet, so it can't also be spent on a plan.</li>
          </ol>
          <p className="p-3 text-xs text-gray-600 bg-gray-50 rounded-xl border border-gray-100">
            Only admins see payouts. {firstName} isn't notified, and the payout doesn't appear in their wallet history in the app or on the
            website. They only see a lower balance. It's saved in Recent payouts and the Audit Log.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              label="Amount paid (₹)"
              hint={amount > 0 && left > 0 ? `${formatINR(left)} stays in the wallet.` : amount > 0 && left === 0 ? "This empties the wallet." : ""}
            >
              <div className="flex gap-2">
                <input type="number" min="0" step="any" value={form.amount} onChange={set("amount")} className={fieldClass} placeholder="e.g. 900" />
                <button
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, amount: String(available) }))}
                  className="px-3 text-xs font-semibold whitespace-nowrap rounded-lg ring-1 ring-inset ring-gray-300 text-theme-color-1 hover:bg-green-50"
                >
                  Full balance
                </button>
              </div>
            </Field>
            <Field label="Paid by">
              <select value={form.paymentMethod} onChange={set("paymentMethod")} className={fieldClass}>
                {PAYOUT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date paid">
              <input type="date" value={form.date} max={todayKey()} onChange={set("date")} className={fieldClass} />
            </Field>
            <Field label="Reference (optional)" hint="The UPI or bank transaction ID, so you can find it later.">
              <input type="text" maxLength={60} value={form.reference} onChange={set("reference")} className={fieldClass} placeholder="e.g. 4321 8765 0099" />
            </Field>
          </div>

          <Field label="Reason" hint="Required. Saved in the Audit Log. Only admins see it.">
            <input
              type="text"
              maxLength={200}
              value={form.reason}
              onChange={set("reason")}
              className={fieldClass}
              placeholder="e.g. Invites many friends but doesn't order. Asked for cash."
            />
            <span className="flex flex-wrap gap-1.5 mt-2">
              {REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, reason }))}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                    form.reason === reason ? "bg-theme-color-1 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {reason}
                </button>
              ))}
            </span>
          </Field>

          <label className="flex gap-3 items-center p-3 bg-green-50 rounded-xl border border-green-100 cursor-pointer">
            <input
              type="checkbox"
              checked={form.addToExpenses}
              onChange={set("addToExpenses")}
              className="w-5 h-5 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
            />
            <span>
              <span className="block text-sm font-semibold text-gray-900">Also add to Expenses</span>
              <span className="block text-xs text-gray-500">
                Saved under Referral Payouts, so the Monetary Dashboard includes it. Untick if you've already entered it there.
              </span>
            </span>
          </label>
        </div>
      }
      buttons={[
        { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isSaving ? "Saving..." : "Record payout", onClick: save, className: "bg-theme-color-1 text-white hover:bg-black" },
      ]}
    />,
    document.body
  );
};
