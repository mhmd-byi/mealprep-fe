import { useState, useEffect } from "react";
import { Users, XCircle, Search, Download, Printer, Tag, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { MealSlotIcon } from "../../../components/common/MealSlotIcon/MealSlotIcon";
import { VegNonVegIcon } from "../../../components/common/VegNonVegIcon/VegNonVegIcon";
import { ChangeBadge, percentChange } from "../../../components/common/ChangeBadge/ChangeBadge";
import { PlanBadge } from "../../../components/common/PlanBadge/PlanBadge";
import { buildMealLabel, getCoverageCodeFromDeliveredLists, printMealDeliveryLabels } from "../../../mealDeliveryLabel";
import { useDeliveredMealLog } from "./useDeliveredMealLog";
import { useCarbLookup } from "../../../carbTypes";

const inputClass =
  "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";

const StatTile = ({ icon, tone, label, value, change, goodWhenUp }) => (
  <div className="flex gap-3 items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
    <div className={`flex flex-shrink-0 justify-center items-center w-10 h-10 rounded-xl ${tone}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="text-xl font-bold text-gray-900">{value}</p>
      {change !== undefined && <ChangeBadge change={change} goodWhenUp={goodWhenUp} suffix="vs last week" />}
    </div>
  </div>
);

const formatDisplayDate = (dateStr) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

const getInitials = (name) =>
  (name || "")
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const NameCell = ({ name }) => (
  <div className="flex gap-2 items-center">
    <div className="flex flex-shrink-0 justify-center items-center w-8 h-8 text-xs font-bold text-green-800 bg-green-100 rounded-full">
      {getInitials(name)}
    </div>
    <span className="font-medium text-gray-900 whitespace-nowrap">{name}</span>
  </div>
);

const SortIcon = ({ direction }) => {
  if (!direction) return <ChevronsUpDown className="inline-block ml-1 w-3 h-3 text-theme-color-1" />;
  return direction === "asc" ? (
    <ChevronUp className="inline-block ml-1 w-4 h-4 font-bold text-theme-color-1" />
  ) : (
    <ChevronDown className="inline-block ml-1 w-4 h-4 font-bold text-theme-color-1" />
  );
};

const NameList = ({ rows, emptyLabel, sortKey, sortDir, onSort, onPrintLabel }) => {
  if (rows.length === 0) {
    return <p className="py-6 text-sm text-center text-gray-400">{emptyLabel}</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase cursor-pointer hover:text-theme-color-1"
              onClick={() => onSort("name")}
            >
              Name <SortIcon direction={sortKey === "name" ? sortDir : null} />
            </th>
            <th
              className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase cursor-pointer hover:text-theme-color-1"
              onClick={() => onSort("type")}
            >
              Type <SortIcon direction={sortKey === "type" ? sortDir : null} />
            </th>
            <th className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase print:hidden">Label</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((row, i) => (
            <tr key={`${row.userId}-${i}`}>
              <td className="px-3 py-2">
                <NameCell name={row.name} />
              </td>
              <td className="px-3 py-2 whitespace-nowrap">
                <VegNonVegIcon value={row.dietaryType} />
              </td>
              <td className="px-3 py-2 whitespace-nowrap print:hidden">
                <button
                  type="button"
                  onClick={() => onPrintLabel(row)}
                  className="flex gap-1.5 items-center px-2.5 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  title="Print delivery label"
                >
                  <Tag className="w-3.5 h-3.5" />
                  Label
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export const DeliveredMealLog = () => {
  const carbs = useCarbLookup();
  const { date, setDate, data, previousData, isLoading, error, todayDateString } = useDeliveredMealLog();
  const [searchQuery, setSearchQuery] = useState("");
  const [isPrinting, setIsPrinting] = useState(false);
  const [sortKey, setSortKey] = useState(null); // null | "name" | "type"
  const [sortDir, setSortDir] = useState("asc");

  // Printing should include every row, not held up by anything else on the page.
  useEffect(() => {
    if (!isPrinting) return;
    const timer = setTimeout(() => window.print(), 50);
    return () => clearTimeout(timer);
  }, [isPrinting]);

  useEffect(() => {
    const handleAfterPrint = () => setIsPrinting(false);
    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, []);

  const query = searchQuery.trim().toLowerCase();
  const matches = (row) => !query || row.name.toLowerCase().includes(query);

  const handleSort = (key) => {
    setSortKey((prevKey) => {
      setSortDir((prevDir) => (prevKey === key ? (prevDir === "asc" ? "desc" : "asc") : "asc"));
      return key;
    });
  };
  // "Type" sorts by veg/non-veg — not meaningful for endedRows, which carries
  // no dietary data, so that table only ever sorts by name regardless of key.
  const sortRows = (rows, { includeType }) => {
    if (!sortKey || (sortKey === "type" && !includeType)) return rows;
    return [...rows].sort((a, b) => {
      const field = sortKey === "type" ? "dietaryType" : "name";
      const cmp = (a[field] || "").localeCompare(b[field] || "");
      return sortDir === "asc" ? cmp : -cmp;
    });
  };

  const lunchRows = sortRows((data?.lunch?.deliveries || []).filter(matches), { includeType: true });
  const dinnerRows = sortRows((data?.dinner?.deliveries || []).filter(matches), { includeType: true });
  const endedRows = sortRows((data?.endedSubscriptions || []).filter(matches), { includeType: false });

  const printLabelForRow = (row, slot) => {
    const coverageCode = getCoverageCodeFromDeliveredLists(row.userId, lunchRows, dinnerRows);
    printMealDeliveryLabels([buildMealLabel(row, { coverageCode, date, carbs })], { date, slot });
  };

  const printLabelsForRows = (rows, slot) => {
    printMealDeliveryLabels(
      rows.map((row) => buildMealLabel(row, { coverageCode: getCoverageCodeFromDeliveredLists(row.userId, lunchRows, dinnerRows), date, carbs })),
      { date, slot }
    );
  };

  const exportToCSV = () => {
    const headers = ["Section", "Name", "Mobile", "Dietary Type", "Plan", "Status", "Date/Time"];
    const rows = [
      ...lunchRows.map((r) => ["Lunch Delivered", r.name, r.mobile || "", r.dietaryType || "", "", "", formatDateTime(r.createdAt || r.date)]),
      ...dinnerRows.map((r) => ["Dinner Delivered", r.name, r.mobile || "", r.dietaryType || "", "", "", formatDateTime(r.createdAt || r.date)]),
      ...endedRows.map((r) => ["Subscription Ended", r.name, r.mobile || "", "", r.plan || "", r.status || "", formatDateTime(r.endedAt)]),
    ];
    const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.setAttribute("href", URL.createObjectURL(blob));
    link.setAttribute("download", `delivered-meal-log-${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-4 w-full text-left sm:p-6 md:p-8">
      <div className="mx-auto space-y-6 w-full">
        <div className="flex flex-wrap gap-3 justify-between items-start print:hidden">
          <div>
            <p className="text-sm text-gray-500">Dashboard &rsaquo; Meal Delivery List &rsaquo; Delivered</p>
            <h2 className="text-2xl font-bold text-gray-900">Delivered Meal Log</h2>
            <p className="text-sm text-gray-500">
              What actually went out on any day — pick a date to see who got a meal delivered, and whose plan ended that day.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportToCSV}
              className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setIsPrinting(true)}
              className="flex gap-2 items-center px-4 py-2 text-sm font-semibold bg-white rounded-lg border-2 shadow-sm transition-colors duration-300 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Screen-only title, since the interactive header above is hidden when printing */}
        <h2 className="hidden mb-2 text-xl font-bold text-left print:block">Delivered Meal Log</h2>
        {searchQuery && (
          <p className="hidden mb-3 text-sm text-left text-gray-500 print:block">Search: "{searchQuery}"</p>
        )}

        <div className="p-5 space-y-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:hidden">
            <div>
              <label className="block mb-1 text-xs font-medium text-gray-500">Date</label>
              <input
                type="date"
                value={date}
                max={todayDateString}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block mb-1 text-xs font-medium text-gray-500">Search by name</label>
              <div className="flex gap-2 items-center px-3 py-2 bg-white rounded-lg border border-gray-300">
                <Search className="w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter the lists below..."
                  className="w-full text-sm text-gray-700 bg-transparent focus:outline-none"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          {isLoading ? (
            <p className="py-10 text-center text-gray-500">Loading delivery log...</p>
          ) : (
            <>
              <p className="text-sm font-semibold text-gray-700">{formatDisplayDate(date)}</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatTile
                  icon={<MealSlotIcon slot="lunch" className="w-5 h-5" />}
                  tone="bg-amber-50 text-amber-600"
                  label="Lunch Delivered"
                  value={data?.lunch?.count ?? 0}
                  change={previousData ? percentChange(data?.lunch?.count ?? 0, previousData?.lunch?.count ?? 0) : undefined}
                  goodWhenUp
                />
                <StatTile
                  icon={<MealSlotIcon slot="dinner" className="w-5 h-5" />}
                  tone="bg-indigo-50 text-indigo-600"
                  label="Dinner Delivered"
                  value={data?.dinner?.count ?? 0}
                  change={previousData ? percentChange(data?.dinner?.count ?? 0, previousData?.dinner?.count ?? 0) : undefined}
                  goodWhenUp
                />
                <StatTile
                  icon={<XCircle className="w-5 h-5" />}
                  tone="bg-red-50 text-red-600"
                  label="Subscriptions Ended"
                  value={data?.endedSubscriptions?.length ?? 0}
                  change={previousData ? percentChange(data?.endedSubscriptions?.length ?? 0, previousData?.endedSubscriptions?.length ?? 0) : undefined}
                  goodWhenUp={false}
                />
              </div>
            </>
          )}
        </div>

        {!isLoading && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex gap-2 justify-between items-center p-4 border-b border-gray-100">
                <div className="flex gap-2 items-center">
                  <MealSlotIcon slot="lunch" />
                  <p className="font-bold text-gray-900">Lunch Deliveries ({lunchRows.length})</p>
                </div>
                {lunchRows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => printLabelsForRows(lunchRows, "lunch")}
                    className="flex gap-1.5 items-center px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 whitespace-nowrap"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    Print All Labels
                  </button>
                )}
              </div>
              <NameList rows={lunchRows} emptyLabel="No lunch deliveries logged for this day." sortKey={sortKey} sortDir={sortDir} onSort={handleSort} onPrintLabel={(row) => printLabelForRow(row, "lunch")} />
            </div>
            <div className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex gap-2 justify-between items-center p-4 border-b border-gray-100">
                <div className="flex gap-2 items-center">
                  <MealSlotIcon slot="dinner" />
                  <p className="font-bold text-gray-900">Dinner Deliveries ({dinnerRows.length})</p>
                </div>
                {dinnerRows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => printLabelsForRows(dinnerRows, "dinner")}
                    className="flex gap-1.5 items-center px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 whitespace-nowrap"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    Print All Labels
                  </button>
                )}
              </div>
              <NameList rows={dinnerRows} emptyLabel="No dinner deliveries logged for this day." sortKey={sortKey} sortDir={sortDir} onSort={handleSort} onPrintLabel={(row) => printLabelForRow(row, "dinner")} />
            </div>
          </div>
        )}

        {!isLoading && (
          <div className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex gap-2 items-center p-4 border-b border-gray-100">
              <Users className="w-4 h-4 text-red-600" />
              <p className="font-bold text-gray-900">Subscriptions That Ended This Day ({endedRows.length})</p>
            </div>
            {endedRows.length === 0 ? (
              <p className="py-6 text-sm text-center text-gray-400">No subscriptions ended on this day.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase cursor-pointer hover:text-theme-color-1"
                        onClick={() => handleSort("name")}
                      >
                        Name <SortIcon direction={sortKey === "name" ? sortDir : null} />
                      </th>
                      <th className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase">Mobile</th>
                      <th className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase">Plan</th>
                      <th className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase">Status</th>
                      <th className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase">Ended At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {endedRows.map((row, i) => (
                      <tr key={`${row.userId}-${i}`}>
                        <td className="px-3 py-2">
                          <NameCell name={row.name} />
                        </td>
                        <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{row.mobile || "—"}</td>
                        <td className="px-3 py-2 whitespace-nowrap"><PlanBadge plan={row.plan} /></td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${row.status === "cancelled" || row.status === "completed" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"}`}>
                            {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{formatDateTime(row.endedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveredMealLog;
