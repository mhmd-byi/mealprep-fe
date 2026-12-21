import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import sidebarData from "./data.json";
import mealprepLogo from "../../../assets/images/logo/mp-logo.png";
import { useDashboard } from "../Dashboard/useDashboard";
import { CalendarDays, ChevronRight, ChevronUp, ConciergeBell, Leaf, LogOut, UserCircle, X } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { useHeader } from "../Header/useHeader";
import useSubscription from "../../../pages/Plans/useSubscription";
import userProfileImg from "../../../assets/images/user/user-placeholder.png";
import { navTone } from "../../../navTones";
import { AdminHelpLauncher } from "../Tour/AdminHelpLauncher";

const shortPlanName = (name) => name.trim().replace(/\s+(meal\s+)?(plan|pack)$/i, "");

const SummaryStat = ({ label, value, className = "flex-1" }) => (
  <div className={`min-w-0 ${className}`}>
    <p className="text-xs text-green-100 truncate">{label}</p>
    <p className="text-lg font-bold leading-tight text-white truncate">{value}</p>
  </div>
);

const Sidebar = ({ closeSidebar }) => {
  const { userDetails, isLoading: isUserLoading } = useDashboard();
  const { logout } = useHeader();
  const { isSubscribed, currentPlan, currentPlans, isLoading: isSubscriptionLoading } = useSubscription();

  const isLoading = isUserLoading || isSubscriptionLoading;

  const fetchUserProfileImage = userDetails.profileImageUrl;
  const fetchUserName = userDetails.firstName;
  const userRole = userDetails.role;

  const { data: contactSummary } = useQuery({
    queryKey: ["contact-messages", "summary"],
    queryFn: async () =>
      (
        await axios.get(`${process.env.REACT_APP_API_URL}admin/contact-messages/summary`, {
          headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
        })
      ).data,
    enabled: userRole === "admin",
    refetchInterval: 60 * 1000,
  });
  const { data: placedOrders } = useQuery({
    queryKey: ["alacarte", "orders", "placed-count"],
    queryFn: async () =>
      (
        await axios.get(`${process.env.REACT_APP_API_URL}admin/alacarte/orders`, {
          headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
          params: { status: "placed", limit: 1 },
        })
      ).data,
    enabled: userRole === "admin",
    refetchInterval: 30 * 1000,
  });
  const badgeCounts = {
    contactMessages: contactSummary?.newCount || 0,
    alacarteOrders: placedOrders?.total || 0,
  };

  const navigate = useNavigate();
  const location = useLocation();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState(null);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target) &&
        !event.target.closest("[data-sidebar-profile-menu]")
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Portaled to <body> with real viewport coordinates — local absolute
  // positioning here gets painted over by the nav buttons above it, since
  // Framer Motion gives each one its own stacking context (via the
  // transform/will-change it applies for the stagger-in and active pill),
  // which breaks normal DOM-order stacking.
  useEffect(() => {
    if (!isProfileMenuOpen || !profileMenuRef.current) {
      setMenuPos(null);
      return;
    }
    const rect = profileMenuRef.current.getBoundingClientRect();
    setMenuPos({
      left: rect.left + 16,
      width: rect.width - 32,
      bottom: window.innerHeight - rect.top + 8,
    });
  }, [isProfileMenuOpen]);

  const handleNavigate = (path) => {
    if (path.startsWith('http')) {
      window.open(path, '_blank');
    } else {
      navigate(path);
    }
    closeSidebar();
  };

  const handleProfileNavigate = () => {
    setIsProfileMenuOpen(false);
    handleNavigate("/dashboard/profile");
  };

  const mealConditions = currentPlan?.lunchMeals + currentPlan?.dinnerMeals + currentPlan?.nextDayLunchMeals + currentPlan?.nextDayDinnerMeals === 0 || currentPlan?.lunchMeals + currentPlan?.dinnerMeals + currentPlan?.nextDayLunchMeals + currentPlan?.nextDayDinnerMeals === null || isNaN(currentPlan?.lunchMeals + currentPlan?.dinnerMeals + currentPlan?.nextDayLunchMeals + currentPlan?.nextDayDinnerMeals)

  const mealsLeft =
    (currentPlan?.lunchMeals || 0) +
    (currentPlan?.dinnerMeals || 0) +
    (currentPlan?.nextDayLunchMeals || 0) +
    (currentPlan?.nextDayDinnerMeals || 0);

  const isItemVisible = (item) => {
    if (item.requiresSubscription && !isSubscribed) {
      return false;
    }
    if (item.requiresSubscription && (mealConditions)) {
      return false;
    }
    if (item.requiresBothPlan && !(currentPlans || []).some((plan) => plan.mealType === "both")) {
      return false;
    }
    if (item.adminOnly && userRole !== "admin") {
      return false;
    }
    if (item.userOnly && userRole === "admin") {
      return false;
    }

    return true;
  };

  const visibleItems = sidebarData.filter(isItemVisible);
  let adminSectionStarted = false;
  const planName = isSubscribed && currentPlan?.plan ? shortPlanName(currentPlan.plan) : "No plan";

  return (
    <div
      data-tour="sidebar"
      className="flex flex-col w-[82vw] max-w-[20rem] h-full overflow-y-auto text-gray-900 bg-[#fbfcf9] border-r border-gray-100 md:w-80 md:max-w-none lg:w-72"
    >
      {userRole === "admin" && <AdminHelpLauncher />}
      <div className="flex flex-shrink-0 justify-between items-center px-4 pt-6 pb-3">
        <img src={mealprepLogo} alt="Mealprep Logo" className="w-32" />
        <button
          onClick={closeSidebar}
          aria-label="Close menu"
          className="flex justify-center items-center w-9 h-9 bg-green-50 rounded-lg md:hidden"
        >
          <X className="w-5 h-5 text-gray-900" />
        </button>
      </div>

      {!isLoading && userRole !== "admin" && (
        <div className="flex overflow-hidden relative flex-shrink-0 gap-2 items-center px-3.5 py-2.5 mx-4 mb-2.5 bg-green-800 rounded-2xl shadow-sm">
          <Leaf className="absolute -right-5 -bottom-6 w-20 h-20 text-white opacity-10 pointer-events-none" />
          <ConciergeBell className="flex-shrink-0 w-6 h-6 text-green-100" />
          <SummaryStat label="Meals Left" value={mealsLeft.toLocaleString("en-IN")} />
          <div className="self-stretch w-px bg-white/25" />
          <CalendarDays className="flex-shrink-0 w-[18px] h-[18px] text-green-100" />
          <SummaryStat label="Active Plan" value={planName} className="flex-[1.2]" />
        </div>
      )}

      <nav className="flex-1 px-3 pb-2">
        {isLoading ? (
          <div className="flex justify-center items-center py-10">
            <div className="w-8 h-8 rounded-full border-2 animate-spin border-theme-color-1 border-t-transparent"></div>
          </div>
        ) : (
          visibleItems.map((item, index) => {
            const showAdminLabel = item.adminOnly && !adminSectionStarted;
            if (showAdminLabel) adminSectionStarted = true;
            const isActive =
              location.pathname === item.path || (item.path !== "/dashboard" && location.pathname.startsWith(`${item.path}/`));
            const Icon = LucideIcons[item.icon];
            return (
              <React.Fragment key={index}>
                {showAdminLabel && (
                  <p className="px-2 pt-4 pb-1.5 text-xs font-semibold tracking-wider text-gray-400 uppercase">Admin</p>
                )}
                <motion.button
                  data-nav-path={item.path}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.025, duration: 0.2 }}
                  whileTap={{ scale: 0.97 }}
                  className={`relative flex items-center gap-2.5 w-full px-1.5 rounded-xl text-left ${
                    isActive ? "shadow-sm" : "hover:bg-green-50/60"
                  }`}
                  onClick={() => handleNavigate(item.path)}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActivePill"
                      className="absolute inset-0 bg-green-800 rounded-xl"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span
                    className={`relative z-10 flex flex-shrink-0 justify-center items-center my-[5px] w-[34px] h-[34px] rounded-lg ${
                      isActive ? "bg-white/15 text-white" : navTone(item.path)
                    }`}
                  >
                    {Icon && <Icon className="w-[18px] h-[18px]" />}
                  </span>
                  <span
                    className={`relative z-10 flex flex-1 gap-2 items-center self-stretch pr-1.5 min-w-0 ${
                      isActive ? "" : "border-b border-gray-100"
                    }`}
                  >
                    <span className={`flex-1 text-sm font-semibold truncate ${isActive ? "text-white" : "text-gray-900"}`}>
                      {item.name}
                    </span>
                    {item.badge && badgeCounts[item.badge] > 0 && (
                      <span className="px-1.5 min-w-[1.25rem] text-xs font-bold text-center text-white bg-red-500 rounded-full">
                        {badgeCounts[item.badge]}
                      </span>
                    )}
                    <ChevronRight className={`flex-shrink-0 w-4 h-4 ${isActive ? "text-white" : "text-gray-400"}`} />
                  </span>
                </motion.button>
              </React.Fragment>
            );
          })
        )}
      </nav>

      <div className="relative flex-shrink-0 px-4 pt-2 pb-4" ref={profileMenuRef}>
        {menuPos &&
          createPortal(
            <AnimatePresence>
              {isProfileMenuOpen && (
                <motion.div
                  data-sidebar-profile-menu
                  initial={{ opacity: 0, scale: 0.95, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: 4 }}
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                  className="overflow-hidden fixed bg-white rounded-xl border border-gray-200 shadow-lg origin-bottom z-[300]"
                  style={{ left: menuPos.left, width: menuPos.width, bottom: menuPos.bottom }}
                >
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={handleProfileNavigate}
                    className="flex gap-3 items-center px-4 py-3 w-full text-sm font-medium text-left text-gray-800 transition-colors hover:bg-gray-50"
                  >
                    <UserCircle className="flex-shrink-0 w-4 h-4 text-gray-700" />
                    Profile
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={logout}
                    className="flex gap-3 items-center px-4 py-3 w-full text-sm font-medium text-left text-red-600 border-t border-gray-100 transition-colors hover:bg-red-50"
                  >
                    <LogOut className="flex-shrink-0 w-4 h-4" />
                    Log out
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}
        <button
          type="button"
          onClick={() => setIsProfileMenuOpen((v) => !v)}
          className="flex overflow-hidden relative gap-3 items-center p-3 w-full bg-green-50 rounded-2xl border border-green-100 transition-colors hover:bg-green-100/60"
        >
          <Leaf className="absolute right-9 -bottom-6 w-[72px] h-[72px] opacity-10 pointer-events-none text-theme-color-1" />
          <img
            src={fetchUserProfileImage || userProfileImg}
            alt="Profile"
            className="object-cover flex-shrink-0 w-11 h-11 rounded-full ring-2 ring-white"
          />
          <div className="flex-1 min-w-0 text-left">
            <p className="text-xs text-gray-500">Hi there,</p>
            <p className="font-bold text-gray-900 truncate">{fetchUserName}</p>
          </div>
          <ChevronUp className={`flex-shrink-0 w-[18px] h-[18px] text-gray-700 transition-transform ${isProfileMenuOpen ? "" : "rotate-180"}`} />
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
