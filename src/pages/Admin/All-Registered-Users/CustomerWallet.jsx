import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, WalletMinimal } from "lucide-react";
import { formatINR } from "../../../wallet";
import { PayoutPopup } from "../Referrals/PayoutPopup";

const api = (path) => `${process.env.REACT_APP_API_URL}${path}`;
const authHeaders = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

const KIND_LABELS = {
  referral_reward: "Referral reward",
  referral_bonus: "Welcome credit",
  purchase: "Used on a plan",
  refund: "Returned after refund",
  admin_adjust: "Adjusted by admin",
  reversal: "Referral reversed",
  payout: "Paid out as money",
};

const formatDate = (value) => (value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");

const fieldClass =
  "block w-full h-10 rounded-lg border-0 px-3 text-sm text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-theme-color-1";

export const CustomerWallet = ({ userId }) => {
  const queryClient = useQueryClient();
  const [direction, setDirection] = useState("add");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showPayout, setShowPayout] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin-wallet", userId],
    queryFn: async () => (await axios.get(api(`admin/wallet/${userId}`), authHeaders())).data,
    enabled: Boolean(userId),
  });

  const submit = async (event) => {
    event.preventDefault();
    const value = Number(amount);
    if (!value || value <= 0) {
      toast.error("Enter an amount above ₹0.");
      return;
    }
    if (!reason.trim()) {
      toast.error("Add a reason so the customer knows why their balance changed.");
      return;
    }
    try {
      setIsSaving(true);
      await axios.post(api(`admin/wallet/${userId}/adjust`), { amount: direction === "add" ? value : -value, reason: reason.trim() }, authHeaders());
      toast.success(direction === "add" ? `Added ${formatINR(value)} to the wallet.` : `Removed ${formatINR(value)} from the wallet.`);
      setAmount("");
      setReason("");
      queryClient.invalidateQueries({ queryKey: ["admin-wallet", userId] });
      queryClient.invalidateQueries({ queryKey: ["wallet-summary"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-balances"] });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update the wallet.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <p className="text-sm text-gray-500">Loading wallet...</p>;
  if (isError || !data) return <p className="text-sm text-gray-500">Could not load the wallet.</p>;

  const transactions = showAll ? data.transactions : data.transactions.slice(0, 5);

  return (
    <section>
      <div className="flex flex-wrap gap-2 justify-between items-start mb-3">
        <div>
          <p className="text-base font-bold text-gray-900">Wallet &amp; Referrals</p>
          <p className="text-xs text-gray-500">Credit the customer can use on plan payments. It is not cash.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowPayout(true)}
          disabled={!(data.available > 0)}
          title={data.available > 0 ? "Pay this credit to the customer as money" : "There is no credit to pay out"}
          className="inline-flex gap-1.5 items-center px-3 py-1.5 text-xs font-semibold rounded-lg ring-1 ring-inset ring-theme-color-1 text-theme-color-1 hover:bg-theme-color-1 hover:text-white disabled:opacity-40 disabled:pointer-events-none"
        >
          <Banknote className="w-3.5 h-3.5" />
          Pay out
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="p-3 bg-green-50 rounded-xl border border-green-100">
          <p className="text-xs text-gray-500">Balance</p>
          <p className="text-lg font-bold text-theme-color-1">{formatINR(data.balance)}</p>
        </div>
        <div className="p-3 bg-green-50 rounded-xl border border-green-100">
          <p className="text-xs text-gray-500">Referral code</p>
          <p className="font-mono text-lg font-bold tracking-wider text-gray-900">{data.referralCode || "—"}</p>
        </div>
        <div className="p-3 bg-green-50 rounded-xl border border-green-100">
          <p className="text-xs text-gray-500">Friends invited</p>
          <p className="text-lg font-bold text-gray-900">{data.referredCount}</p>
        </div>
        <div className="p-3 bg-green-50 rounded-xl border border-green-100">
          <p className="text-xs text-gray-500">Joined with code from</p>
          <p className="text-sm font-bold text-gray-900 break-words">{data.referredBy || "—"}</p>
        </div>
      </div>

      {data.transactions.length > 0 && (
        <div className="mt-3 rounded-xl border border-gray-200 divide-y divide-gray-100">
          {transactions.map((tx) => (
            <div key={tx._id} className="flex gap-3 justify-between items-center px-3 py-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">{KIND_LABELS[tx.kind] || tx.kind}</p>
                <p className="text-xs text-gray-500 break-words">
                  {[tx.note, formatDate(tx.createdAt)].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span className={`text-sm font-bold whitespace-nowrap ${tx.amount > 0 ? "text-theme-color-1" : "text-gray-600"}`}>
                {tx.amount > 0 ? "+" : "−"}
                {formatINR(Math.abs(tx.amount))}
              </span>
            </div>
          ))}
          {data.transactions.length > 5 && (
            <button type="button" onClick={() => setShowAll((value) => !value)} className="py-2 w-full text-xs font-semibold text-theme-color-1 hover:underline">
              {showAll ? "Show less" : `Show all ${data.transactions.length}`}
            </button>
          )}
        </div>
      )}

      <form onSubmit={submit} className="p-3 mt-3 space-y-2.5 bg-gray-50 rounded-xl border border-gray-200">
        <div className="flex gap-2 items-center">
          <WalletMinimal className="w-4 h-4 text-theme-color-1" />
          <p className="text-sm font-semibold text-gray-900">Adjust balance</p>
        </div>
        <p className="text-xs text-gray-500">
          Add credit as a goodwill gesture, or remove credit to fix a mistake. The customer sees the reason, and the change is saved in the
          Audit Log. Paying the customer money instead? Use Pay out above: only admins see payouts.
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { key: "add", label: "Add credit" },
            { key: "remove", label: "Remove credit" },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setDirection(option.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors ${
                direction === option.key ? "bg-theme-color-1 text-white" : "bg-white text-gray-600 ring-1 ring-inset ring-gray-300 hover:bg-gray-100"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[140px_1fr_auto]">
          <input type="number" min="1" step="1" placeholder="Amount (₹)" value={amount} onChange={(event) => setAmount(event.target.value)} className={fieldClass} />
          <input
            type="text"
            maxLength={200}
            placeholder="Reason, shown to the customer"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className={fieldClass}
          />
          <button type="submit" disabled={isSaving} className="px-4 h-10 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:opacity-90 disabled:opacity-60">
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>

      {showPayout && (
        <PayoutPopup
          customer={{ _id: userId, name: data.name || "This customer", mobile: "" }}
          available={data.available}
          onClose={() => setShowPayout(false)}
        />
      )}
    </section>
  );
};
