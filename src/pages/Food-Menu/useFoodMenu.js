import axios from "axios";
import { useQuery } from "@tanstack/react-query";

const base = () => process.env.REACT_APP_API_URL;
const auth = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

const pad = (value) => String(value).padStart(2, "0");

export const toDateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseDateKey = (key) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export const addDaysToKey = (key, days) => {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
};

export const isNonVeg = (item) => (item.type || "").toLowerCase().includes("non");

const itemsOf = (docs) => (Array.isArray(docs) && docs[0]?.items) || [];

const fetchMeals = async (date, mealType) =>
  (await axios.get(`${base()}meal/get-meal`, { ...auth(), params: { date, mealType } })).data;

export const useMenuImages = (date) =>
  useQuery({
    queryKey: ["menu-images", date],
    queryFn: async () =>
      (await axios.get(`${base()}meal/fetch-menu-images`, { ...auth(), params: { date } })).data.imageUrls || [],
    retry: 1,
  });

export const useDayMenu = (date) =>
  useQuery({
    queryKey: ["day-menu", date],
    queryFn: async () => {
      const [lunch, dinner] = await Promise.all([fetchMeals(date, "lunch"), fetchMeals(date, "dinner")]);
      return { lunch: itemsOf(lunch), dinner: itemsOf(dinner) };
    },
    retry: 1,
  });
