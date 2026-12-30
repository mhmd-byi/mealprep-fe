import { useNavigate } from "react-router-dom";
import {
  UtensilsCrossed,
  ShoppingBasket,
  Activity,
  XCircle,
  Settings2,
  CalendarClock,
  Flame,
  Receipt,
  ClipboardList,
  HelpCircle,
  MessageCircle,
  Calculator,
  Gift,
} from "lucide-react";
import useSubscription from "../../Plans/useSubscription";
import { WHATSAPP_URL, navTone } from "../../../navTones";

export const Services = () => {
  const navigate = useNavigate();
  const { currentPlan, currentPlans } = useSubscription();
  const hasBothMealTypePlan = (currentPlans || []).some((plan) => plan.mealType === "both");

  const checkForMeals = () => {
    if (currentPlan) {
      if (currentPlan?.meals <= 0) {
        return false;
      } else if (currentPlan?.lunchMeals + currentPlan?.dinnerMeals + currentPlan?.nextDayLunchMeals + currentPlan?.nextDayDinnerMeals === 0) {
        return false;
      } else {
        return true;
      }
    }
  };

  const showServices = checkForMeals();

  const services = [
    { name: "Food Menu", path: "/dashboard/food-menu", icon: UtensilsCrossed, showOnlyToSubscribed: false },
    { name: "À la carte", path: "/dashboard/a-la-carte", icon: ShoppingBasket, showOnlyToSubscribed: false },
    { name: "Meal Trackings", path: "/dashboard/meal-tracking", icon: Activity, showOnlyToSubscribed: false },
    { name: "Cancel Meal Request", path: "/dashboard/cancel-request", icon: XCircle, showOnlyToSubscribed: true },
    { name: "Customized Meal", path: "/dashboard/customize-your-meal", icon: Settings2, showOnlyToSubscribed: true },
    { name: "Meal Schedule", path: "/dashboard/meal-schedule", icon: CalendarClock, showOnlyToSubscribed: true, requiresBothPlan: true },
    { name: "Taste Preferences", path: "/dashboard/my-taste-preferences", icon: Flame, showOnlyToSubscribed: true },
    { name: "My Billings", path: "/dashboard/my-billing", icon: Receipt, showOnlyToSubscribed: true },
    { name: "Subscription Plans", path: "/dashboard/plans", icon: ClipboardList, showOnlyToSubscribed: false },
    { name: "Macro Calculator", path: "/dashboard/macro-calculator", icon: Calculator, showOnlyToSubscribed: false },
    { name: "Refer & Earn", path: "/dashboard/wallet", icon: Gift, showOnlyToSubscribed: false },
    { name: "Chat on WhatsApp", path: WHATSAPP_URL, icon: MessageCircle, showOnlyToSubscribed: false },
    { name: "FAQs", path: "/dashboard/help", icon: HelpCircle, showOnlyToSubscribed: false },
  ];

  const handleClick = (path) => {
    if (path.startsWith("http")) {
      window.open(path, "_blank");
    } else {
      navigate(path);
    }
  };

  const visibleServices = services.filter(
    (service) =>
      (service.showOnlyToSubscribed === false || (showServices && service.showOnlyToSubscribed)) &&
      (!service.requiresBothPlan || hasBothMealTypePlan)
  );

  return (
    <div className="px-4 pt-4 pb-8 text-left">
      <p className="mb-2.5 text-base font-bold text-gray-900 lg:mb-3">Quick Actions</p>
      <div className="grid grid-cols-4 gap-2 lg:gap-3">
        {visibleServices.map((service) => (
          <button
            key={service.name}
            type="button"
            onClick={() => handleClick(service.path)}
            className="flex flex-col justify-center items-center p-1 text-center bg-white rounded-xl border border-gray-100 shadow-sm transition-colors aspect-square lg:aspect-auto lg:p-4 lg:rounded-2xl hover:border-theme-color-1"
          >
            <div className={`flex justify-center items-center mb-1 w-9 h-9 rounded-lg lg:mb-2 lg:w-12 lg:h-12 lg:rounded-xl ${navTone(service.path)}`}>
              <service.icon className="w-5 h-5 lg:w-6 lg:h-6" />
            </div>
            <p className="text-[11px] font-semibold leading-[14px] text-gray-800 line-clamp-2 lg:text-sm">{service.name}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Services;
