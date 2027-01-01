import axios from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const INVENTORY_KEY = ["inventory"];

const base = () => `${process.env.REACT_APP_API_URL}admin/inventory/`;
const auth = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

export const inventoryApi = {
  get: async (path, params) => (await axios.get(`${base()}${path}`, { ...auth(), params })).data,
  post: async (path, body) => (await axios.post(`${base()}${path}`, body, auth())).data,
  put: async (path, body) => (await axios.put(`${base()}${path}`, body, auth())).data,
  remove: async (path) => (await axios.delete(`${base()}${path}`, auth())).data,
};

export const errorText = (error, fallback) => error?.response?.data?.message || fallback;

export const useInventoryQuery = (path, params, options = {}) =>
  useQuery({
    queryKey: [...INVENTORY_KEY, path, params || {}],
    queryFn: () => inventoryApi.get(path, params),
    ...options,
  });

export const useInventoryRefresh = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: INVENTORY_KEY });
};

export const todayKey = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const monthStartKey = () => `${todayKey().slice(0, 8)}01`;

export const formatQty = (value, unit) => {
  const number = Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 3 });
  return unit ? `${number} ${unit}` : number;
};

export const formatSignedQty = (value, unit) => `${Number(value) > 0 ? "+" : Number(value) < 0 ? "−" : ""}${formatQty(Math.abs(Number(value) || 0), unit)}`;

export const formatINR = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export const formatDate = (key) =>
  key ? new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";

export const KIND_LABELS = {
  opening: "Opening balance",
  purchase: "Purchase",
  usage: "Used in meals",
  wastage: "Wastage",
  adjustment: "Stock count correction",
};

export const PAYMENT_METHODS = ["Cash", "UPI", "Card", "Bank Transfer"];

export const inputClass =
  "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1 disabled:bg-gray-50 disabled:text-gray-400";

export const primaryButton =
  "inline-flex gap-2 items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black disabled:opacity-50 whitespace-nowrap";

export const outlineButton =
  "inline-flex gap-1.5 items-center px-3 py-2 text-sm font-semibold bg-white rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white disabled:opacity-50 whitespace-nowrap";

export const cardClass = "p-4 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-5";

const isBlank = (value) => value === null || value === undefined || value === "";

const compareValues = (a, b) => {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "en", { numeric: true, sensitivity: "base" });
};

export const sortRows = (rows, getter, dir = "asc") =>
  [...rows].sort((x, y) => {
    const a = getter(x);
    const b = getter(y);
    if (isBlank(a) || isBlank(b)) return isBlank(a) === isBlank(b) ? 0 : isBlank(a) ? 1 : -1;
    const result = compareValues(a, b);
    return dir === "asc" ? result : -result;
  });

export const matchesSearch = (term, values) => {
  const needle = term.trim().toLowerCase();
  return !needle || values.some((value) => String(value || "").toLowerCase().includes(needle));
};

export const itemsByCategory = (items) => {
  const groups = new Map();
  items.forEach((item) => {
    const key = item.categoryName || "Other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  });
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
};
