import { useQueryClient } from "@tanstack/react-query";

export const api = (path) => `${process.env.REACT_APP_API_URL}${path}`;

export const authHeaders = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

export const fieldClass =
  "block w-full h-[42px] rounded-lg border-0 px-3.5 text-sm text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-theme-color-1";

export const cardClass = "p-5 space-y-4 bg-white rounded-2xl border border-gray-100 shadow-sm";

export const PAYOUT_METHODS = ["UPI", "Bank Transfer", "Cash"];

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

export const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export const errorText = (error, fallback) => error?.response?.data?.message || fallback;

export const useWalletRefresh = () => {
  const queryClient = useQueryClient();
  return () => ["wallet-summary", "wallet-balances", "wallet-payouts", "admin-wallet"].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
};

export const SectionHeading = ({ icon: Icon, title, hint, children }) => (
  <div className="flex flex-wrap gap-3 justify-between items-start">
    <div className="flex gap-2.5 items-start">
      <span className="flex flex-shrink-0 justify-center items-center w-8 h-8 rounded-full bg-green-50 text-theme-color-1">
        <Icon className="w-4 h-4" />
      </span>
      <div>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        {hint && <p className="text-xs text-gray-500">{hint}</p>}
      </div>
    </div>
    {children}
  </div>
);
