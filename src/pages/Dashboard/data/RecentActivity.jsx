import { useState } from "react";
import {
  Bell,
  CreditCard,
  UserPlus,
  CalendarX,
  SlidersHorizontal,
  Utensils,
  UserCog,
  ClipboardList,
  ShoppingBag,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useRecentActivity } from "./useRecentActivity";
import { Skeleton } from "../../../components/common/Skeleton/Skeleton";
import { PlanBadge } from "../../../components/common/PlanBadge/PlanBadge";

// A deterministic function of (category, description) — not a stored field —
// since most activity types here are one-time events with no real ongoing
// state to track. Kept honest to how this app's flows actually behave (e.g.
// cancellations/customisations here have no admin approval queue, so they
// read as "Processed"/"Requested" rather than a fabricated "Pending").
const STATUS_STYLES = {
  gray: "bg-gray-100 text-gray-600",
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  amber: "bg-amber-100 text-amber-700",
  orange: "bg-orange-100 text-orange-700",
  indigo: "bg-indigo-100 text-indigo-700",
};

const ALACARTE_STATUS = {
  placed: { label: "Placed", color: "blue" },
  confirmed: { label: "Confirmed", color: "amber" },
  out_for_delivery: { label: "Out for delivery", color: "indigo" },
  delivered: { label: "Delivered", color: "green" },
};

const getActivityStatus = (category, description, item) => {
  switch (category) {
    case "alacarte":
      if (item?.needsAttention) return { label: "Needs attention", color: "orange" };
      return ALACARTE_STATUS[item?.status] || { label: "Logged", color: "gray" };
    case "account":
      return { label: "Verified", color: "blue" };
    case "subscription":
    case "renewal":
      return /\(queued\)$/i.test(description || "")
        ? { label: "Queued", color: "amber" }
        : { label: "Active", color: "green" };
    case "cancellation":
      return { label: "Processed", color: "amber" };
    case "customisation":
      return { label: "Requested", color: "orange" };
    case "diet":
    case "profile":
      return { label: "Updated", color: "blue" };
    case "holiday":
      return { label: "Scheduled", color: "indigo" };
    case "meal_count":
      return /delivered on/i.test(description || "")
        ? { label: "Delivered", color: "green" }
        : { label: "Updated", color: "blue" };
    default:
      return { label: "Logged", color: "gray" };
  }
};

