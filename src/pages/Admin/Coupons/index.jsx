import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Plus, Search, TicketPercent } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { formatINR } from "../../../alacarteDisplay";
import { STATUS_STYLES, STATUS_TABS } from "../../../coupons";
import { CatalogLogList } from "../CatalogLog/CatalogLogList";
import { errorText, useAdminCoupons } from "./useCouponsAdmin";

const COUPON_MODULES = ["coupon"];

const primaryButton = "inline-flex gap-2 items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-[#2E7D4F] hover:bg-black whitespace-nowrap";

const count = (value) => Number(value || 0).toLocaleString("en-IN");

const usageText = (coupon) => (coupon.totalLimit ? `${count(coupon.uses)} / ${count(coupon.totalLimit)}` : count(coupon.uses));

export const StatusBadge = ({ coupon }) => (
  <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full whitespace-nowrap ${STATUS_STYLES[coupon.status] || STATUS_STYLES.expired}`}>
    {coupon.statusLabel}
  </span>
);

const Tile = ({ label, value, note }) => (
  <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{label}</p>
    <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    {note && <p className="mt-0.5 text-xs text-gray-500">{note}</p>}
  </div>
);

const CodeCell = ({ coupon }) => (
  <div className="min-w-0">
    <span className="inline-block px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-green-900 bg-green-50 rounded-md border border-green-200">{coupon.code}</span>
    {coupon.title && <p className="mt-1 text-xs text-gray-500 truncate">{coupon.title}</p>}
  </div>
);

const CouponList = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState("all");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSearch(draft.trim()), 300);
    return () => clearTimeout(timer);
  }, [draft]);

  const { data, isLoading, isError, error } = useAdminCoupons(status, search);
  const coupons = data?.coupons || [];
  const counts = data?.counts || {};
  const summary = data?.summary;
  const open = (coupon) => navigate(`/dashboard/coupons/${coupon._id}`);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="Active coupons" value={summary ? count(summary.activeCount) : "—"} />
        <Tile label="Uses this month" value={summary ? count(summary.uses) : "—"} />
        <Tile label="Discount given" value={summary ? formatINR(summary.discount) : "—"} note="This month" />
        <Tile label="Sales with coupons" value={summary ? formatINR(summary.sales) : "—"} note="This month, after discount" />
      </div>

      <div className="flex flex-wrap gap-3 justify-between items-center">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatus(tab.key)}
              className={`px-3.5 py-1.5 text-sm font-semibold rounded-full border ${
                status === tab.key ? "bg-theme-color-1 text-white border-theme-color-1" : "bg-white text-gray-700 border-gray-200 hover:border-theme-color-1"
              }`}
            >
              {tab.label}
              {counts[tab.key] !== undefined && <span className={status === tab.key ? "ml-1.5 text-white/80" : "ml-1.5 text-gray-400"}>{counts[tab.key]}</span>}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 w-4 h-4 text-gray-400 -translate-y-1/2" />
          <input
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search code or description"
            aria-label="Search coupons"
            className="py-2 pr-3 pl-9 w-full text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1"
          />
        </div>
      </div>

      {isError && <p className="text-sm text-red-600">{errorText(error, "Could not load the coupons.")}</p>}

      {isLoading ? (
        <p className="py-10 text-center text-gray-500">Loading coupons...</p>
      ) : coupons.length === 0 ? (
        <div className="flex flex-col gap-3 items-center py-14 text-center bg-white rounded-2xl border border-gray-100 shadow-sm">
          <span className="flex justify-center items-center w-12 h-12 text-violet-600 bg-violet-50 rounded-xl">
            <TicketPercent className="w-6 h-6" />
          </span>
          <p className="font-semibold text-gray-900">{search || status !== "all" ? "No coupons match" : "No coupons yet"}</p>
          <p className="max-w-sm text-sm text-gray-500">
            {search || status !== "all" ? "Try another tab or search." : "Create a code customers can enter at checkout for plans or À la carte."}
          </p>
          {!search && status === "all" && (
            <Link to="/dashboard/coupons/new" className={primaryButton}>
              <Plus className="w-4 h-4" />
              New coupon
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto bg-white rounded-2xl border border-gray-100 shadow-sm md:block">
            <table className="w-full text-sm divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {["Code", "Discount", "Works on", "Used", "Valid", "Status", ""].map((heading) => (
                    <th key={heading} className="px-4 py-3 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase whitespace-nowrap">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {coupons.map((coupon) => (
                  <tr key={coupon._id} className="cursor-pointer hover:bg-gray-50" onClick={() => open(coupon)}>
                    <td className="px-4 py-3 max-w-[220px]">
                      <CodeCell coupon={coupon} />
                    </td>
                    <td className="px-4 py-3 text-gray-800">
                      {coupon.discountLabel}
                      {coupon.minOrder > 0 && <p className="text-xs text-gray-500">Min. order {formatINR(coupon.minOrder)}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {coupon.scopeLabel}
                      {coupon.audience !== "all" && <p className="text-xs text-gray-500">{coupon.audienceLabel}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{usageText(coupon)}</td>
                    <td className="px-4 py-3 text-gray-700">{coupon.validityLabel}</td>
                    <td className="px-4 py-3">
                      <StatusBadge coupon={coupon} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/dashboard/coupons/${coupon._id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex items-center text-sm font-semibold text-theme-color-1 hover:underline"
                        aria-label={`Open ${coupon.code}`}
                      >
                        View
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 md:hidden">
            {coupons.map((coupon) => (
              <Link
                key={coupon._id}
                to={`/dashboard/coupons/${coupon._id}`}
                className="block p-4 space-y-2 bg-white rounded-2xl border border-gray-100 shadow-sm hover:border-theme-color-1"
              >
                <div className="flex gap-3 justify-between items-start">
                  <CodeCell coupon={coupon} />
                  <StatusBadge coupon={coupon} />
                </div>
                <p className="font-semibold text-gray-900">{coupon.discountLabel}</p>
                <p className="text-sm text-gray-600">{coupon.scopeLabel}</p>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Used {usageText(coupon)}</span>
                  <span>{coupon.validityLabel}</span>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const ManageCoupons = () => {
  const [tab, setTab] = useState("coupons");

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-6 w-full">
          <div className="flex flex-wrap gap-3 justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Discount Coupons</h2>
              <p className="text-sm text-gray-500">Codes customers enter at checkout for meal plans and À la carte orders.</p>
            </div>
            <Link to="/dashboard/coupons/new" className={primaryButton}>
              <Plus className="w-4 h-4" />
              New coupon
            </Link>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { key: "coupons", label: "Coupons" },
              { key: "history", label: "History" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg ${
                  tab === item.key ? "bg-theme-color-1 text-white" : "bg-white text-gray-700 border border-gray-200 hover:border-theme-color-1"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {tab === "history" ? <CatalogLogList modules={COUPON_MODULES} /> : <CouponList />}
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default ManageCoupons;
