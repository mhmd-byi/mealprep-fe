import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Copy, Download, Pause, Pencil, Play, Trash2 } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { formatDateTime, formatINR } from "../../../alacarteDisplay";
import { downloadCSV } from "../Finance-Dashboard/exportCsv";
import { StatusBadge } from "./index";
import { errorText, useAdminCoupon, useCouponActions } from "./useCouponsAdmin";

const REDEMPTION_LIMIT = 500;

const outlineButton =
  "inline-flex gap-1.5 items-center px-3 py-2 text-sm font-semibold bg-white rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white disabled:opacity-50 whitespace-nowrap";

const count = (value) => Number(value || 0).toLocaleString("en-IN");

const KIND_LABELS = { plan: "Plan", alacarte: "À la carte" };

const csvCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const buildUsageCSV = (redemptions) =>
  [
    ["Date", "Customer", "Mobile", "Bought", "Item", "Price", "Discount", "Paid", "New customer"],
    ...redemptions.map((entry) => [
      entry.usedAt ? new Date(entry.usedAt).toISOString() : "",
      entry.customerName,
      entry.mobile,
      KIND_LABELS[entry.kind] || entry.kind,
      entry.itemLabel,
      entry.listPrice,
      entry.discount,
      entry.paid,
      entry.newCustomer ? "Yes" : "No",
    ]),
  ]
    .map((row) => row.map(csvCell).join(","))
    .join("\n");

const Tile = ({ label, value, note }) => (
  <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{label}</p>
    <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    {note && <p className="mt-0.5 text-xs text-gray-500">{note}</p>}
  </div>
);

const Rule = ({ label, children }) => (
  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-4">
    <dt className="text-sm text-gray-500">{label}</dt>
    <dd className="text-sm font-medium text-gray-900">{children}</dd>
  </div>
);

