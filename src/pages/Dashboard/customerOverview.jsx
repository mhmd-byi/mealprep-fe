import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useDashboard } from "../../components/common/Dashboard/useDashboard";
import useSubscription from "../Plans/useSubscription";
import { Utensils, CalendarDays, ArrowRight, Truck, Sun, Moon } from "lucide-react";
import authBg from "../../assets/images/auth-bg.png";
import { calculateNextDelivery, holidayDateKeysFrom } from "../../subscriptionUtils";

export const planSentence = (plan) => {
  const name = (plan || "current").trim();
  return /\bplan$/i.test(name) ? `You're on the ${name}.` : `You're on the ${name} plan.`;
};

const DarkCard = ({ icon: Icon, label, children }) => (
  <div className="overflow-hidden relative px-3 py-2.5 bg-center bg-cover rounded-2xl bg-theme-color-1 lg:p-4" style={{ backgroundImage: `url(${authBg})` }}>
    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#0e4626]/55 to-[#0e4626]/20" />
    <div className="relative">
      <div className="flex gap-1.5 items-center">
        <span className="flex justify-center items-center w-6 h-6 text-white rounded-md bg-white/20">
          <Icon className="w-3.5 h-3.5" />
        </span>
        <p className="text-[11px] font-semibold tracking-wide text-green-100 uppercase">{label}</p>
      </div>
      <div className="mt-1.5">{children}</div>
    </div>
  </div>
);

export const CustomerOverview = () => {
  const navigate = useNavigate();
  const { userDetails } = useDashboard();
  const { isSubscribed, currentPlan, cancellations, holidays, isLoading } = useSubscription();

  const holidayDateKeys = useMemo(() => holidayDateKeysFrom(holidays), [holidays]);

  const lunchLeft = (currentPlan?.lunchMeals || 0) + (currentPlan?.nextDayLunchMeals || 0);
  const dinnerLeft = (currentPlan?.dinnerMeals || 0) + (currentPlan?.nextDayDinnerMeals || 0);

  const nextDelivery = useMemo(() => {
    if (!currentPlan) return null;
    return calculateNextDelivery({
      mealCounts: currentPlan,
      cancellations,
      holidayDateKeys,
      startDate: currentPlan.mealStartDate || currentPlan.subscriptionStartDate
    });
  }, [currentPlan, cancellations, holidayDateKeys]);

  if (isLoading) {
    return (
      <div className="px-4 pt-3 text-left lg:pt-4">
        <div className="w-40 h-6 bg-gray-100 rounded-lg animate-pulse" />
      </div>
    );
  }

  const nextIsLunch = nextDelivery?.meal.toLowerCase() === "lunch";

  return (
    <div className="px-4 pt-3 text-left lg:pt-4 lg:pb-2">
      <h2 className="text-lg font-bold text-gray-900 lg:text-2xl">Hi, {userDetails.firstName || "there"}</h2>
      <p className="mb-2.5 text-sm text-gray-500 lg:mb-4">
        {isSubscribed ? planSentence(currentPlan?.plan) : "You don't have an active plan yet."}
      </p>

      {isSubscribed ? (
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 lg:gap-4">
          <DarkCard icon={Utensils} label="Meals Left">
            <p className="flex gap-3.5 items-center text-lg font-bold text-white" aria-label={`Lunch ${lunchLeft}, Dinner ${dinnerLeft}`}>
              <span className="inline-flex gap-1 items-center">
                <Sun className="w-4 h-4 text-amber-200" />
                {lunchLeft}
              </span>
              <span className="inline-flex gap-1 items-center">
                <Moon className="w-4 h-4 text-indigo-100" />
                {dinnerLeft}
              </span>
            </p>
          </DarkCard>

          <DarkCard icon={Truck} label="Next Delivery">
            {nextDelivery ? (
              <p className="flex flex-wrap gap-x-1.5 items-center text-lg font-bold text-white">
                {nextIsLunch ? <Sun className="w-4 h-4 text-amber-200" /> : <Moon className="w-4 h-4 text-indigo-100" />}
                {nextDelivery.meal}
                <span className="text-sm font-normal text-green-100">
                  · {nextDelivery.date.toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                </span>
              </p>
            ) : (
              <p className="text-sm font-semibold text-white">No upcoming delivery</p>
            )}
          </DarkCard>

          <button
            type="button"
            onClick={() => navigate("/dashboard/meal-tracking")}
            className="hidden flex-col justify-center items-start p-4 text-left bg-white rounded-2xl border border-gray-100 shadow-sm lg:flex hover:border-theme-color-1"
          >
            <div className="flex justify-center items-center mb-2 w-10 h-10 rounded-xl bg-blue-50 text-blue-600">
              <CalendarDays className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-gray-900">View Meal Tracking</p>
            <span className="flex gap-1 items-center mt-1 text-xs font-semibold text-theme-color-1">
              Open <ArrowRight className="w-3 h-3" />
            </span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => navigate("/dashboard/plans")}
          className="flex justify-between items-center p-5 w-full text-left rounded-2xl bg-theme-color-1 hover:bg-black"
        >
          <div>
            <p className="text-lg font-bold text-white">Browse Meal Plans</p>
            <p className="text-sm text-green-50">Pick a weekly, monthly or trial plan and get started today.</p>
          </div>
          <ArrowRight className="flex-shrink-0 w-5 h-5 text-white" />
        </button>
      )}
    </div>
  );
};

export default CustomerOverview;