const formatRelativeTime = (value) => {
  const diffMs = Date.now() - new Date(value).getTime();
  const mins = Math.max(0, Math.round(diffMs / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
};

const PREVIEW_COUNT = 10;

const COUNT_TONES = {
  green: "bg-green-100 text-green-700",
  red: "bg-red-100 text-red-700",
  neutral: "bg-gray-100 text-gray-500",
};

const CATEGORIES = [
  { key: "account", label: "Account Created", icon: UserPlus, tone: "bg-purple-100 text-purple-600" },
  { key: "subscription", label: "New Subscription", icon: CreditCard, tone: "bg-teal-100 text-teal-600", countTone: "green" },
  { key: "renewal", label: "Renewals", icon: RefreshCw, tone: "bg-indigo-100 text-indigo-600", countTone: "green" },
  { key: "alacarte", label: "À la carte", icon: ShoppingBag, tone: "bg-pink-100 text-pink-600", countTone: "green" },
  { key: "cancellation", label: "Cancellations", icon: CalendarX, tone: "bg-red-100 text-red-600", countTone: "red" },
  { key: "customisation", label: "Customisation", icon: SlidersHorizontal, tone: "bg-orange-100 text-orange-600" },
  { key: "profile", label: "Profile Update", icon: UserCog, tone: "bg-blue-100 text-blue-600" },
  { key: "diet", label: "Meal Preference", icon: Utensils, tone: "bg-amber-100 text-amber-600" },
  { key: "meal_count", label: "Meal Logs / Meal Delivery", icon: ClipboardList, tone: "bg-teal-100 text-teal-600" },
  { key: "other", label: "Other", icon: Bell, tone: "bg-gray-100 text-gray-500" },
];

// "other" also catches holiday entries and anything not covered by a named
// category above, so every activity lands in some section instead of
// silently vanishing.
const matchesCategory = (item, categoryKey) => {
  if (categoryKey === "other") {
    return !CATEGORIES.some((c) => c.key !== "other" && c.key === item.category);
  }
  return item.category === categoryKey;
};

const SUBSCRIPTION_ACTIVITY_PATTERN = /^(Subscribed to|Renewed) (.+?)( \(queued\))?$/i;

const ActivityDetails = ({ item }) => {
  const isPurchase = item.category === "subscription" || item.category === "renewal";
  const match = isPurchase ? SUBSCRIPTION_ACTIVITY_PATTERN.exec(item.description || "") : null;
  if (!match) return item.description;
  return (
    <span className="inline-flex gap-2 items-center">
      {match[1]} <PlanBadge plan={match[2].trim()} />
      {match[3] && <span className="text-xs font-semibold text-amber-600">queued</span>}
    </span>
  );
};

const ActivityTable = ({ rows }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          {["Time", "Details", "User", "Status"].map((h) => (
            <th key={h} className="px-4 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase whitespace-nowrap">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {rows.map((item) => {
          const status = getActivityStatus(item.category, item.description, item);
          return (
            <tr key={item._id}>
              <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatRelativeTime(item.createdAt)}</td>
              <td className={`px-4 py-3 max-w-xs text-gray-600 ${item.category === "alacarte" ? "min-w-[14rem]" : "truncate"}`}>
                <ActivityDetails item={item} />
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <p className="font-medium text-gray-900">{item.name}</p>
                {item.mobile && <p className="text-xs text-gray-400">{item.mobile}</p>}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[status.color]}`}>
                  {status.label}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

const AccordionSkeletonRow = () => (
  <div className="flex items-center justify-between gap-3 p-4 border-b border-gray-100 last:border-b-0">
    <span className="flex items-center gap-3">
      <Skeleton className="w-9 h-9 rounded-full" />
      <Skeleton className="w-32 h-4" />
      <Skeleton className="w-6 h-4 rounded-full" />
    </span>
    <Skeleton className="w-4 h-4" />
  </div>
);

const RecentActivitySkeleton = () => (
  <div>
    {CATEGORIES.map((category) => (
      <AccordionSkeletonRow key={category.key} />
    ))}
  </div>
);

const AccordionSection = ({ category, items }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const rows = showAll ? items : items.slice(0, PREVIEW_COUNT);
  const countTone = COUNT_TONES[items.length > 0 && category.countTone ? category.countTone : "neutral"];

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center justify-between w-full gap-3 p-4 text-left hover:bg-gray-50"
      >
        <span className="flex items-center gap-3">
          <span className={`flex flex-shrink-0 justify-center items-center w-9 h-9 rounded-full ${category.tone}`}>
            <category.icon className="w-4 h-4" />
          </span>
          <span className="font-semibold text-gray-900">{category.label}</span>
          <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${countTone}`}>{items.length}</span>
        </span>
        {isOpen ? <ChevronUp className="flex-shrink-0 w-4 h-4 text-gray-400" /> : <ChevronDown className="flex-shrink-0 w-4 h-4 text-gray-400" />}
      </button>

      {isOpen && (
        <div className="pb-2">
          {category.key === "meal_count" && (
            <p className="px-4 pb-3 text-xs text-gray-400">
              The time shown here is when the kitchen's cutoff closed and the meal was logged — not when it reached the
              customer. Actual delivery is between 12:30–2:30 PM for lunch and 6:30–8:30 PM for dinner.
            </p>
          )}
          {items.length === 0 ? (
            <p className="py-6 text-sm text-center text-gray-500">No {category.label.toLowerCase()} activity in the last 24 hours.</p>
          ) : (
            <>
              <ActivityTable rows={rows} />
              {items.length > PREVIEW_COUNT && (
                <div className="flex justify-center p-3">
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="px-3 py-1.5 text-sm font-semibold bg-gray-50 rounded-lg border border-gray-200 text-gray-700 hover:border-theme-color-1 hover:text-theme-color-1"
                  >
                    {showAll ? "Show Less" : `View All (${items.length})`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export const RecentActivity = () => {
  const { activities, isLoading } = useRecentActivity(24);

  return (
    <section data-tour="dash-activity" className="mb-8">
      <div className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex gap-3 items-center p-4 border-b border-gray-100">
          <div className="flex justify-center items-center w-9 h-9 bg-green-50 rounded-full text-theme-color-1">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <p className="text-base font-bold text-gray-900">Recent Activity</p>
            <p className="text-xs text-gray-400">Latest updates from your platform — click a category to expand it</p>
          </div>
        </div>

        {isLoading ? (
          <RecentActivitySkeleton />
        ) : (
          <div>
            {CATEGORIES.map((category) => (
              <AccordionSection
                key={category.key}
                category={category}
                items={activities.filter((item) => matchesCategory(item, category.key))}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentActivity;
