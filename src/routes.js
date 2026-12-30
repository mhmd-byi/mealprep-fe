import { ForgotPassword, ResetPassword, Signup } from "./pages";
import ResetPasswordSuccess from "./pages/Password-Reset-Success/resetPasswordSuccess";
import Login from "./pages/login/login";
import Profile from "./pages/Profile";
import FoodMenu from "./pages/Food-Menu";
import SubscriptionPlans from "./pages/Plans";
import { Feedback } from "./pages/feedback";
import { DashboardPage } from "./pages/Dashboard";
import { MealCalendar } from "./pages/Meal-Calendar";
import { HelpPage } from "./pages/Help";
import { MyPlan } from "./pages/My-Plans";
import { MyMealSchedule } from "./pages/My-Schedule";
import { MyTastePreferences } from "./pages/My-Taste";
import MacroCalculator from "./pages/Macro-Calculator";
import Wallet from "./pages/Wallet";
import ManageReferrals from "./pages/Admin/Referrals";
import ManageDashboardBanners from "./pages/Admin/DashboardBanners";
import Inventory from "./pages/Admin/Inventory";
import Labels from "./pages/Admin/Labels";
import AddMeal from "./pages/Admin/Add-Meal";
import MealLibrary from "./pages/Admin/Meal-Library";
import MealCategories from "./pages/Admin/Meal-Categories";
import TastePreferences from "./pages/Admin/Taste-Preferences";
import Professions from "./pages/Admin/Professions";
import Notes from "./pages/Admin/Notes";
import Notifications from "./pages/Admin/Notifications";
import Alacarte from "./pages/Admin/Alacarte";
import AlacarteShop from "./pages/Alacarte";
import ManagePlans from "./pages/Admin/Plans";
import ManageCarbTypes from "./pages/Admin/CarbTypes";
import ContactMessages from "./pages/Admin/ContactMessages";
import CancelRequest from "./pages/Cancel-Request";
import { UserListWithCancelRequest } from "./pages/Admin/User-List-of-Cancel-Request";
import { UserListOfMealDelivery } from "./pages/Admin/User-List-Of-Meal-Delivery";
import { CustomizeYourMeal } from "./pages/customize-your-meal";
import { AllRegisteredUsers } from "./pages/Admin/All-Registered-Users";
import { UserListWithCustomisationRequest } from "./pages/Admin/User-List-of-Customisation-Request";
import { MealTracking } from "./pages/MealTracking";
import AddHoliday from "./pages/Add-Holiday";
import AllHolidays from "./pages/All-Holidays";
import { UserMealTracking } from "./pages/Admin/User-Meal-Tracking";
import { DietaryStockReport } from "./pages/Admin/Dietary-Stock-Report";
import { Expenses } from "./pages/Admin/Expenses";
import { ManageSubscriptions } from "./pages/Admin/Manage-Subscriptions";
import { FinanceDashboard } from "./pages/Admin/Finance-Dashboard";
import { AuditLog } from "./pages/Admin/Audit-Log";
import CatalogLog from "./pages/Admin/CatalogLog";
import ManageCoupons from "./pages/Admin/Coupons";
import CouponForm from "./pages/Admin/Coupons/CouponForm";
import CouponDetail from "./pages/Admin/Coupons/CouponDetail";
import AdminGuide from "./pages/Admin/AdminGuide";
export const routes = [
  {
    path: "/",
    component: Login,
    exact: true,
  },
  {
    path: "/signup",
    component: Signup,
    exact: true,
  },
  {
    path: "/forgot-password",
    component: ForgotPassword,
    exact: true,
  },
  {
    path: "/reset-password-successfully",
    component: ResetPasswordSuccess,
    exact: true,
  },
  {
    path: "/reset-password/:token",
    component: ResetPassword,
    exact: true,
  },
  {
    path: "/dashboard/profile",
    component: Profile,
    exact: true,
  },
  {
    path: "/dashboard/food-menu",
    component: FoodMenu,
    exact: true,
  },
  {
    path: "/dashboard/plans",
    component: SubscriptionPlans,
    exact: true,
  },
  {
    path: "/dashboard/feedback",
    component: Feedback,
    exact: true,
  },
  {
    path: "/dashboard",
    component: DashboardPage,
    exact: true,
  },
  {
    path: "/dashboard/meal-calendar",
    component: MealCalendar,
    exact: true,
  },
  {
    path: "/dashboard/help",
    component: HelpPage,
    exact: true,
  },
  {
    path: "/dashboard/my-billing",
    component: MyPlan,
    exact: true,
  },
  {
    path: "/dashboard/meal-schedule",
    component: MyMealSchedule,
    exact: true,
  },
  {
    path: "/dashboard/my-taste-preferences",
    component: MyTastePreferences,
    exact: true,
  },
  {
    path: "/dashboard/macro-calculator",
    component: MacroCalculator,
    exact: true,
  },
  {
    path: "/dashboard/wallet",
    component: Wallet,
    exact: true,
  },
  {
    path: "/dashboard/referrals",
    component: ManageReferrals,
    exact: true,
  },
  {
    path: "/dashboard/dashboard-banners",
    component: ManageDashboardBanners,
    exact: true,
  },
  {
    path: "/dashboard/inventory",
    component: Inventory,
    exact: true,
  },
  {
    path: "/dashboard/labels",
    component: Labels,
    exact: true,
  },
  {
    path: "/dashboard/add-menu",
    component: AddMeal,
    exact: true,
  },
  {
    path: "/dashboard/meal-library",
    component: MealLibrary,
    exact: true,
  },
  {
    path: "/dashboard/meal-categories",
    component: MealCategories,
    exact: true,
  },
  {
    path: "/dashboard/taste-preferences",
    component: TastePreferences,
    exact: true,
  },
  {
    path: "/dashboard/professions",
    component: Professions,
    exact: true,
  },
  {
    path: "/dashboard/notes",
    component: Notes,
    exact: true,
  },
  {
    path: "/dashboard/notifications",
    component: Notifications,
    exact: true,
  },
  {
    path: "/dashboard/alacarte",
    component: Alacarte,
    exact: true,
  },
  {
    path: "/dashboard/a-la-carte",
    component: AlacarteShop,
    exact: true,
  },
  {
    path: "/dashboard/manage-plans",
    component: ManagePlans,
    exact: true,
  },
  {
    path: "/dashboard/manage-carb-types",
    component: ManageCarbTypes,
    exact: true,
  },
  {
    path: "/dashboard/coupons",
    component: ManageCoupons,
    exact: true,
  },
  {
    path: "/dashboard/coupons/new",
    component: CouponForm,
    exact: true,
  },
  {
    path: "/dashboard/coupons/:couponId",
    component: CouponDetail,
    exact: true,
  },
  {
    path: "/dashboard/coupons/:couponId/edit",
    component: CouponForm,
    exact: true,
  },
  {
    path: "/dashboard/contact-messages",
    component: ContactMessages,
    exact: true,
  },
  {
    path: "/dashboard/cancel-request",
    component: CancelRequest,
    exact: true,
  },
  {
    path: "/dashboard/user-cancel-request-list",
    component: UserListWithCancelRequest,
    exact: true,
  },
  {
    path: "/dashboard/meal-delivery-list",
    component: UserListOfMealDelivery,
    exact: true,
  },
  {
    path: "/dashboard/customize-your-meal",
    component: CustomizeYourMeal,
    exact: true,
  },
  {
    path: "/dashboard/all-registered-users",
    component: AllRegisteredUsers,
    exact: true,
  },
  {
    path: "/dashboard/get-list-of-customisation-request",
    component: UserListWithCustomisationRequest,
    exact: true,
  },
  {
    path: "/dashboard/meal-tracking",
    component: MealTracking,
    exact: true,
  },
  {
    path: "/dashboard/add-holiday",
    component: AddHoliday,
    exact: true,
  },
  {
    path: "/dashboard/all-holiday",
    component: AllHolidays,
    exact: true,
  },
  {
    path: "/dashboard/user-meal-tracking",
    component: UserMealTracking,
    exact: true,
  },
  {
    path: "/dashboard/dietary-stock-report",
    component: DietaryStockReport,
    exact: true,
  },
  {
    path: "/dashboard/expenses",
    component: Expenses,
    exact: true,
  },
  {
    path: "/dashboard/manage-subscriptions",
    component: ManageSubscriptions,
    exact: true,
  },
  {
    path: "/dashboard/finance-dashboard",
    component: FinanceDashboard,
    exact: true,
  },
  {
    path: "/dashboard/audit-log",
    component: AuditLog,
    exact: true,
  },
  {
    path: "/dashboard/catalog-log",
    component: CatalogLog,
    exact: true,
  },
  {
    path: "/dashboard/admin-guide",
    component: AdminGuide,
    exact: true,
  }
];
