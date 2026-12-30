import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "../../components";
import { ReviewOrderPopup } from "./ReviewOrderPopup";
import { PlanCoupon } from "./PlanCoupon";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { planQuote, useActivePlans } from "../../plans";
import { useSubscription, purchaseOverlapsActiveSubs } from "./useSubscription";
import { CheckmarkCircleOutline } from "./circleCheckmark";
import { useActiveCarbTypes, useCarbLookup } from "../../carbTypes";
import { CheckCircle2, Clock, Lock, Info, CalendarDays, AlertTriangle, Calculator } from "lucide-react";
import { MealSlotIcon } from "../../components/common/MealSlotIcon/MealSlotIcon";
import { TastePreferenceFields } from "../../components/common/TastePreferenceFields/TastePreferenceFields";

const selectClass =
  "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";

const PlansContent = ({ plans, carbTypes }) => {
  const carbs = useCarbLookup();
  const { handleSubscribe, isSubscribedTo, isQueuedTo, isSubscribed, hasQueuedPlan, currentPlans } = useSubscription();
  const [errorMessages, setErrorMessages] = useState({});
  const [dateWarnings, setDateWarnings] = useState({});
  const [review, setReview] = useState(null);
  const [couponCodes, setCouponCodes] = useState({});
  const setCouponCode = (planName) => (code) => setCouponCodes((previous) => ({ ...previous, [planName]: code }));

  const formatDateLocal = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const getMinimumDate = (lunchDinner) => {
    // Get current time in IST
    const nowIST = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const currentHour = nowIST.getHours();
    const currentMinutes = nowIST.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinutes;

    let minDate = new Date(nowIST);

    // Determine if user can select today based on meal type and time
    // Using backend cutoffs: 10:30 AM for lunch, 4:00 PM for dinner
    if (lunchDinner === "lunch") {
      // For lunch only: must book before 10:30 AM
      if (currentTimeInMinutes >= 10.5 * 60) {
        minDate.setDate(minDate.getDate() + 1);
      }
    } else if (lunchDinner === "dinner") {
      // For dinner only: must book before 4:00 PM (16:00)
      if (currentTimeInMinutes >= 16 * 60) {
        minDate.setDate(minDate.getDate() + 1);
      }
    } else if (lunchDinner === "lunchAndDinner") {
      // For both: if lunch time has passed, we should ideally start from tomorrow
      // to ensure the user gets a full day's worth of meals
      if (currentTimeInMinutes >= 10.5 * 60) {
        minDate.setDate(minDate.getDate() + 1);
      }
    }

    // If minimum date is Sunday (0), set it to Monday
    if (minDate.getDay() === 0) {
      minDate.setDate(minDate.getDate() + 1);
    }

    return formatDateLocal(minDate);
  };

  // Create separate state for each plan's details
  const [planDetails, setPlanDetails] = useState(() =>
    plans.reduce((acc, plan) => {
      const initialLunchDinner = "lunch";
      const initialDate = getMinimumDate(initialLunchDinner);
      return {
        ...acc,
        [plan.name]: {
          mealType: "veg",
          carbType: carbTypes[0]?.slug || "",
          dinnerCarbType: "",
          lunchDinner: initialLunchDinner,
          mealStartDate: initialDate,
          allergy: "",
          spiceLevel: "",
          flavourPreferences: [],
        },
      };
    }, {})
  );

  const getAdjustedPlanDetails = (plan) => planQuote(plan, planDetails[plan.name].lunchDinner);

  const reviewPlan = review ? plans.find((p) => p.name === review) : null;
  const reviewDetails = reviewPlan ? planDetails[reviewPlan.name] : null;
  const reviewQuote = reviewPlan ? getAdjustedPlanDetails(reviewPlan) : null;

  const openReview = (planName) => {
    setErrorMessages((previous) => ({ ...previous, [planName]: "" }));
    setReview(planName);
  };

  const payForPlan = (planName, couponCode, setMessage, useWallet = false) => {
    const plan = plans.find((p) => p.name === planName);
    const details = planDetails[planName];
    const { price: adjustedPrice, meals: adjustedMeals } = getAdjustedPlanDetails(plan);

    return handleSubscribe(
      planName,
      adjustedMeals,
      adjustedPrice,
      details.mealType,
      details.carbType,
      details.lunchDinner,
      details.mealStartDate,
      details.allergy,
      {
        spiceLevel: details.spiceLevel,
        flavourPreferences: details.flavourPreferences,
        dinnerCarbType: details.dinnerCarbType,
        useWallet,
      },
      setMessage,
      couponCode,
      (isQueued) => {
        setReview(null);
        toast.success(
          isQueued
            ? `Payment successful. Your ${planName} is queued and will activate when your current plan finishes.`
            : `Payment successful. Your ${planName} is now active.`
        );
      }
    );
  };

  const handleDetailChange = (planName, field, value) => {
    let finalValue = value;
    let newWarning = null;

    // If changing meal start date, enforce the minimum date
    // (mobile browsers often ignore the HTML `min` attribute in their native date picker)
    if (field === "mealStartDate") {
      const lunchDinner = planDetails[planName].lunchDinner;
      const minDate = getMinimumDate(lunchDinner);

      if (value < minDate) {
        // Snap back to the minimum allowed date
        finalValue = minDate;

        // Build a human-readable reason for the warning
        const nowIST = new Date(
          new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
        );
        const currentHour = nowIST.getHours();
        const currentMinutes = nowIST.getMinutes();
        const currentTimeInMinutes = currentHour * 60 + currentMinutes;

        if (
          (lunchDinner === "lunch" || lunchDinner === "lunchAndDinner") &&
          currentTimeInMinutes >= 10.5 * 60
        ) {
          newWarning = `Lunch booking cutoff (10:30 AM) has passed — start date moved to ${minDate}.`;
        } else if (
          lunchDinner === "dinner" &&
          currentTimeInMinutes >= 16 * 60
        ) {
          newWarning = `Dinner booking cutoff (4:00 PM) has passed — start date moved to ${minDate}.`;
        } else {
          newWarning = `Selected date is not available — start date moved to ${minDate}.`;
        }
      }

      // Parse local date from YYYY-MM-DD
      const [year, month, day] = finalValue.split("-").map(Number);
      const selectedDate = new Date(year, month - 1, day);

      // Skip Sundays — move to Monday
      if (selectedDate.getDay() === 0) {
        selectedDate.setDate(selectedDate.getDate() + 1);
        finalValue = formatDateLocal(selectedDate);
      }
    }

    // Update date warnings
    setDateWarnings((prev) => ({
      ...prev,
      [planName]: newWarning,
    }));

    // If changing lunch/dinner option, update the meal start date based on new minimum
    if (field === "lunchDinner") {
      const currentStartDate = planDetails[planName].mealStartDate;
      const newMinDate = getMinimumDate(value);

      if (currentStartDate < newMinDate) {
        setPlanDetails((prev) => ({
          ...prev,
          [planName]: {
            ...prev[planName],
            [field]: value,
            mealStartDate: newMinDate,
          },
        }));
        return;
      }
    }

    setPlanDetails((prev) => ({
      ...prev,
      [planName]: {
        ...prev[planName],
        [field]: finalValue,
      },
    }));
  };

  return (
    <DashboardLayoutComponent>
      <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-3 sm:space-y-6 max-w-6xl">
          <div>
            <p className="text-xs text-gray-500 sm:text-sm">Dashboard &rsaquo; Plans</p>
            <h2 className="text-[22px] leading-7 font-bold text-gray-900 sm:text-2xl">Subscribe to a Meal Plan</h2>
            <p className="text-sm text-gray-500">Pick a plan, customize it to your diet, and we'll take it from there.</p>
          </div>

          {/* Info banner: user has active plan but no queued plan yet */}
          {isSubscribed && !hasQueuedPlan && (
            <div className="flex gap-3 items-start p-4 text-sm text-amber-800 bg-amber-50 rounded-2xl border border-amber-200">
              <Info className="flex-shrink-0 mt-0.5 w-4 h-4" />
              <p><strong>You have an active plan.</strong> You can queue up one more plan now — it will activate automatically when your current plan's meals run out.</p>
            </div>
          )}

          {/* Info banner: next plan already queued */}
          {hasQueuedPlan && (
            <div className="flex gap-3 items-start p-4 text-sm text-blue-800 bg-blue-50 rounded-2xl border border-blue-200">
              <Clock className="flex-shrink-0 mt-0.5 w-4 h-4" />
              <p><strong>You have a plan queued.</strong> It will activate as soon as your current plan finishes. Only one plan can be queued at a time.</p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:gap-5 lg:grid-cols-3">
            {plans.map((plan, index) => {
              const { price, duration } = getAdjustedPlanDetails(plan);
              const currentPlanDetails = planDetails[plan.name];
              const isActive = isSubscribedTo(plan.name);
              const isQueued = isQueuedTo(plan.name);
              // Whether THIS specific meal-type selection would overlap an
              // already-active plan's coverage — only an overlapping purchase
              // needs to queue; a genuinely non-overlapping one (e.g. dinner
              // bought while only lunch is active) activates immediately.
              const wouldOverlap = purchaseOverlapsActiveSubs(currentPlanDetails.lunchDinner, currentPlans);
              const canBuy = isActive ? !hasQueuedPlan || !wouldOverlap : !isQueued && !(hasQueuedPlan && wouldOverlap);

              return (
                <div
                  key={index}
                  className={`flex flex-col p-3.5 sm:p-5 bg-white rounded-2xl border shadow-sm ${
                    isActive ? "border-theme-color-1 ring-1 ring-theme-color-1" : "border-gray-100"
                  }`}
                >
                  <h2 className="text-xl font-bold text-gray-900">{plan.name}</h2>
                  <p className="mt-1 text-3xl font-bold text-gray-900">₹{price}</p>
                  <p className="mt-2 mb-4 text-sm text-gray-500">
                    {plan.description} <br />
                    Valid for {duration}
                  </p>

                  <div className="mb-4 space-y-3">
                    <div>
                      <label className="block mb-1 text-xs font-medium text-gray-500">Meal Type</label>
                      <select
                        className={selectClass}
                        value={currentPlanDetails.mealType}
                        onChange={(e) => handleDetailChange(plan.name, "mealType", e.target.value)}
                      >
                        <option value="veg">Veg</option>
                        <option value="non-veg">Non-Veg</option>
                        <option value="both">Both</option>
                      </select>
                    </div>
                    <div>
                      <label className="flex items-center gap-1 mb-1 text-xs font-medium text-gray-500"><MealSlotIcon slot="both" />Lunch / Dinner</label>
                      <select
                        className={selectClass}
                        value={currentPlanDetails.lunchDinner}
                        onChange={(e) => handleDetailChange(plan.name, "lunchDinner", e.target.value)}
                      >
                        <option value="lunch">Only Lunch</option>
                        <option value="dinner">Only Dinner</option>
                        <option value="lunchAndDinner">Both</option>
                      </select>
                    </div>
                    <div>
                      {(currentPlanDetails.lunchDinner === "lunchAndDinner"
                        ? [
                            { field: "carbType", label: "Lunch Carb Type", value: currentPlanDetails.carbType },
                            { field: "dinnerCarbType", label: "Dinner Carb Type", value: currentPlanDetails.dinnerCarbType || currentPlanDetails.carbType },
                          ]
                        : [{ field: "carbType", label: "Carb Type", value: currentPlanDetails.carbType }]
                      ).map(({ field, label, value }) => (
                        <div key={field} className="mb-2 last:mb-0">
                          <label className="block mb-1 text-xs font-medium text-gray-500">{label}</label>
                          <select className={selectClass} value={value} onChange={(e) => handleDetailChange(plan.name, field, e.target.value)}>
                            {carbTypes.map((carbType) => (
                              <option key={carbType.slug} value={carbType.slug}>
                                {carbType.name}
                              </option>
                            ))}
                          </select>
                          {carbs.description(value) && <p className="mt-1 text-xs text-gray-500">{carbs.description(value)}</p>}
                          {carbs.nutritionLine(value) && <p className="mt-1 text-xs text-gray-400">{carbs.nutritionLine(value)} (per meal)</p>}
                        </div>
                      ))}
                      <Link
                        to="/dashboard/macro-calculator"
                        className="inline-flex gap-1 items-center mt-1.5 text-xs font-semibold text-theme-color-1 hover:underline"
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        Not sure? Find your carb type with the macro calculator
                      </Link>
                    </div>

                    {wouldOverlap ? (
                      // This purchase will queue behind the current plan and activate
                      // automatically the moment it finishes — whatever start date is
                      // stored now gets overwritten with the real activation date at
                      // that point, so asking the customer to guess one here only
                      // invites exactly the confusion this note is meant to prevent.
                      <p className="flex gap-1.5 items-start px-3 py-2 text-xs text-center text-gray-600 bg-gray-50 rounded-lg border border-gray-200">
                        <CalendarDays className="flex-shrink-0 mt-0.5 w-3.5 h-3.5" />
                        Start date: automatic — this activates right after your current plan ends, so there's nothing to pick here.
                      </p>
                    ) : (
                      <div>
                        <label className="block mb-1 text-xs font-medium text-gray-500">Meal Start Date</label>
                        <input
                          type="date"
                          className={selectClass}
                          onChange={(e) => handleDetailChange(plan.name, "mealStartDate", e.target.value)}
                          value={currentPlanDetails.mealStartDate}
                          min={getMinimumDate(currentPlanDetails.lunchDinner)}
                          onKeyDown={(e) => e.preventDefault()}
                        />
                        {dateWarnings[plan.name] && (
                          <p className="flex gap-1.5 items-start px-2 py-1 mt-1 text-xs text-amber-700 bg-amber-50 rounded border border-amber-300">
                            <AlertTriangle className="flex-shrink-0 mt-0.5 w-3.5 h-3.5" />
                            {dateWarnings[plan.name]}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label className="block mb-1 text-xs font-medium text-gray-500">Allergies / Note</label>
                      <input
                        type="text"
                        placeholder="Any allergies, or a note for our kitchen?"
                        className={selectClass}
                        value={currentPlanDetails.allergy}
                        onChange={(e) => handleDetailChange(plan.name, "allergy", e.target.value)}
                      />
                    </div>

                    <TastePreferenceFields
                      spiceLevel={currentPlanDetails.spiceLevel}
                      flavourPreferences={currentPlanDetails.flavourPreferences}
                      selectClass={selectClass}
                      onChange={(next) =>
                        setPlanDetails((prev) => ({ ...prev, [plan.name]: { ...prev[plan.name], ...next } }))
                      }
                    />
                  </div>

                  {canBuy && (
                    <PlanCoupon
                      planName={plan.name}
                      lunchDinner={currentPlanDetails.lunchDinner}
                      price={price}
                      code={couponCodes[plan.name] || ""}
                      onCodeChange={setCouponCode(plan.name)}
                    />
                  )}

                  {/* ── Status area ── */}
                  {isActive ? (
                    // This plan is already one of the user's active plans
                    <>
                      <p className="flex gap-1.5 justify-center items-center py-2.5 font-bold text-green-700 rounded-lg border-2 border-green-500 bg-green-50">
                        <CheckCircle2 className="w-4 h-4" />
                        Currently Active Plan
                      </p>
                      {(!hasQueuedPlan || !wouldOverlap) && (
                        <>
                          <p className="flex gap-1.5 items-start px-2 py-1.5 mt-2 mb-2 text-xs text-amber-700 bg-amber-50 rounded border border-amber-300">
                            <Info className="flex-shrink-0 mt-0.5 w-3.5 h-3.5" />
                            {wouldOverlap
                              ? "This will be queued and activate when your current plan finishes."
                              : "This covers a different meal type than your active plan, so it will activate immediately and run alongside it."}
                          </p>
                          <Button
                            onClick={() => openReview(plan.name)}
                            classes="w-full justify-center mt-2"
                          >
                            {wouldOverlap ? "Queue as Next Plan" : "Subscribe"}
                          </Button>
                        </>
                      )}
                    </>
                  ) : isQueued ? (
                    // This plan is already queued as next
                    <p className="flex gap-1.5 justify-center items-center py-2.5 font-bold text-amber-700 rounded-lg border-2 border-amber-400 bg-amber-50">
                      <Clock className="w-4 h-4" />
                      Queued as Your Next Plan
                    </p>
                  ) : hasQueuedPlan && wouldOverlap ? (
                    // User already has a different plan queued, and this selection
                    // would also need to queue — can't queue a second one
                    <p className="flex gap-1.5 justify-center items-center py-2.5 font-medium text-gray-500 rounded-lg border-2 border-gray-300 bg-gray-50">
                      <Lock className="w-4 h-4" />
                      Next plan slot is already taken
                    </p>
                  ) : (
                    // Normal subscribe / queue-as-next
                    <>
                      {isSubscribed && (
                        <p className="flex gap-1.5 items-start px-2 py-1.5 mb-2 text-xs text-amber-700 bg-amber-50 rounded border border-amber-300">
                          <Info className="flex-shrink-0 mt-0.5 w-3.5 h-3.5" />
                          {wouldOverlap
                            ? "This will be queued and activate when your current plan finishes."
                            : "This covers a different meal type than your active plan, so it will activate immediately and run alongside it."}
                        </p>
                      )}
                      <Button
                        onClick={() => openReview(plan.name)}
                        classes="w-full justify-center"
                      >
                        {isSubscribed ? (wouldOverlap ? "Queue as Next Plan" : "Subscribe") : "Select"}
                      </Button>
                    </>
                  )}

                  {errorMessages[plan.name] && (
                    <p className="mt-1 text-sm text-red-500">{errorMessages[plan.name]}</p>
                  )}

                  <div className="pt-4 mt-4 border-t border-gray-100">
                    <ul className="space-y-2 text-left">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex gap-2 items-start text-sm text-gray-700">
                          <CheckmarkCircleOutline className="flex-shrink-0 w-5 h-5 text-theme-color-1" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      {reviewPlan && (
        <ReviewOrderPopup
          planName={reviewPlan.name}
          price={reviewQuote.price}
          meals={reviewQuote.meals}
          details={reviewDetails}
          carbLabel={carbs.subscriptionLabel({
            carbType: reviewDetails.carbType,
            dinnerCarbType: reviewDetails.lunchDinner === "lunchAndDinner" ? reviewDetails.dinnerCarbType : "",
          })}
          startsAfterCurrent={purchaseOverlapsActiveSubs(reviewDetails.lunchDinner, currentPlans)}
          couponCode={couponCodes[reviewPlan.name] || ""}
          onClose={() => setReview(null)}
          onPay={(couponCode, setMessage, useWallet) => payForPlan(reviewPlan.name, couponCode, setMessage, useWallet)}
        />
      )}
    </DashboardLayoutComponent>
  );
};

const SubscriptionPlans = () => {
  const { data: plans, isLoading: plansLoading, isError: plansError, refetch: refetchPlans } = useActivePlans();
  const { data: carbTypes, isLoading: carbsLoading, isError: carbsError, refetch: refetchCarbs } = useActiveCarbTypes();
  const isLoading = plansLoading || carbsLoading;
  const isError = plansError || carbsError;
  const refetch = () => {
    refetchPlans();
    refetchCarbs();
  };

  if (isLoading || isError || !plans || !carbTypes) {
    return (
      <DashboardLayoutComponent>
        <div className="flex flex-col justify-center items-center py-24 text-center">
          {isError ? (
            <>
              <p className="text-gray-600">We could not load the plans.</p>
              <button type="button" onClick={() => refetch()} className="px-4 py-2 mt-3 text-sm font-semibold text-white rounded-lg bg-theme-color-1">
                Try again
              </button>
            </>
          ) : (
            <div className="w-10 h-10 rounded-full border-b-2 animate-spin border-theme-color-1"></div>
          )}
        </div>
      </DashboardLayoutComponent>
    );
  }

  return <PlansContent key={`${plans.map((plan) => plan.name).join("|")}#${carbTypes.map((carbType) => carbType.slug).join("|")}`} plans={plans} carbTypes={carbTypes} />;
};

export default SubscriptionPlans;
