export const WHATSAPP_URL = "https://wa.me/+919826157131";

export const NAV_TONES = {
  "/dashboard/food-menu": "bg-green-50 text-theme-color-1",
  "/dashboard/a-la-carte": "bg-pink-50 text-pink-600",
  "/dashboard/meal-tracking": "bg-blue-50 text-blue-600",
  "/dashboard/cancel-request": "bg-red-50 text-red-600",
  "/dashboard/customize-your-meal": "bg-amber-50 text-amber-600",
  "/dashboard/meal-schedule": "bg-sky-50 text-sky-600",
  "/dashboard/my-taste-preferences": "bg-orange-50 text-orange-600",
  "/dashboard/my-billing": "bg-purple-50 text-purple-600",
  "/dashboard/plans": "bg-teal-50 text-teal-600",
  "/dashboard/macro-calculator": "bg-emerald-50 text-emerald-600",
  "/dashboard/wallet": "bg-green-50 text-theme-color-1",
  [WHATSAPP_URL]: "bg-green-50 text-green-600",
  "/dashboard/help": "bg-indigo-50 text-indigo-600",
  "/dashboard/admin-guide": "bg-indigo-50 text-indigo-600",
};

export const DEFAULT_NAV_TONE = "bg-green-50 text-green-900";

export const navTone = (path) => NAV_TONES[path] || DEFAULT_NAV_TONE;
