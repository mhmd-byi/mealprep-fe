import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import slide1 from "./assets/images/dashboard/slide1.jpg";
import slide2 from "./assets/images/dashboard/slide2.jpg";
import slide3 from "./assets/images/dashboard/slide3.jpg";

export const BANNERS_KEY = ["dashboard-banners"];

export const BANNER_WIDTH = 1600;
export const BANNER_HEIGHT = 500;

export const BANNER_LINKS = [
  { value: "", label: "No button" },
  { value: "plans", label: "Subscription Plans" },
  { value: "food-menu", label: "Food Menu" },
  { value: "a-la-carte", label: "À la carte" },
  { value: "macro-calculator", label: "Macro Calculator" },
  { value: "wallet", label: "Wallet & Referrals" },
  { value: "meal-tracking", label: "Meal Tracking" },
  { value: "my-billing", label: "My Billing" },
  { value: "help", label: "FAQs" },
];

export const DEFAULT_BANNERS = [slide1, slide2, slide3].map((imageUrl, index) => ({
  _id: `standard-${index + 1}`,
  imageUrl,
  buttonText: "Purchase Plan Now",
  buttonLink: "plans",
}));

export const bannerPath = (link) => `/dashboard/${link}`;

export const linkLabel = (value) => BANNER_LINKS.find((link) => link.value === value)?.label || "No button";

export const useDashboardBanners = () =>
  useQuery({
    queryKey: BANNERS_KEY,
    queryFn: async () => (await axios.get(`${process.env.REACT_APP_API_URL}dashboard-banners`)).data,
    staleTime: 5 * 60 * 1000,
  });
