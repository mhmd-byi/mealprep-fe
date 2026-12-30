import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { useAllRegisteredUsers } from "./useAllRegisteredUsers";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import Popup from "../../../components/common/Popup/Popup";
import FilterPopup from "../../../components/common/FilterPopup/FilterPopup";
import Pagination from "../../../components/common/Pagination/Pagination";
import { VegNonVegIcon } from "../../../components/common/VegNonVegIcon/VegNonVegIcon";
import { MealSlotIcon } from "../../../components/common/MealSlotIcon/MealSlotIcon";
import {
  ChangeBadge,
  percentChange,
} from "../../../components/common/ChangeBadge/ChangeBadge";
import { PlanBadge } from "../../../components/common/PlanBadge/PlanBadge";
import { InitialsAvatar } from "../../../components/common/InitialsAvatar/InitialsAvatar";
import { SubscriptionField } from "../../../components/common/SubscriptionField/SubscriptionField";
import { usePlans } from "../../../plans";
import { SubscriptionCarbBadges } from "../../../components/common/CarbTypeBadge/CarbTypeBadge";
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Eye,
  Pencil,
  Users,
  UserCheck,
  PauseCircle,
  UserPlus,
  RotateCcw,
  SlidersHorizontal,
  CreditCard,
  Clock,
  Package,
  Droplets,
  Sun,
  History,
  CalendarDays,
  Utensils,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { calculateSubEndDate, statusCountsAsOf, subscriptionEndLabel } from "../../../subscriptionUtils";
import { formatTastePreference } from "../../../tastePreferences";
import { hasAllergy } from "../../../allergyNote";
import { formatGender, formatProfession } from "../../../profileFields";
import { MapsLinkActions } from "../../../components/common/MapsLink/MapsLinkActions";
import { PhoneActions } from "../../../components/common/PhoneActions/PhoneActions";
import { MapsLinkEditor } from "../../../components/common/MapsLink/MapsLinkEditor";
import { ACTIVITY_LEVELS, GOALS } from "../../../macroCalculator";
import { exportCustomerMacros } from "./macroExport";
import { CustomerWallet } from "./CustomerWallet";

const STATUS_STYLES = {
  Active: "bg-green-100 text-green-700",
  Queued: "bg-amber-100 text-amber-700",
  Cancelled: "bg-red-100 text-red-700",
  Completed: "bg-red-100 text-red-700",
  "No Plan": "bg-gray-100 text-gray-500",
};

const getLatestSub = (user) =>
  user.subscriptions?.length
    ? user.subscriptions[user.subscriptions.length - 1]
    : null;

const getStatus = (user) => {
  const subs = user.subscriptions || [];
  if (subs.some((s) => s.status === "active")) return "Active";
  if (subs.some((s) => s.status === "queued")) return "Queued";
  const latest = getLatestSub(user);
  if (latest?.status === "cancelled") return "Cancelled";
  if (latest?.status === "completed") return "Completed";
  return "No Plan";
};

const isNewThisMonth = (user) => {
  const created = new Date(user.createdAt || user.created_date);
  const now = new Date();
  return (
    !Number.isNaN(created.getTime()) &&
    created.getMonth() === now.getMonth() &&
    created.getFullYear() === now.getFullYear()
  );
};

const STATUS_TABS = [
  { key: "active", label: "Active", match: (u) => getStatus(u) === "Active" },
  { key: "all", label: "All Users", match: () => true },
  // Checked directly against the raw subscriptions, not getStatus(u) — a
  // queued plan normally coexists with an active one (queuing only happens
  // when there's already an overlapping active plan), and getStatus()
  // collapses that pair down to just "Active", so this tab needs its own
  // independent check to ever show anyone.
  {
    key: "queued",
    label: "Queued",
    match: (u) => (u.subscriptions || []).some((s) => s.status === "queued"),
  },
  // Never subscribed to any plan at all (empty subscriptions array) — distinct
  // from "completed" below, which did subscribe at some point but isn't
  // continuing.
  {
    key: "inactive",
    label: "Inactive",
    match: (u) => getStatus(u) === "No Plan",
  },
  {
    key: "completed",
    label: "Completed",
    match: (u) => ["Cancelled", "Completed"].includes(getStatus(u)),
  },
  { key: "new", label: "New This Month", match: isNewThisMonth },
];

const selectClass =
  "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";

const outlineButtonClass =
  "flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-white rounded-lg border shadow-sm transition-colors text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white";

const DetailRow = ({ label, children }) => (
  <div>
    <p className="text-xs text-gray-500">{label}</p>
    <div className="font-semibold text-gray-900 break-words">{children}</div>
  </div>
);

const MacroTargets = ({ profile }) => {
  const activity = ACTIVITY_LEVELS.find((level) => level.value === profile.form?.activity);
  const goal = GOALS.find((option) => option.value === profile.form?.goal);
  const tiles = [
    { label: "Daily calories", value: `${Number(profile.calories || 0).toLocaleString("en-IN")} kcal` },
    { label: "Protein", value: `${profile.protein} g` },
    { label: "Carbs", value: `${profile.carbs} g` },
    { label: "Fat", value: `${profile.fat} g` },
  ];
  const about = [
    profile.form?.gender === "female" ? "Female" : profile.form?.gender === "male" ? "Male" : "",
    profile.age ? `${profile.age} yrs` : "",
    profile.weightKg ? `${profile.weightKg} kg` : "",
    profile.heightCm ? `${profile.heightCm} cm` : "",
    activity?.label || "",
    goal ? `Goal: ${goal.label.toLowerCase()}` : "",
    profile.form?.followsKeto ? "Keto / low-carb" : "",
  ].filter(Boolean);

  return (
    <section>
      <p className="text-base font-bold text-gray-900">Macro Targets</p>
      <p className="mb-3 text-xs text-gray-500">
        From the customer's macro calculator
        {profile.savedAt ? `, saved on ${new Date(profile.savedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}` : ""}.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="p-3 bg-green-50 rounded-xl border border-green-100">
            <p className="text-xs text-gray-500">{tile.label}</p>
            <p className="text-lg font-bold text-gray-900">{tile.value}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-gray-700">
        Per meal (lunch or dinner): <b>{profile.mealCalories} kcal</b> · {profile.mealProtein} g protein · {profile.mealCarbs} g carbs ·{" "}
        {profile.mealFat} g fat
      </p>
      {profile.carbTypeName && (
        <p className="mt-1 text-sm text-gray-700">
          Suggested meal box: <b>{profile.carbTypeName}</b>
        </p>
      )}
      {about.length > 0 && <p className="mt-1 text-xs text-gray-500">{about.join(" · ")}</p>}
    </section>
  );
};

