import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useRevenueChanges } from "./useRevenueChanges";
import { formatINR } from "./format";

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const Difference = ({ value }) => (
  <span className={`font-semibold ${value < 0 ? "text-red-600" : value > 0 ? "text-green-600" : "text-gray-500"}`}>
    {value > 0 ? "+" : value < 0 ? "−" : ""}
    {formatINR(Math.abs(value))}
  </span>
);

const describeChange = (change) => {
  if (change.refunded) return "Refunded";
  const parts = [];
  if (change.planBefore !== change.planAfter) parts.push(`${change.planBefore} → ${change.planAfter}`);
  if (change.mealsBefore !== change.mealsAfter) parts.push(`Meals ${change.mealsBefore} → ${change.mealsAfter}`);
  return parts.join(", ") || "Payment details changed";
};

const headCell = "px-3 py-2 text-xs font-semibold tracking-wide text-gray-500 uppercase whitespace-nowrap";

const ChangeList = ({ changes }) => (
  <div className="overflow-x-auto bg-white rounded-lg border border-gray-200">
    <table className="w-full text-sm divide-y divide-gray-200">
      <thead>
        <tr>
          <th className={`${headCell} text-left`}>Changed on</th>
          <th className={`${headCell} text-left`}>Customer</th>
          <th className={`${headCell} text-left`}>What changed</th>
          <th className={`${headCell} text-right`}>Revenue was → now</th>
          <th className={`${headCell} text-right`}>Difference</th>
          <th className={`${headCell} text-left`}>Reason</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {changes.map((change) => (
          <tr key={change.id} className="align-top">
            <td className="px-3 py-2 text-left text-gray-700 whitespace-nowrap">{formatDate(change.changedAt)}</td>
            <td className="px-3 py-2 text-left whitespace-nowrap">
              <p className="font-medium text-gray-900">{change.customerName}</p>
              <p className="text-xs text-gray-400">Plan bought {formatDate(change.boughtAt)}</p>
            </td>
            <td className="px-3 py-2 text-left text-gray-700">{describeChange(change)}</td>
            <td className="px-3 py-2 text-right text-gray-700 whitespace-nowrap">
              {formatINR(change.revenueBefore)} → {formatINR(change.revenueAfter)}
            </td>
            <td className="px-3 py-2 text-right whitespace-nowrap">
              <Difference value={change.difference} />
            </td>
            <td className="px-3 py-2 text-left text-gray-700 min-w-[12rem]">
              <p>{change.reason}</p>
              {change.changedBy && <p className="text-xs text-gray-400">By {change.changedBy}</p>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const RevenueChanges = () => {
  const { months, isLoading, error } = useRevenueChanges();
  const [openMonth, setOpenMonth] = useState(null);

  return (
    <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <p className="text-base font-bold text-gray-900">Revenue Changes</p>
      <p className="mb-4 text-sm text-gray-500">
        Months where revenue was changed after the sale: what it was, and what it is now. Click a month to see each change.
      </p>

      {error && <p className="text-sm text-red-500">{error}</p>}

      {isLoading ? (
        <p className="py-8 text-sm text-center text-gray-500">Loading revenue changes...</p>
      ) : months.length > 0 ? (
        <div className="overflow-auto max-h-[32rem]">
          <table className="w-full text-sm divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className={`${headCell} text-left`}>Month</th>
                <th className={`${headCell} text-right`}>Revenue was</th>
                <th className={`${headCell} text-right`}>Change</th>
                <th className={`${headCell} text-right`}>Revenue now</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {months.map((row) => {
                const isOpen = openMonth === row.month;
                const Chevron = isOpen ? ChevronDown : ChevronRight;
                return (
                  <Fragment key={row.month}>
                    <tr className="cursor-pointer hover:bg-gray-50" onClick={() => setOpenMonth(isOpen ? null : row.month)}>
                      <td className="px-3 py-2.5 text-left whitespace-nowrap">
                        <button type="button" aria-expanded={isOpen} className="flex gap-1.5 items-center font-medium text-gray-900">
                          <Chevron className="w-4 h-4 text-gray-400" />
                          {row.label}
                          <span className="text-xs font-normal text-gray-400">
                            ({row.changes.length} change{row.changes.length === 1 ? "" : "s"})
                          </span>
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-right text-gray-700 whitespace-nowrap">{formatINR(row.revenueBefore)}</td>
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        <Difference value={row.difference} />
                      </td>
                      <td className="px-3 py-2.5 font-bold text-right text-gray-900 whitespace-nowrap">{formatINR(row.revenueNow)}</td>
                    </tr>
                    {isOpen && (
                      <tr>
                        <td colSpan={4} className="p-3 bg-gray-50">
                          <ChangeList changes={row.changes} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        !error && <p className="py-8 text-sm text-center text-gray-400">No revenue changes yet.</p>
      )}
      <p className="mt-3 text-xs text-gray-400">
        A change counts in the month the plan was bought, not the month you made it. All months are shown, whichever range is selected above. New sales are not listed here.
      </p>
    </div>
  );
};

export default RevenueChanges;
