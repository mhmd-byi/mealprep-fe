const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : "");

const ACTION_LABELS = {
  delete_account: "Account deleted",
  wallet_payout: "Wallet payout",
  wallet_payout_undo: "Payout undone",
  wallet_adjust: "Wallet credit changed",
};
const actionLabel = (action) => ACTION_LABELS[action] || capitalize(action);

// "update" keeps the original blue look; create/cancel get their own badge color.
const ACTION_BADGE_STYLES = {
  create: "bg-green-100 text-green-700",
  update: "bg-blue-100 text-blue-700",
  cancel: "bg-red-100 text-red-700",
  delete_account: "bg-red-600 text-white",
  wallet_payout: "bg-purple-100 text-purple-700",
  wallet_payout_undo: "bg-amber-100 text-amber-800",
  wallet_adjust: "bg-teal-100 text-teal-700",
};
const getActionBadgeStyle = (action) => ACTION_BADGE_STYLES[action] || ACTION_BADGE_STYLES.update;

const WALLET_ACTIONS = ["wallet_payout", "wallet_payout_undo", "wallet_adjust"];

const rupees = (value) => `₹${Number(Math.abs(value) || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDay = (key) => (key ? new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "");

const WalletSummary = ({ log }) => {
  const before = log.before || {};
  const after = log.after || {};
  const amount = Number(after.amount) || 0;
  const headline =
    log.action === "wallet_adjust"
      ? `${amount >= 0 ? "Added" : "Removed"} ${rupees(amount)} of credit`
      : log.action === "wallet_payout"
      ? `Paid ${rupees(amount)} by ${after.paymentMethod || "—"}${after.paidOn ? ` on ${formatDay(after.paidOn)}` : ""}`
      : `Undid a ${rupees(amount)} ${after.paymentMethod || ""} payout${after.paidOn ? ` from ${formatDay(after.paidOn)}` : ""}`;
  return (
    <div className="space-y-0.5">
      {log.customerMobile && <p>{log.customerMobile}</p>}
      <p className="font-medium text-gray-700">{headline}</p>
      {after.reference && <p>Reference: {after.reference}</p>}
      <p>
        Wallet: {rupees(before.balance)} → {rupees(after.balance)}
        {Number(after.balance) < 0 && " (below zero)"}
      </p>
      {log.action === "wallet_payout" && <p>{after.inExpenses ? "Added to Expenses (Referral Payouts)" : "Not added to Expenses"}</p>}
      {log.action === "wallet_payout_undo" && after.expenseRemoved && <p>Matching expense deleted</p>}
    </div>
  );
};

const REMOVED_LABELS = {
  subscriptions: "subscriptions",
  mealDeliveries: "meal deliveries",
  alacarteOrders: "à la carte orders",
  walletTransactions: "wallet entries",
  referrals: "referrals",
  customerNotes: "notes",
  customerLabels: "saved label texts",
  labelEdits: "label edits",
};

const DeletedAccountSummary = ({ log }) => {
  const before = log.before || {};
  const removed = log.after?.removed;
  const counts = removed
    ? Object.entries(REMOVED_LABELS)
        .filter(([key]) => Number(removed[key]) > 0)
        .map(([key, label]) => `${removed[key]} ${label}`)
    : [];
  return (
    <div className="space-y-0.5">
      {(log.customerMobile || log.customerEmail) && <p>{[log.customerMobile, log.customerEmail].filter(Boolean).join(" · ")}</p>}
      <p>
        Meals lost: <span className="font-medium">{before.mealsLeft ?? 0}</span> · Wallet lost: <span className="font-medium">₹{before.walletBalance ?? 0}</span>
      </p>
      {Array.isArray(before.openPlans) && before.openPlans.length > 0 && <p>Open plans: {before.openPlans.join(", ")}</p>}
      {removed ? (
        counts.length > 0 && <p>Deleted: {counts.join(", ")}</p>
      ) : (
        <p className="font-semibold text-amber-700">The deletion did not finish. Try deleting the account again.</p>
      )}
    </div>
  );
};

const formatDateTime = (dateValue) => {
  if (!dateValue) return "—";
  return new Date(dateValue).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// `log.userId` is only a populated customer object when the backend call
// requested it (admin/subscriptions/audit-logs now populates firstName/
// lastName/email/mobile) — falls back gracefully if it's ever just an id.
const customerLabel = (log) => {
  const u = log.userId;
  if (!u || typeof u !== "object") return log.customerName || log.customerEmail || "—";
  const name = `${u.firstName || ""} ${u.lastName || ""}`.trim();
  return name || u.email || log.customerName || "—";
};

export const AuditLogTable = ({ logs, isLoading, scopeLabel, showCustomer = false, onCustomerClick }) => {
  if (isLoading) return <p className="text-gray-500 py-4">Loading audit log...</p>;
  if (!logs || logs.length === 0) {
    return <p className="py-4 text-center text-gray-500">No logged actions{scopeLabel ? ` for ${scopeLabel}` : ""} yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">When</th>
            {showCustomer && (
              <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Customer</th>
            )}
            <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Admin</th>
            <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Action</th>
            <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Reason</th>
            <th className="px-4 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">Changes</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {logs.map((log) => {
            return (
              <tr key={log._id} className="align-top">
                <td className="px-4 py-4 text-sm text-left text-gray-700 whitespace-nowrap">{formatDateTime(log.createdAt)}</td>
                {showCustomer && (
                  <td className="px-4 py-4 text-sm text-left whitespace-nowrap">
                    {onCustomerClick && log.userId?._id ? (
                      <button
                        type="button"
                        onClick={() => onCustomerClick(log.userId._id)}
                        className="font-medium text-theme-color-1 hover:underline"
                      >
                        {customerLabel(log)}
                      </button>
                    ) : (
                      customerLabel(log)
                    )}
                  </td>
                )}
                <td className="px-4 py-4 text-sm text-left text-gray-700 whitespace-nowrap">
                  {log.actor === "customer" ? <span className="italic text-gray-500">Customer (self)</span> : log.adminName}
                </td>
                <td className="px-4 py-4 text-sm text-left whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getActionBadgeStyle(log.action)}`}>
                    {actionLabel(log.action)}
                  </span>
                </td>
                <td className="px-4 py-4 text-sm text-left text-gray-700 max-w-xs">{log.reason}</td>
                <td className="px-4 py-4 text-xs text-left text-gray-500 max-w-sm">
                  {log.action === "delete_account" ? (
                    <DeletedAccountSummary log={log} />
                  ) : WALLET_ACTIONS.includes(log.action) ? (
                    <WalletSummary log={log} />
                  ) : (
                    <FieldDiff before={log.before} after={log.after} />
                  )}
                  {typeof log.revenueAffected === "boolean" && (
                    <p className={`mt-1 font-semibold ${log.revenueAffected ? "text-amber-700" : "text-gray-500"}`}>
                      Revenue: {log.revenueAffected ? "changed with the meals" : "not changed"}
                    </p>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export const FieldDiff = ({ before, after }) => {
  if (!before) {
    return <span>Created as {after?.status}, {after?.totalMeals} meals ({after?.plan})</span>;
  }
  if (!after) return null;
  const changedKeys = Object.keys(after).filter((key) => JSON.stringify(after[key]) !== JSON.stringify(before[key]));
  if (changedKeys.length === 0) return <span>—</span>;
  return (
    <ul className="space-y-0.5">
      {changedKeys.map((key) => (
        <li key={key}>
          <span className="font-medium">{key}:</span> {String(before[key])} → {String(after[key])}
        </li>
      ))}
    </ul>
  );
};

export default AuditLogTable;
