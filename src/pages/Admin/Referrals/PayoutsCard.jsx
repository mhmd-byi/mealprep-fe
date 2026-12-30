import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Undo2 } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import { formatINR } from "../../../wallet";
import { SectionHeading, api, authHeaders, cardClass, errorText, fieldClass, formatDate, useWalletRefresh } from "./referralsShared";

const SHOWN = 8;

export const PayoutsCard = () => {
  const refresh = useWalletRefresh();
  const [showAll, setShowAll] = useState(false);
  const [toUndo, setToUndo] = useState(null);
  const [isUndoing, setIsUndoing] = useState(false);
  const [undoReason, setUndoReason] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["wallet-payouts"],
    queryFn: async () => (await axios.get(api("admin/wallet-payouts"), authHeaders())).data.payouts,
  });

  const payouts = data || [];
  const visible = showAll ? payouts : payouts.slice(0, SHOWN);

  const openUndo = (payout) => {
    setUndoReason("");
    setToUndo(payout);
  };

  const undo = async () => {
    if (isUndoing || !toUndo) return;
    if (!undoReason.trim()) return toast.error("Add a reason. It goes in the Audit Log.");
    try {
      setIsUndoing(true);
      await axios.post(api(`admin/wallet-payouts/${toUndo._id}/undo`), { reason: undoReason.trim() }, authHeaders());
      toast.success(`${formatINR(toUndo.amount)} is back in ${toUndo.customer?.name || "the customer"}'s wallet.`);
      refresh();
      setToUndo(null);
    } catch (error) {
      toast.error(errorText(error, "Could not undo the payout."));
    } finally {
      setIsUndoing(false);
    }
  };

  return (
    <div data-tour="ref-payouts" className={cardClass}>
      <SectionHeading
        icon={Banknote}
        title="Recent payouts"
        hint="Wallet credit you paid to customers as money. Only admins see these. Every payout and undo is also saved in the Audit Log."
      />

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading payouts...</p>
      ) : isError ? (
        <p className="text-sm text-gray-500">Could not load the payouts.</p>
      ) : payouts.length === 0 ? (
        <div className="flex flex-col gap-2 items-center py-8 text-center">
          <Banknote className="w-8 h-8 text-gray-300" />
          <p className="text-sm text-gray-500">No payouts yet. Use Pay out above when a customer would rather have money than credit.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-100">
                <th className="py-2 pr-4">Paid on</th>
                <th className="py-2 pr-4">Customer</th>
                <th className="py-2 pr-4 text-right">Amount</th>
                <th className="py-2 pr-4">How</th>
                <th className="py-2 pr-4">Reason</th>
                <th className="py-2 pr-4">Recorded by</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visible.map((payout) => (
                <tr key={payout._id} className={payout.status === "undone" ? "bg-gray-50 text-gray-400" : ""}>
                  <td className="py-2.5 pr-4 text-gray-600 whitespace-nowrap">{formatDate(payout.paidOn || payout.createdAt)}</td>
                  <td className="py-2.5 pr-4">
                    <p className="font-semibold text-gray-900">{payout.customer?.name || "Customer"}</p>
                    <p className="text-xs text-gray-500">{payout.customer?.mobile}</p>
                  </td>
                  <td className={`py-2.5 pr-4 font-bold text-right whitespace-nowrap ${payout.status === "undone" ? "text-gray-400 line-through" : "text-gray-900"}`}>
                    {formatINR(payout.amount)}
                  </td>
                  <td className="py-2.5 pr-4">
                    <p className="text-gray-900">
                      {payout.paymentMethod}
                      {payout.reference && <span className="text-gray-500"> · {payout.reference}</span>}
                    </p>
                    <p className="text-xs text-gray-500">{payout.inExpenses ? "In Expenses" : "Not in Expenses"}</p>
                  </td>
                  <td className="py-2.5 pr-4 max-w-xs text-gray-700">
                    <p className="break-words">{payout.reason || "—"}</p>
                    {payout.status === "undone" && (
                      <p className="mt-1 text-xs text-red-700 break-words">
                        Undone {formatDate(payout.undoneAt)} by {payout.undoneBy || "an admin"}: {payout.undoReason}
                      </p>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 text-gray-600">{payout.paidBy}</td>
                  <td className="py-2.5 text-right">
                    {payout.status === "undone" ? (
                      <span className="px-2 py-0.5 text-xs font-semibold text-red-700 bg-red-50 rounded-full">Undone</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openUndo(payout)}
                        className="inline-flex gap-1.5 items-center px-2.5 py-1.5 text-xs font-semibold text-gray-600 rounded-lg hover:bg-gray-100"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        Undo
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {payouts.length > SHOWN && (
            <button type="button" onClick={() => setShowAll((value) => !value)} className="py-2 w-full text-xs font-semibold text-theme-color-1 hover:underline">
              {showAll ? "Show less" : `Show all ${payouts.length}`}
            </button>
          )}
        </div>
      )}

      {toUndo && (
        <Popup
          isOpen
          onClose={isUndoing ? () => {} : () => setToUndo(null)}
          title="Undo this payout?"
          maxWidthClass="max-w-md"
          content={
            <div className="space-y-2 text-sm text-gray-700">
              <p>
                {formatINR(toUndo.amount)} goes back into {toUndo.customer?.name || "the customer"}'s wallet
                {toUndo.inExpenses ? ", and the matching entry under Referral Payouts in Expenses is deleted" : ""}.
              </p>
              <p className="text-gray-500">Only undo it if the money was never actually paid. The payout stays in this list marked Undone.</p>
              <label className="block pt-1">
                <span className="block mb-1 text-sm font-medium text-gray-700">Reason</span>
                <input
                  type="text"
                  maxLength={200}
                  value={undoReason}
                  onChange={(event) => setUndoReason(event.target.value)}
                  className={fieldClass}
                  placeholder="e.g. UPI transfer failed"
                />
                <span className="block mt-1 text-xs text-gray-500">Required. Saved in the Audit Log.</span>
              </label>
            </div>
          }
          buttons={[
            { label: "Keep it", onClick: isUndoing ? () => {} : () => setToUndo(null), className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
            { label: isUndoing ? "Undoing..." : "Undo payout", onClick: undo, className: "bg-red-600 text-white hover:bg-red-700" },
          ]}
        />
      )}
    </div>
  );
};
