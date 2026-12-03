import { useState } from "react";
import axios from "axios";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";

const base = () => process.env.REACT_APP_API_URL;
const auth = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

export const COUPONS_KEY = "coupons";

export const couponErrorText = (error, fallback) => error?.response?.data?.message || error?.message || fallback;

export const normalizeCouponCode = (value) => String(value || "").trim().toUpperCase().replace(/\s+/g, "");

export const checkCoupon = async (context, code) => (await axios.post(`${base()}coupons/check`, { ...context, code }, auth())).data;

export const useCouponOffers = (context, enabled) =>
  useQuery({
    queryKey: [COUPONS_KEY, "offers", JSON.stringify(context)],
    queryFn: async () => (await axios.post(`${base()}coupons/offers`, context, auth())).data.offers || [],
    enabled,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });

export const useAppliedCoupon = (context, enabled = true) => {
  const [code, setCode] = useState("");
  return useCouponCheck(context, code, setCode, enabled);
};

export const useCouponCheck = (context, code, setCode, enabled = true) => {
  const queryClient = useQueryClient();
  const contextKey = JSON.stringify(context);

  const query = useQuery({
    queryKey: [COUPONS_KEY, "check", contextKey, code],
    queryFn: () => checkCoupon(context, code),
    enabled: enabled && Boolean(code),
    retry: false,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const apply = async (input) => {
    const next = normalizeCouponCode(input);
    if (!next) throw new Error("Enter a coupon code.");
    const data = await checkCoupon(context, next);
    queryClient.setQueryData([COUPONS_KEY, "check", contextKey, data.code], data);
    setCode(data.code);
    return data;
  };

  const result = code && query.data && !query.isError ? query.data : null;

  return {
    code,
    result,
    discount: result ? result.discount : 0,
    error: code && query.isError ? couponErrorText(query.error, "This code can't be used right now.") : "",
    isChecking: Boolean(code) && query.isFetching,
    appliedCode: result ? code : "",
    apply,
    remove: () => setCode(""),
  };
};

export const STATUS_STYLES = {
  active: "bg-green-100 text-green-800",
  scheduled: "bg-blue-100 text-blue-800",
  paused: "bg-amber-100 text-amber-800",
  expired: "bg-gray-100 text-gray-600",
  used_up: "bg-gray-100 text-gray-600",
};

export const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "scheduled", label: "Scheduled" },
  { key: "paused", label: "Paused" },
  { key: "ended", label: "Ended" },
];

export const AUDIENCE_OPTIONS = [
  { value: "all", label: "All customers", hint: "Anyone can use it" },
  { value: "new", label: "New customers", hint: "Never bought a plan or À la carte" },
  { value: "renewal", label: "Renewing customers", hint: "Have bought a plan before" },
  { value: "selected", label: "Selected customers", hint: "Only the customers you pick" },
];

export const formatCouponDay = (key) =>
  key ? new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

export const todayKey = () => {
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};
