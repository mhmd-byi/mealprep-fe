import { useState } from "react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Search, WalletMinimal } from "lucide-react";
import { formatINR } from "../../../wallet";
import { PayoutPopup } from "./PayoutPopup";
import { SectionHeading, api, authHeaders, cardClass, fieldClass, formatDate } from "./referralsShared";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "idle", label: "No active plan" },
  { key: "unused", label: "Never used credit" },
];

const keep = (filter) => (row) => {
  if (filter === "idle") return !row.hasActivePlan;
  if (filter === "unused") return !row.lastUsedAt;
  return true;
};

export const BalancesCard = () => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [payoutFor, setPayoutFor] = useState(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["wallet-balances"],
    queryFn: async () => (await axios.get(api("admin/wallet-balances"), authHeaders())).data.customers,
  });

  const term = search.trim().toLowerCase();
  const rows = (data || []).filter(keep(filter)).filter((row) => !term || row.name.toLowerCase().includes(term) || row.mobile.includes(term));
  const total = rows.reduce((sum, row) => sum + row.balance, 0);

  return (
    <div data-tour="ref-balances" className={cardClass}>
      <SectionHeading
        icon={WalletMinimal}
        title="Customers with wallet credit"
        hint="Everyone who has credit they haven't spent yet, biggest balance first. Contact people with a high balance who invite friends but don't order, pay them, then record it with Pay out."
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 w-4 h-4 text-gray-400 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or mobile"
            className={`${fieldClass} pl-9`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setFilter(option.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors ${
                filter === option.key ? "bg-theme-color-1 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading balances...</p>
      ) : isError ? (
        <p className="text-sm text-gray-500">Could not load the balances.</p>
      ) : rows.length === 0 ? (
        <div className="flex flex-col gap-2 items-center py-8 text-center">
          <WalletMinimal className="w-8 h-8 text-gray-300" />
          <p className="text-sm text-gray-500">{(data || []).length === 0 ? "No customer has wallet credit right now." : "No customers match."}</p>
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-500">
            {rows.length} {rows.length === 1 ? "customer" : "customers"} holding {formatINR(total)} in total.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-100">
                  <th className="py-2 pr-4">Customer</th>
                  <th className="py-2 pr-4 text-right">Balance</th>
                  <th className="py-2 pr-4 text-right">Earned by inviting</th>
                  <th className="py-2 pr-4 text-right">Used on plans</th>
                  <th className="py-2 pr-4 text-right">Paid out</th>
                  <th className="py-2 pr-4">Last used</th>
                  <th className="py-2 pr-4">Plan</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row) => (
                  <tr key={row._id}>
                    <td className="py-2.5 pr-4">
                      <p className="font-semibold text-gray-900">{row.name}</p>
                      <p className="text-xs text-gray-500">{row.mobile}</p>
                    </td>
                    <td className="py-2.5 pr-4 font-bold text-right whitespace-nowrap text-theme-color-1">{formatINR(row.balance)}</td>
                    <td className="py-2.5 pr-4 text-right whitespace-nowrap">
                      <p className="text-gray-900">{formatINR(row.earned)}</p>
                      <p className="text-xs text-gray-500">
                        {row.friendsRewarded} {row.friendsRewarded === 1 ? "friend" : "friends"}
                      </p>
                    </td>
                    <td className="py-2.5 pr-4 text-right text-gray-700 whitespace-nowrap">{formatINR(row.used)}</td>
                    <td className="py-2.5 pr-4 text-right text-gray-700 whitespace-nowrap">{formatINR(row.paidOut)}</td>
                    <td className="py-2.5 pr-4 text-gray-600 whitespace-nowrap">{row.lastUsedAt ? formatDate(row.lastUsedAt) : "Never"}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`px-2 py-0.5 text-xs font-semibold rounded-full ${row.hasActivePlan ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}
                      >
                        {row.hasActivePlan ? "Active" : "None"}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setPayoutFor(row)}
                        className="inline-flex gap-1.5 items-center px-3 py-1.5 text-xs font-semibold whitespace-nowrap rounded-lg ring-1 ring-inset ring-theme-color-1 text-theme-color-1 hover:bg-theme-color-1 hover:text-white"
                      >
                        <Banknote className="w-3.5 h-3.5" />
                        Pay out
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {payoutFor && (
        <PayoutPopup
          key={payoutFor._id}
          customer={{ _id: payoutFor._id, name: payoutFor.name, mobile: payoutFor.mobile }}
          available={payoutFor.balance}
          onClose={() => setPayoutFor(null)}
        />
      )}
    </div>
  );
};