const DayBalanceCard = ({ icon: Icon, tone, label, lunch, dinner }) => (
  <div className="flex gap-4 items-center p-4 bg-white rounded-xl border border-gray-200">
    <div
      className={`flex flex-shrink-0 justify-center items-center w-11 h-11 rounded-full ${tone}`}
    >
      <Icon className="w-5 h-5" />
    </div>
    <p className="w-20 font-bold text-gray-900">{label}</p>
    <div className="flex flex-1 text-center divide-x divide-gray-200">
      <div className="flex-1 px-4">
        <p className="flex gap-1 items-center text-xs text-gray-500">
          <MealSlotIcon slot="lunch" />
          Lunch
        </p>
        <p className="text-xl font-bold text-theme-color-1">{lunch}</p>
      </div>
      <div className="flex-1 px-4">
        <p className="flex gap-1 items-center text-xs text-gray-500">
          <MealSlotIcon slot="dinner" />
          Dinner
        </p>
        <p className="text-xl font-bold text-orange-600">{dinner}</p>
      </div>
    </div>
  </div>
);

const MEAL_TYPE_LABELS = {
  veg: "Veg",
  "non-veg": "Non-Veg",
  both: "Both (Flexible)",
};

export const AllRegisteredUsers = () => {
  const navigate = useNavigate();
  const { data: plans = [] } = usePlans();
  const {
    allRegisteredUsers,
    isLoading,
    isBackgroundLoading,
    planFilter,
    downloadCSV,
    cancelQueuedPlan,
    deleteUserAccount,
    holidayDateKeys,
    refreshUsers,
  } = useAllRegisteredUsers();
  const [isDeletingUser, setIsDeletingUser] = useState(false);
  const [isExportingMacros, setIsExportingMacros] = useState(false);

  const handleExportMacros = async () => {
    if (isExportingMacros) return;
    setIsExportingMacros(true);
    try {
      const count = await exportCustomerMacros();
      if (count === 0) toast.info("No customer has saved their macros yet.");
      else toast.success(`Exported macros for ${count} ${count === 1 ? "customer" : "customers"}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not export macros. Please try again.");
    } finally {
      setIsExportingMacros(false);
    }
  };
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showFilterPopup, setShowFilterPopup] = useState(false);
  const [showZeroMeals, setShowZeroMeals] = useState(false);
  const [statusTab, setStatusTab] = useState("active");
  const [dietFilter, setDietFilter] = useState("All");
  const [allergyFilter, setAllergyFilter] = useState("All");
  const [coverageFilter, setCoverageFilter] = useState("All");
  const [filterCriteria, setFilterCriteria] = useState({
    mealCount: "",
    operator: ">",
    planType: "All",
    endDateOperator: "",
    endDate: "",
  });
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);
  const [isPrinting, setIsPrinting] = useState(false);

  // Printing should include every filtered row, not just the current page —
  // switch to the full sorted list right before print, then restore paging.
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

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    setCurrentPage(1);
  };

  const getSubscriptionEndLabel = (sub) => subscriptionEndLabel(sub, (value) => new Date(value).toLocaleDateString());

  const handleCancelPlan = async (subId, userName) => {
    if (
      window.confirm(
        `Are you sure you want to cancel the queued plan for ${userName}?`,
      )
    ) {
      try {
        await cancelQueuedPlan(subId);
        alert("Queued plan cancelled successfully.");
        setSelectedUser(null);
      } catch (err) {
        alert(
          "Failed to cancel queued plan: " +
            (err.response?.data?.message || err.message),
        );
      }
    }
  };

  const handleDeleteUser = async (user) => {
    if (isDeletingUser) return;
    const name = `${user.firstName || ""} ${user.lastName || ""}`.trim() || "this customer";
    const confirmed = window.confirm(
      `Delete ${name}'s account?\n\nThis permanently deletes their profile, subscriptions, meal history, à la carte orders, coupon use, notes and notifications. Any meals left will be lost. This cannot be undone.`,
    );
    if (!confirmed) return;
    setIsDeletingUser(true);
    try {
      await deleteUserAccount(user._id);
      toast.success(`${name}'s account has been deleted.`);
      setSelectedUser(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete this account.");
    } finally {
      setIsDeletingUser(false);
    }
  };

  const handleReset = () => {
    setSearchQuery("");
    setStatusTab("active");
    setDietFilter("All");
    setAllergyFilter("All");
    setCoverageFilter("All");
    setShowZeroMeals(false);
    setFilterCriteria({
      mealCount: "",
      operator: ">",
      planType: "All",
      endDateOperator: "",
      endDate: "",
    });
    setCurrentPage(1);
  };

  const tabCounts = Object.fromEntries(
    STATUS_TABS.map((tab) => [
      tab.key,
      allRegisteredUsers.filter((u) => tab.match(u)).length,
    ]),
  );

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const monthAgoCounts = statusCountsAsOf(allRegisteredUsers, thirtyDaysAgo);
  const usersThirtyDaysAgoCount = allRegisteredUsers.filter((u) => {
    const created = new Date(u.createdAt || u.created_date);
    return !Number.isNaN(created.getTime()) && created <= thirtyDaysAgo;
  }).length;

  const now = new Date();
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const newLastMonthCount = allRegisteredUsers.filter((u) => {
    const created = new Date(u.createdAt || u.created_date);
    return (
      !Number.isNaN(created.getTime()) &&
      created.getMonth() === lastMonthDate.getMonth() &&
      created.getFullYear() === lastMonthDate.getFullYear()
    );
  }).length;

  const statCards = [
    {
      label: "Active Subscribers",
      value: tabCounts.active,
      icon: UserCheck,
      tabKey: "active",
      change: percentChange(tabCounts.active, monthAgoCounts.active),
      changeSuffix: "vs last month",
    },
    {
      label: "Total Users",
      value: allRegisteredUsers.length,
      icon: Users,
      tabKey: "all",
      change: percentChange(allRegisteredUsers.length, usersThirtyDaysAgoCount),
      changeSuffix: "vs last month",
    },
    {
      label: "Inactive",
      value: tabCounts.inactive,
      icon: PauseCircle,
      tabKey: "inactive",
      change: percentChange(tabCounts.inactive, monthAgoCounts.inactive),
      changeSuffix: "vs last month",
      goodWhenUp: false,
    },
    {
      label: "Completed",
      value: tabCounts.completed,
      icon: History,
      tabKey: "completed",
      change: percentChange(tabCounts.completed, monthAgoCounts.completed),
      changeSuffix: "vs last month",
      goodWhenUp: false,
    },
    {
      label: "New This Month",
      value: tabCounts.new,
      icon: UserPlus,
      tabKey: "new",
      change: percentChange(tabCounts.new, newLastMonthCount),
      changeSuffix: "vs last month",
    },
  ];

  const activeTab = STATUS_TABS.find((tab) => tab.key === statusTab);

  const filteredUsers = allRegisteredUsers.filter((user) => {
    const searchMatch =
      `${user.firstName} ${user.lastName}`
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());

    const totalMeals =
      (user.mealCounts?.lunchMeals || 0) +
      (user.mealCounts?.nextDayLunchMeals || 0) +
      (user.mealCounts?.dinnerMeals || 0) +
      (user.mealCounts?.nextDayDinnerMeals || 0);

    // Zero-meals hiding only makes sense on the "Active" view — it's meant to
    // cut noise from users who nominally look active but have run dry. "All
    // Users" should mean literally everyone, and on the Queued/Inactive/
    // Completed/New-this-month tabs a user having 0 current meals is the
    // expected, normal case (queued plans haven't activated yet, cancelled/
    // completed plans don't carry meals, a never-subscribed or brand-new
    // signup has none yet), so applying it there would hide almost everyone
    // those tabs exist to show.
    const presenceFilterApplies = statusTab === "active";
    const presenceMatch =
      !presenceFilterApplies || showZeroMeals ? true : totalMeals > 0;

    const latestSub = getLatestSub(user);

    let planMatch = true;
    if (filterCriteria.planType !== "All") {
      planMatch = latestSub?.plan?.includes(filterCriteria.planType);
    }

    const statusMatch = Boolean(activeTab.match(user));
    const dietMatch =
      dietFilter === "All" || latestSub?.mealType === dietFilter;
    const allergyMatch =
      allergyFilter === "All" ||
      (allergyFilter === "Has"
        ? hasAllergy(latestSub?.allergy)
        : !hasAllergy(latestSub?.allergy));

    // Coverage isn't a stored field — a subscription's lunch/dinner split only
    // exists as remaining meal counts, so "lunch plan" / "dinner plan" / "both"
    // is derived from which side currently still has meals left.
    const lunchLeft =
      (user.mealCounts?.lunchMeals || 0) +
      (user.mealCounts?.nextDayLunchMeals || 0);
    const dinnerLeft =
      (user.mealCounts?.dinnerMeals || 0) +
      (user.mealCounts?.nextDayDinnerMeals || 0);
    let coverageMatch = true;
    if (coverageFilter === "lunch")
      coverageMatch = lunchLeft > 0 && dinnerLeft === 0;
    else if (coverageFilter === "dinner")
      coverageMatch = dinnerLeft > 0 && lunchLeft === 0;
    else if (coverageFilter === "both")
      coverageMatch = lunchLeft > 0 && dinnerLeft > 0;

    let mealCountMatch = true;
    if (filterCriteria.mealCount !== "") {
      const targetCount = parseInt(filterCriteria.mealCount);
      if (filterCriteria.operator === ">")
        mealCountMatch = totalMeals > targetCount;
      else if (filterCriteria.operator === "<")
        mealCountMatch = totalMeals < targetCount;
      else if (filterCriteria.operator === "=")
        mealCountMatch = totalMeals === targetCount;
    }

    let endDateMatch = true;
    if (filterCriteria.endDateOperator && filterCriteria.endDate) {
      const { date } = calculateSubEndDate(user, holidayDateKeys);
      if (date) {
        const userEndDate = new Date(date);
        userEndDate.setHours(0, 0, 0, 0);
        const filterDate = new Date(filterCriteria.endDate);
        filterDate.setHours(0, 0, 0, 0);

        if (filterCriteria.endDateOperator === "<")
          endDateMatch = userEndDate < filterDate;
        else if (filterCriteria.endDateOperator === ">")
          endDateMatch = userEndDate > filterDate;
        else if (filterCriteria.endDateOperator === "=")
          endDateMatch = userEndDate.getTime() === filterDate.getTime();
      } else {
        endDateMatch = false;
      }
    }

    return (
      searchMatch &&
      mealCountMatch &&
      presenceMatch &&
      planMatch &&
      endDateMatch &&
      statusMatch &&
      dietMatch &&
      allergyMatch &&
      coverageMatch
    );
  });

  const latestSubscriptionTime = (user) => {
    const times = (user.subscriptions || [])
      .map((sub) => new Date(sub.createdAt).getTime())
      .filter((time) => !Number.isNaN(time));
    return times.length ? Math.max(...times) : 0;
  };

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (!sortConfig.key)
      return latestSubscriptionTime(b) - latestSubscriptionTime(a);

    let aValue, bValue;
    if (sortConfig.key === "name") {
      aValue = `${a.firstName} ${a.lastName}`.toLowerCase();
      bValue = `${b.firstName} ${b.lastName}`.toLowerCase();
    } else if (sortConfig.key === "mealCount") {
      aValue =
        (a.mealCounts?.lunchMeals || 0) +
        (a.mealCounts?.nextDayLunchMeals || 0) +
        (a.mealCounts?.dinnerMeals || 0) +
        (a.mealCounts?.nextDayDinnerMeals || 0);
      bValue =
        (b.mealCounts?.lunchMeals || 0) +
        (b.mealCounts?.nextDayLunchMeals || 0) +
        (b.mealCounts?.dinnerMeals || 0) +
        (b.mealCounts?.nextDayDinnerMeals || 0);
    } else if (sortConfig.key === "startDate") {
      const subA = a.subscriptions?.[a.subscriptions.length - 1];
      const subB = b.subscriptions?.[b.subscriptions.length - 1];
      aValue = subA ? new Date(subA.subscriptionStartDate).getTime() : 0;
      bValue = subB ? new Date(subB.subscriptionStartDate).getTime() : 0;
    }

    if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
    if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedUsers = isPrinting
    ? sortedUsers
    : sortedUsers.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage,
      );

  const SortIcon = ({ columnKey }) => {
    if (sortConfig.key !== columnKey)
      return (
        <ChevronsUpDown className="inline-block ml-1 w-3 h-3 text-theme-color-1" />
      );
    return sortConfig.direction === "asc" ? (
      <ChevronUp className="inline-block ml-1 w-4 h-4 font-bold text-theme-color-1" />
    ) : (
      <ChevronDown className="inline-block ml-1 w-4 h-4 font-bold text-theme-color-1" />
    );
  };

  const pageTitle = planFilter
    ? `${planFilter} Subscribers`
    : "All Registered Users";

  const detailLatestSub = selectedUser ? getLatestSub(selectedUser) : null;
  const detailStatus = selectedUser ? getStatus(selectedUser) : "No Plan";
  const detailLunchLeft =
    (selectedUser?.mealCounts?.lunchMeals || 0) +
    (selectedUser?.mealCounts?.nextDayLunchMeals || 0);
  const detailDinnerLeft =
    (selectedUser?.mealCounts?.dinnerMeals || 0) +
    (selectedUser?.mealCounts?.nextDayDinnerMeals || 0);
  const detailToday = {
    lunch: selectedUser?.mealCounts?.lunchMeals || 0,
    dinner: selectedUser?.mealCounts?.dinnerMeals || 0,
  };
  const detailUpcoming = {
    lunch: selectedUser?.mealCounts?.nextDayLunchMeals || 0,
    dinner: selectedUser?.mealCounts?.nextDayDinnerMeals || 0,
  };
  const detailRegistered = selectedUser
    ? (selectedUser.createdAt || selectedUser.created_date)
        ?.split("T")[0]
        .split("-")
        .reverse()
        .join("-") || "N/A"
    : "";
  const detailInitials = selectedUser
    ? `${selectedUser.firstName?.[0] || ""}${selectedUser.lastName?.[0] || ""}`.toUpperCase()
    : "";

  return (
    <>
      <DashboardLayoutComponent>
        <div className="p-4 w-full text-left sm:p-6 md:p-8">
          <div className="mx-auto space-y-6 w-full">
            <div className="flex flex-col gap-4 justify-between sm:flex-row sm:items-center print:hidden">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {pageTitle}
                </h2>
                <p className="text-sm text-gray-500">
                  Manage and view all your customers, their plans, meal usage
                  and more.
                </p>
              </div>
              <button
                data-tour="aru-add"
                type="button"
                onClick={() =>
                  navigate("/dashboard/manage-subscriptions", {
                    state: { openNewUser: true },
                  })
                }
                className="px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black"
              >
                + Add New User
              </button>
            </div>

            <div data-tour="aru-cards" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5 print:hidden">
              {statCards.map((card) => (
                <button
                  key={card.label}
                  type="button"
                  onClick={() => {
                    setStatusTab(card.tabKey);
                    setCurrentPage(1);
                  }}
                  className={`flex gap-4 items-center p-5 text-left bg-white rounded-2xl border shadow-sm transition-colors hover:border-theme-color-1 ${
                    statusTab === card.tabKey
                      ? "border-theme-color-1 ring-1 ring-theme-color-1"
                      : "border-gray-100"
                  }`}
                >
                  <div className="flex flex-shrink-0 justify-center items-center w-12 h-12 bg-green-50 rounded-xl text-theme-color-1">
                    <card.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {card.value.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500">{card.label}</p>
                    {card.change !== undefined && (
                      <ChangeBadge
                        change={card.change}
                        suffix={card.changeSuffix}
                        goodWhenUp={card.goodWhenUp}
                      />
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div data-tour="aru-controls" className="p-5 space-y-4 bg-white rounded-2xl border border-gray-100 shadow-sm print:hidden">
              <div className="flex flex-col gap-3 justify-between lg:flex-row lg:items-center">
                <div className="flex flex-wrap gap-2">
                  {STATUS_TABS.map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => {
                        setStatusTab(tab.key);
                        setCurrentPage(1);
                      }}
                      className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${
                        statusTab === tab.key
                          ? "bg-theme-color-1 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {tab.label} ({tabCounts[tab.key].toLocaleString()})
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => downloadCSV(sortedUsers)}
                    type="button"
                    className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600"
                  >
                    Export CSV
                  </button>
                  <button
                    onClick={handleExportMacros}
                    type="button"
                    disabled={isExportingMacros}
                    className="px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:opacity-90 disabled:opacity-60"
                  >
                    {isExportingMacros ? "Exporting..." : "Export Macros (Excel)"}
                  </button>
                  <button
                    onClick={() => setIsPrinting(true)}
                    type="button"
                    className={outlineButtonClass}
                  >
                    Export (Print / PDF)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 items-center sm:grid-cols-2 xl:grid-cols-6">
                <div className="sm:col-span-2 xl:col-span-2">
                  <SearchBar
                    value={searchQuery}
                    onChange={(val) => {
                      setSearchQuery(val);
                      setCurrentPage(1);
                    }}
                    placeholder="Search users by name or email..."
                  />
                </div>
                <select
                  value={filterCriteria.planType}
                  onChange={(e) => {
                    setFilterCriteria({
                      ...filterCriteria,
                      planType: e.target.value,
                    });
                    setCurrentPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="All">Plan: All</option>
                  {plans.map((plan) => (
                    <option key={plan.name} value={plan.name}>
                      {plan.name}
                    </option>
                  ))}
                </select>
                <select
                  value={dietFilter}
                  onChange={(e) => {
                    setDietFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="All">Diet: All</option>
                  <option value="veg">Veg</option>
                  <option value="non-veg">Non-Veg</option>
                  <option value="both">Both (Flexible)</option>
                </select>
                <select
                  value={allergyFilter}
                  onChange={(e) => {
                    setAllergyFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="All">Allergies / Note: All</option>
                  <option value="None">No allergy / note</option>
                  <option value="Has">Has allergy / note</option>
                </select>
                <select
                  value={coverageFilter}
                  onChange={(e) => {
                    setCoverageFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={selectClass}
                >
                  <option value="All">Coverage: All</option>
                  <option value="lunch">Lunch Only</option>
                  <option value="dinner">Dinner Only</option>
                  <option value="both">Both</option>
                </select>
                {/*
                <label className="flex gap-2 items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-50 rounded-lg border border-gray-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showZeroMeals}
                    onChange={(e) => { setShowZeroMeals(e.target.checked); setCurrentPage(1); }}
                    className="w-4 h-4 rounded border-gray-300 cursor-pointer text-theme-color-1 focus:ring-theme-color-1"
                  />
                  0 meals
                  {isBackgroundLoading && showZeroMeals && (
                    <span className="text-xs italic text-gray-400">(Loading all...)</span>
                  )}
                </label>
                */}
              </div>

              <div className="flex flex-wrap gap-2 justify-end">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-gray-600 bg-white rounded-lg border border-gray-300 shadow-sm transition-colors hover:bg-gray-100"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilterPopup(true)}
                  className={outlineButtonClass}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Meal Count Filter
                </button>
              </div>
            </div>

            {/* Print-only title + filter context, since the controls above are hidden when printing */}
            <div className="hidden px-4 mb-3 text-left print:block">
              <h2 className="mb-1 text-xl font-bold">{pageTitle}</h2>
              <p className="text-sm text-gray-500">
                {searchQuery && `Search: "${searchQuery}" `}
                {statusTab !== "all" && `Status: ${activeTab.label} `}
                {showZeroMeals && `Including users with 0 meals `}
                {filterCriteria.planType !== "All" &&
                  `Plan: ${filterCriteria.planType} `}
                {dietFilter !== "All" && `Diet: ${dietFilter} `}
                {allergyFilter !== "All" && `Allergies / Note: ${allergyFilter} `}
                {filterCriteria.mealCount !== "" &&
                  `Meal Count ${filterCriteria.operator} ${filterCriteria.mealCount} `}
                {filterCriteria.endDateOperator &&
                  filterCriteria.endDate &&
                  `End Date ${filterCriteria.endDateOperator} ${filterCriteria.endDate}`}
              </p>
            </div>

            <div data-tour="aru-table" className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
              {isLoading ? (
                <div className="flex flex-col justify-center items-center py-20">
                  <div
                    className="w-12 h-12 rounded-full border-b-2 animate-spin"
                    style={{ borderColor: "#2c7a4b" }}
                  ></div>
                  <p className="mt-4 font-medium text-gray-500">
                    Loading user data...
                  </p>
                </div>
              ) : sortedUsers.length > 0 ? (
                <>
                  {/* Desktop View */}
                  <div className="hidden overflow-x-auto md:block print:block">
                    <table className="w-full text-left divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase cursor-pointer min-w-[220px] hover:bg-gray-100"
                            onClick={() => handleSort("name")}
                          >
                            Customer <SortIcon columnKey="name" />
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase whitespace-nowrap">
                            Contact
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase min-w-[200px]">
                            Address
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase whitespace-nowrap">
                            Current Plan
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                            Diet
                          </th>
                          <th
                            className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase whitespace-nowrap cursor-pointer hover:bg-gray-100"
                            onClick={() => handleSort("mealCount")}
                          >
                            Meal Counts Left <SortIcon columnKey="mealCount" />
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                            Allergies / Note
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                            Taste
                          </th>
                          <th
                            className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase whitespace-nowrap cursor-pointer hover:bg-gray-100"
                            onClick={() => handleSort("startDate")}
                          >
                            Start Date <SortIcon columnKey="startDate" />
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase whitespace-nowrap">
                            Est. End Date
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase">
                            Status
                          </th>
                          <th className="px-4 py-3 text-xs font-semibold tracking-wider text-gray-500 uppercase print:hidden">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-100">
                        {paginatedUsers.map((user) => {
                          const latestSub = getLatestSub(user);
                          const status = getStatus(user);
                          // Meal counts are summed across every active subscription (see user.mealCounts, computed server-side).
                          const lunchCount =
                            (user.mealCounts?.lunchMeals || 0) +
                            (user.mealCounts?.nextDayLunchMeals || 0);
                          const dinnerCount =
                            (user.mealCounts?.dinnerMeals || 0) +
                            (user.mealCounts?.nextDayDinnerMeals || 0);
                          const isZeroMeals =
                            lunchCount === 0 && dinnerCount === 0;
                          const endInfo = calculateSubEndDate(
                            user,
                            holidayDateKeys,
                          );

                          return (
                            <tr
                              key={user._id}
                              className={`hover:bg-gray-50 ${isZeroMeals ? "bg-red-50" : "bg-white"}`}
                            >
                              <td className="px-4 py-4">
                                <div className="flex gap-3 items-center">
                                  <InitialsAvatar name={`${user.firstName || ""} ${user.lastName || ""}`} />
                                  <div className="min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => setSelectedUser(user)}
                                      className="font-bold text-left whitespace-nowrap text-theme-color-1 hover:underline"
                                    >
                                      {user.firstName} {user.lastName}
                                    </button>
                                    <div className="text-xs text-gray-500 break-all max-w-[220px]">
                                      {user.email}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-700 whitespace-nowrap">
                                <PhoneActions phone={user.mobile} name={`${user.firstName || ""} ${user.lastName || ""}`} />
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-700 max-w-[220px] break-words">
                                {user.postalAddress}
                                <MapsLinkActions url={user.mapsUrl} name={`${user.firstName || ""} ${user.lastName || ""}`} className="mt-1" />
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                {latestSub ? (
                                  <PlanBadge plan={latestSub.plan} />
                                ) : (
                                  <span className="text-sm text-gray-400">
                                    No active plan
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-4">
                                {latestSub && (
                                  <VegNonVegIcon value={latestSub.mealType} />
                                )}
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-700 whitespace-nowrap">
                                <span className="inline-flex gap-1 items-center">
                                  <MealSlotIcon slot="lunch" />
                                  Lunch: {lunchCount}
                                </span>
                                <br />
                                <span className="inline-flex gap-1 items-center">
                                  <MealSlotIcon slot="dinner" />
                                  Dinner: {dinnerCount}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-700 max-w-[160px] break-words">
                                {latestSub?.allergy || "None"}
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-700 max-w-[180px] break-words">
                                {formatTastePreference(latestSub) || "—"}
                              </td>
                              <td className="px-4 py-4 text-sm text-gray-700 whitespace-nowrap">
                                {latestSub?.subscriptionStartDate
                                  ?.split("T")[0]
                                  .split("-")
                                  .reverse()
                                  .join("-") || "N/A"}
                              </td>
                              <td className="px-4 py-4 text-sm font-bold whitespace-nowrap text-theme-color-1">
                                {endInfo.formattedDate || endInfo.status}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[status]}`}
                                >
                                  {status}
                                </span>
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap print:hidden">
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    title="View details"
                                    onClick={() => setSelectedUser(user)}
                                    className="p-2 text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-100"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Edit subscription"
                                    onClick={() =>
                                      navigate(
                                        "/dashboard/manage-subscriptions",
                                        { state: { userId: user._id } },
                                      )
                                    }
                                    className="p-2 text-gray-600 rounded-lg border border-gray-200 hover:bg-gray-100"
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile View */}
                  <div className="p-4 space-y-4 md:hidden print:hidden">
                    {paginatedUsers.map((user) => {
                      const latestSub = getLatestSub(user);
                      const lunchCount =
                        (user.mealCounts?.lunchMeals || 0) +
                        (user.mealCounts?.nextDayLunchMeals || 0);
                      const dinnerCount =
                        (user.mealCounts?.dinnerMeals || 0) +
                        (user.mealCounts?.nextDayDinnerMeals || 0);
                      const isZeroMeals = lunchCount === 0 && dinnerCount === 0;
                      const endInfo = calculateSubEndDate(
                        user,
                        holidayDateKeys,
                      );

                      return (
                        <div
                          key={user._id}
                          className={`p-4 rounded-lg border border-gray-200 shadow-sm ${isZeroMeals ? "bg-red-50" : "bg-white"}`}
                        >
                          <div className="space-y-2">
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Name:
                              </span>
                              <span
                                className="flex gap-2 items-center font-bold text-right break-words cursor-pointer text-theme-color-1 hover:underline max-w-[60%]"
                                onClick={() => setSelectedUser(user)}
                              >
                                {user.firstName} {user.lastName}
                                <InitialsAvatar name={`${user.firstName || ""} ${user.lastName || ""}`} className="w-7 h-7" />
                              </span>
                            </div>
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Email:
                              </span>
                              <span className="text-gray-900 text-right break-all max-w-[60%]">
                                {user.email}
                              </span>
                            </div>
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Mobile:
                              </span>
                              <span className="text-gray-900 text-right break-words max-w-[60%]">
                                <PhoneActions
                                  phone={user.mobile}
                                  name={`${user.firstName || ""} ${user.lastName || ""}`}
                                  className="items-end"
                                />
                              </span>
                            </div>
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Address:
                              </span>
                              <span className="text-gray-900 text-right break-words max-w-[60%]">
                                {user.postalAddress}
                                <MapsLinkActions url={user.mapsUrl} name={`${user.firstName || ""} ${user.lastName || ""}`} className="justify-end mt-1" />
                              </span>
                            </div>
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Current Plan:
                              </span>
                              <span className="text-right max-w-[60%]">
                                {latestSub ? (
                                  <PlanBadge plan={latestSub.plan} />
                                ) : (
                                  <span className="text-gray-400">
                                    No active plan
                                  </span>
                                )}
                              </span>
                            </div>
                            {latestSub && (
                              <div className="flex justify-between pb-2 border-b">
                                <span className="font-medium text-gray-500">
                                  Diet:
                                </span>
                                <span className="flex justify-end items-center text-right">
                                  <VegNonVegIcon value={latestSub.mealType} />
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Meal Counts Left:
                              </span>
                              <span className="text-gray-900 text-right break-words max-w-[60%] inline-flex items-center gap-2 flex-wrap justify-end">
                                <span className="inline-flex gap-1 items-center">
                                  <MealSlotIcon slot="lunch" />
                                  Lunch: {lunchCount}
                                </span>
                                <span className="inline-flex gap-1 items-center">
                                  <MealSlotIcon slot="dinner" />
                                  Dinner: {dinnerCount}
                                </span>
                              </span>
                            </div>
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Allergies / Note:
                              </span>
                              <span className="text-gray-900 text-right break-words max-w-[60%]">
                                {latestSub?.allergy || "None"}
                              </span>
                            </div>
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Taste:
                              </span>
                              <span className="text-gray-900 text-right break-words max-w-[60%]">
                                {formatTastePreference(latestSub) || "—"}
                              </span>
                            </div>
                            <div className="flex justify-between pb-2 border-b">
                              <span className="font-medium text-gray-500">
                                Meal Start Date:
                              </span>
                              <span className="text-gray-900 text-right break-words max-w-[60%]">
                                {latestSub?.subscriptionStartDate
                                  ? new Date(
                                      latestSub.subscriptionStartDate,
                                    ).toLocaleDateString()
                                  : "N/A"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="font-medium text-gray-500">
                                Est. End Date:
                              </span>
                              <span className="text-theme-color-1 font-bold text-right break-words max-w-[60%]">
                                {endInfo.formattedDate || endInfo.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="px-4 py-3 border-t border-gray-100 print:hidden">
                    <Pagination
                      totalItems={sortedUsers.length}
                      currentPage={currentPage}
                      rowsPerPage={rowsPerPage}
                      onPageChange={setCurrentPage}
                      onRowsChange={(rows) => {
                        setRowsPerPage(rows);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col justify-center items-center py-10">
                  <p className="font-medium text-gray-500">
                    No user data found
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DashboardLayoutComponent>

      <FilterPopup
        isOpen={showFilterPopup}
        onClose={() => setShowFilterPopup(false)}
        criteria={filterCriteria}
        setCriteria={(val) => {
          setFilterCriteria(val);
          setCurrentPage(1);
        }}
      />

      <Popup
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title="User Details"
        maxWidthClass="max-w-3xl"
        content={
          selectedUser && (
            <div className="space-y-6 text-sm">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex flex-wrap gap-4 justify-between items-start">
                  <div className="flex gap-4 items-center">
                    <div className="flex flex-shrink-0 justify-center items-center w-14 h-14 text-lg font-bold text-green-800 bg-green-100 rounded-full">
                      {detailInitials}
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">
                        {selectedUser.firstName} {selectedUser.lastName}
                      </p>
                      <p className="text-gray-500">Customer</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-3 py-1 text-xs font-semibold rounded-full ${STATUS_STYLES[detailStatus]}`}
                    >
                      {detailStatus === "Active"
                        ? "Active User"
                        : "Inactive User"}
                    </span>
                    <p className="mt-1 text-xs text-gray-500">
                      Registered on {detailRegistered}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-y-3 gap-x-6 mt-4 sm:grid-cols-2">
                  <DetailRow label="Email">{selectedUser.email}</DetailRow>
                  <DetailRow label="Mobile">
                    <PhoneActions
                      phone={selectedUser.mobile}
                      name={`${selectedUser.firstName || ""} ${selectedUser.lastName || ""}`}
                    />
                  </DetailRow>
                  <DetailRow label="Gender">
                    {formatGender(selectedUser) || "—"}
                  </DetailRow>
                  <DetailRow label="Profession">
                    {formatProfession(selectedUser) || "—"}
                  </DetailRow>
                  <div className="sm:col-span-2">
                    <DetailRow label="Address">
                      {selectedUser.postalAddress}
                    </DetailRow>
                  </div>
                  <div className="sm:col-span-2">
                    <DetailRow label="Google Maps Link">
                      <MapsLinkEditor
                        userId={selectedUser._id}
                        value={selectedUser.mapsUrl}
                        name={`${selectedUser.firstName || ""} ${selectedUser.lastName || ""}`}
                        onSaved={(mapsUrl) => {
                          setSelectedUser((prev) => ({ ...prev, mapsUrl }));
                          refreshUsers();
                        }}
                      />
                    </DetailRow>
                  </div>
                </div>
              </div>

              {selectedUser.macroProfile && <MacroTargets profile={selectedUser.macroProfile} />}

              {selectedUser.role !== "admin" && <CustomerWallet userId={selectedUser._id} />}

              <section>
                <p className="text-base font-bold text-gray-900">
                  Meal Balance
                </p>
                <p className="mb-3 text-xs text-gray-500">
                  Remaining meal counts across active plans.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                    <p className="flex gap-1 items-center text-xs font-semibold text-theme-color-1">
                      <MealSlotIcon slot="lunch" />
                      Lunch
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {detailLunchLeft}{" "}
                      <span className="text-sm font-medium text-gray-600">
                        meals left
                      </span>
                    </p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
                    <p className="flex gap-1 items-center text-xs font-semibold text-orange-700">
                      <MealSlotIcon slot="dinner" />
                      Dinner
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {detailDinnerLeft}{" "}
                      <span className="text-sm font-medium text-gray-600">
                        meals left
                      </span>
                    </p>
                  </div>
                </div>
              </section>

              <section>
                <div className="flex gap-3 items-center">
                  <CreditCard className="w-5 h-5 text-gray-700" />
                  <div>
                    <p className="text-base font-bold text-gray-900">
                      Subscription
                    </p>
                    <p className="text-xs text-gray-500">
                      Current plan and preferences.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-y-4 gap-x-8 p-5 mt-3 bg-gray-50 rounded-xl border border-gray-100 sm:grid-cols-2">
                  <div className="space-y-4">
                    <SubscriptionField icon={Package} label="Plan">
                      <PlanBadge plan={detailLatestSub?.plan} />
                    </SubscriptionField>
                    <SubscriptionField icon={Clock} label="Status">
                      {detailLatestSub ? (
                        <span
                          className={`flex gap-1.5 items-center w-fit px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            detailLatestSub.status === "active"
                              ? "bg-green-50 text-green-700"
                              : detailLatestSub.status === "queued"
                                ? "bg-amber-50 text-amber-700"
                                : detailLatestSub.status === "cancelled" ||
                                    detailLatestSub.status === "completed"
                                  ? "bg-red-50 text-red-700"
                                  : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {detailLatestSub.status.charAt(0).toUpperCase() +
                            detailLatestSub.status.slice(1)}
                        </span>
                      ) : (
                        "—"
                      )}
                    </SubscriptionField>
                    <SubscriptionField icon={CalendarDays} label="Start Date">
                      {detailLatestSub?.subscriptionStartDate
                        ? new Date(
                            detailLatestSub.subscriptionStartDate,
                          ).toLocaleDateString(undefined, {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "N/A"}
                    </SubscriptionField>
                  </div>
                  <div className="space-y-4">
                    <SubscriptionField icon={CalendarDays} label="End Date">
                      {detailLatestSub
                        ? getSubscriptionEndLabel(detailLatestSub)
                        : "—"}
                    </SubscriptionField>
                    <SubscriptionField icon={Utensils} label="Meal Type">
                      <span className="flex gap-2 items-center">
                        {MEAL_TYPE_LABELS[detailLatestSub?.mealType] || "—"}
                        {detailLatestSub && (
                          <VegNonVegIcon value={detailLatestSub.mealType} />
                        )}
                      </span>
                    </SubscriptionField>
                    <SubscriptionField icon={Droplets} label="Carb Preference">
                      <SubscriptionCarbBadges subscription={detailLatestSub} />
                    </SubscriptionField>
                  </div>
                </div>
              </section>

              <section>
                <div className="flex gap-3 items-center">
                  <CalendarDays className="w-5 h-5 text-gray-700" />
                  <div>
                    <p className="text-base font-bold text-gray-900">
                      Meal Balance by Day
                    </p>
                    <p className="text-xs text-gray-500">
                      Today's usage and upcoming meal allocation.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 mt-3 sm:grid-cols-2">
                  <DayBalanceCard
                    icon={Sun}
                    tone="bg-orange-50 text-orange-500"
                    label="Today"
                    lunch={detailToday.lunch}
                    dinner={detailToday.dinner}
                  />
                  <DayBalanceCard
                    icon={CalendarDays}
                    tone="bg-green-50 text-theme-color-1"
                    label="Upcoming"
                    lunch={detailUpcoming.lunch}
                    dinner={detailUpcoming.dinner}
                  />
                </div>
              </section>

              <section>
                <p className="mb-3 text-base font-bold text-gray-900">
                  Subscription History
                </p>
                <div className="space-y-3 max-h-[30vh] overflow-y-auto pr-2">
                  {selectedUser.subscriptions &&
                  selectedUser.subscriptions.length > 0 ? (
                    [...selectedUser.subscriptions].reverse().map((sub, i) => (
                      <div
                        key={i}
                        className="p-3 bg-white rounded-lg border shadow-sm"
                      >
                        <div className="flex justify-between items-center">
                          <PlanBadge plan={sub.plan} />
                          {sub.status === "queued" && (
                            <button
                              onClick={() =>
                                handleCancelPlan(
                                  sub._id,
                                  `${selectedUser.firstName} ${selectedUser.lastName}`,
                                )
                              }
                              className="px-2 py-1 text-xs font-semibold text-white bg-red-500 rounded-md hover:bg-red-600"
                            >
                              Cancel Queued Plan
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-2 text-xs">
                          <div>
                            <span className="text-gray-500">Status:</span>
                            <span
                              className={`${
                                sub.status === "active" ||
                                sub.status === "Active"
                                  ? "text-green-600"
                                  : sub.status === "queued"
                                    ? "text-amber-600"
                                    : sub.status === "cancelled" ||
                                        sub.status === "completed"
                                      ? "text-red-600"
                                      : "text-gray-600"
                              } font-bold`}
                            >
                              {sub.status.charAt(0).toUpperCase() +
                                sub.status.slice(1)}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500">Start Date:</span>{" "}
                            {new Date(
                              sub.subscriptionStartDate,
                            ).toLocaleDateString()}
                          </div>
                          <div>
                            <span className="text-gray-500">End Date:</span>{" "}
                            {getSubscriptionEndLabel(sub)}
                          </div>
                          <div>
                            <span className="text-gray-500">Meals:</span>{" "}
                            <span className="inline-flex gap-1.5 items-center align-middle">
                              {sub.mealType?.charAt(0).toUpperCase() +
                                sub.mealType?.slice(1)}
                              <VegNonVegIcon value={sub.mealType} />
                            </span>
                          </div>
                          <div className="flex gap-1.5 items-center">
                            <span className="text-gray-500">Carbs:</span>{" "}
                            <SubscriptionCarbBadges subscription={sub} />
                          </div>
                          {sub.allergy && (
                            <div className="col-span-2">
                              <span className="text-gray-500">Allergies / Note:</span>{" "}
                              <span className="font-bold text-red-500">
                                {sub.allergy}
                              </span>
                            </div>
                          )}
                          {formatTastePreference(sub) && (
                            <div className="col-span-2">
                              <span className="text-gray-500">Taste:</span>{" "}
                              <span className="font-bold text-gray-800">
                                {formatTastePreference(sub)}
                              </span>
                            </div>
                          )}
                          <div className="inline-flex gap-1 items-center">
                            <MealSlotIcon slot="lunch" />
                            <span className="text-gray-500">
                              Remaining L:
                            </span>{" "}
                            {sub.lunchMeals} (Today) + {sub.nextDayLunchMeals}{" "}
                            (Next)
                          </div>
                          <div className="inline-flex gap-1 items-center">
                            <MealSlotIcon slot="dinner" />
                            <span className="text-gray-500">
                              Remaining D:
                            </span>{" "}
                            {sub.dinnerMeals} (Today) + {sub.nextDayDinnerMeals}{" "}
                            (Next)
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="py-4 text-center text-gray-500">
                      No subscription history found.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )
        }
        footerLeft={
          selectedUser && (
            <>
              <button
                type="button"
                onClick={() =>
                  navigate("/dashboard/manage-subscriptions", {
                    state: { userId: selectedUser._id },
                  })
                }
                className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                <Pencil className="w-4 h-4" />
                Edit User
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate("/dashboard/user-meal-tracking", {
                    state: { user: selectedUser },
                  })
                }
                className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                <History className="w-4 h-4" />
                View Meal History
              </button>
              {selectedUser.role !== "admin" && (
                <button
                  type="button"
                  disabled={isDeletingUser}
                  onClick={() => handleDeleteUser(selectedUser)}
                  className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-red-600 bg-white rounded-lg border border-red-200 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  {isDeletingUser ? "Deleting..." : "Delete Account"}
                </button>
              )}
            </>
          )
        }
        buttons={[
          {
            label: "Close",
            onClick: () => setSelectedUser(null),
            className: "bg-gray-100 text-gray-700 hover:bg-gray-200",
          },
        ]}
      />
    </>
  );
};
