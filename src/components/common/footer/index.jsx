import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useDashboard } from "../Dashboard/useDashboard";
import { TabIcon } from "./TabIcons";

const TABS = [
  { name: "Home", path: "/dashboard", icon: "home" },
  { name: "Menu", path: "/dashboard/food-menu", icon: "menu" },
  { name: "Tracking", path: "/dashboard/meal-tracking", icon: "tracking" },
  { name: "Plans", path: "/dashboard/plans", icon: "plans" },
  { name: "Profile", path: "/dashboard/profile", icon: "profile" },
];

const GLASS = {
  background: "rgba(255, 255, 255, 0.72)",
  backdropFilter: "blur(20px) saturate(1.6)",
  WebkitBackdropFilter: "blur(20px) saturate(1.6)",
  border: "0.5px solid rgba(0, 0, 0, 0.08)",
  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.16)",
};

export const Footer = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userDetails } = useDashboard();

  if (userDetails.role === "admin") return null;

  return (
    <footer
      className="flex fixed inset-x-5 z-30 justify-center pointer-events-none print:hidden"
      style={{ bottom: "max(calc(env(safe-area-inset-bottom) - 8px), 12px)" }}
    >
      <nav className="flex items-stretch p-1 w-full max-w-md rounded-full pointer-events-auto" style={GLASS}>
        {TABS.map((tab) => {
          const isActive = location.pathname === tab.path;
          return (
            <motion.button
              key={tab.path}
              type="button"
              aria-label={tab.name}
              aria-current={isActive ? "page" : undefined}
              onClick={() => navigate(tab.path)}
              whileTap={{ scale: 0.94 }}
              style={{ WebkitTapHighlightColor: "transparent" }}
              className={`flex flex-col flex-1 gap-[2px] justify-center items-center h-14 rounded-full ${
                isActive ? "text-theme-color-1 bg-[rgba(118,118,128,0.16)]" : "text-[#3a3a3c]"
              }`}
            >
              <TabIcon name={tab.icon} active={isActive} />
              <span className="text-[11px] font-medium leading-[13px]">{tab.name}</span>
            </motion.button>
          );
        })}
      </nav>
    </footer>
  );
};