const CouponDetailBody = ({ coupon, customers, redemptions }) => {
  const navigate = useNavigate();
  const { setCouponActive, deleteCoupon } = useCouponActions();
  const [isBusy, setIsBusy] = useState(false);

  const togglePause = async () => {
    setIsBusy(true);
    try {
      await setCouponActive(coupon._id, !coupon.isActive);
      toast.success(coupon.isActive ? `${coupon.code} is paused. Customers can't use it.` : `${coupon.code} is active again.`);
    } catch (error) {
      toast.error(errorText(error, "Could not change this coupon."));
    } finally {
      setIsBusy(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${coupon.code}? This cannot be undone.`)) return;
    setIsBusy(true);
    try {
      await deleteCoupon(coupon._id);
      toast.success(`${coupon.code} deleted.`);
      navigate("/dashboard/coupons", { replace: true });
    } catch (error) {
      toast.error(errorText(error, "Could not delete this coupon."));
      setIsBusy(false);
    }
  };

  const duplicate = () => navigate("/dashboard/coupons/new", { state: { duplicateOf: coupon, customers } });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 justify-between items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap gap-2 items-center">
            <h2 className="font-mono text-2xl font-bold tracking-wider text-gray-900">{coupon.code}</h2>
            <StatusBadge coupon={coupon} />
          </div>
          {coupon.title && <p className="text-sm text-gray-600">{coupon.title}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={outlineButton} onClick={duplicate}>
            <Copy className="w-4 h-4" />
            Duplicate
          </button>
          <button type="button" className={outlineButton} disabled={isBusy} onClick={togglePause}>
            {coupon.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {coupon.isActive ? "Pause" : "Resume"}
          </button>
          <Link to={`/dashboard/coupons/${coupon._id}/edit`} className={outlineButton}>
            <Pencil className="w-4 h-4" />
            Edit
          </Link>
          {coupon.uses === 0 && (
            <button
              type="button"
              disabled={isBusy}
              onClick={remove}
              className="inline-flex gap-1.5 items-center px-3 py-2 text-sm font-semibold text-red-600 rounded-lg border-2 border-red-200 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile
          label="Times used"
          value={coupon.totalLimit ? `${count(coupon.uses)} / ${count(coupon.totalLimit)}` : count(coupon.uses)}
          note={coupon.totalLimit ? `${count(coupon.usesLeft)} left` : "No total limit"}
        />
        <Tile label="Discount given" value={formatINR(coupon.discountGiven)} />
        <Tile label="Sales with this coupon" value={formatINR(coupon.sales)} note="What customers paid, after discount" />
        <Tile label="New customers" value={count(coupon.newCustomers)} note="First purchase used this code" />
      </div>

      <section className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-base font-bold text-gray-900">Rules</h3>
        <dl className="mt-1 divide-y divide-gray-100">
          <Rule label="Discount">{coupon.discountLabel}</Rule>
          <Rule label="Minimum order">{coupon.minOrder > 0 ? formatINR(coupon.minOrder) : "None"}</Rule>
          <Rule label="Works on">
            {coupon.scopeLabel}
            {coupon.alacarte && <span className="block text-xs font-normal text-gray-500">On À la carte the discount comes off items only, not delivery.</span>}
          </Rule>
          <Rule label="Who can use it">
            {coupon.audienceLabel}
            {coupon.audience === "selected" && (
              <span className="block mt-1 text-xs font-normal text-gray-600">
                {customers.length > 0 ? customers.map((customer) => `${customer.name}${customer.mobile ? ` (${customer.mobile})` : ""}`).join(", ") : "No customers"}
              </span>
            )}
          </Rule>
          <Rule label="Limits">{coupon.limitsLabel}</Rule>
          <Rule label="Valid">{coupon.validityLabel}</Rule>
          <Rule label="Available offers">{coupon.showInOffers ? "Shown to customers who can use it" : "Hidden. Customers need the code"}</Rule>
        </dl>
      </section>

      <section className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex flex-wrap gap-3 justify-between items-center p-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900">Who used it</h3>
            <p className="text-sm text-gray-500">
              {redemptions.length === 0
                ? "Nobody has used this code yet."
                : redemptions.length >= REDEMPTION_LIMIT
                ? `Showing the latest ${REDEMPTION_LIMIT} uses.`
                : `${count(redemptions.length)} paid order${redemptions.length === 1 ? "" : "s"}.`}
            </p>
          </div>
          <button
            type="button"
            className={outlineButton}
            disabled={redemptions.length === 0}
            onClick={() => downloadCSV(buildUsageCSV(redemptions),`coupon-${coupon.code}-uses.csv`)}
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
        {redemptions.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {[
                    ["Date", "text-left"],
                    ["Customer", "text-left"],
                    ["Bought", "text-left"],
                    ["Price", "text-right"],
                    ["Discount", "text-right"],
                    ["Paid", "text-right"],
                  ].map(([heading, align]) => (
                    <th key={heading} className={`px-4 py-3 text-xs font-semibold tracking-wide text-gray-500 uppercase whitespace-nowrap ${align}`}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {redemptions.map((entry) => (
                  <tr key={entry._id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{entry.usedAt ? formatDateTime(entry.usedAt) : "—"}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{entry.customerName || "Customer"}</p>
                      <p className="text-xs text-gray-500">
                        {entry.mobile}
                        {entry.newCustomer && <span className="px-1.5 py-0.5 ml-1.5 font-semibold text-green-800 bg-green-100 rounded">New</span>}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      <p>{KIND_LABELS[entry.kind] || entry.kind}</p>
                      {entry.itemLabel && <p className="text-xs text-gray-500">{entry.itemLabel}</p>}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700 whitespace-nowrap">{formatINR(entry.listPrice)}</td>
                    <td className="px-4 py-3 font-semibold text-right text-green-800 whitespace-nowrap">−{formatINR(entry.discount)}</td>
                    <td className="px-4 py-3 font-semibold text-right text-gray-900 whitespace-nowrap">{formatINR(entry.paid)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export const CouponDetail = () => {
  const { couponId } = useParams();
  const { data, isLoading, isError, error } = useAdminCoupon(couponId);

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-4 w-full">
          <Link to="/dashboard/coupons" className="inline-flex gap-1 items-center text-sm font-semibold text-gray-500 hover:text-theme-color-1">
            <ArrowLeft className="w-4 h-4" />
            All coupons
          </Link>
          {isLoading ? (
            <p className="py-10 text-center text-gray-500">Loading coupon...</p>
          ) : isError || !data ? (
            <p className="text-sm text-red-600">{errorText(error, "Could not load this coupon.")}</p>
          ) : (
            <CouponDetailBody coupon={data.coupon} customers={data.customers || []} redemptions={data.redemptions || []} />
          )}
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default CouponDetail;
