import { useState } from "react";
import axios from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { uploadAdminImage } from "../../../utils/imageUpload";

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
});

const api = (path) => `${process.env.REACT_APP_API_URL}${path}`;

export const PUBLISHED_MENUS_KEY = ["published-menus"];

export const usePublishedMenus = (from, to) =>
  useQuery({
    queryKey: [...PUBLISHED_MENUS_KEY, from, to],
    queryFn: async () => (await axios.get(api("meal/admin/menus"), { ...authHeaders(), params: { from, to } })).data.menus || [],
    staleTime: 30 * 1000,
  });

export const useMenuPhotos = (date) =>
  useQuery({
    queryKey: ["menu-photos", date],
    queryFn: async () => ((await axios.get(api("meal/fetch-menu-images"), { ...authHeaders(), params: { date } })).data.imageUrls || []).map((image) => image.src),
    enabled: Boolean(date),
    staleTime: 30 * 1000,
  });

export const fetchDayMenu = async (date) => {
  const response = await axios.get(api("meal/admin/menus"), { ...authHeaders(), params: { from: date, to: date } });
  return (response.data.menus || []).find((day) => day.date === date) || null;
};

export const useMenuActions = () => {
  const queryClient = useQueryClient();
  const refresh = (date) => {
    queryClient.invalidateQueries({ queryKey: PUBLISHED_MENUS_KEY });
    if (date) queryClient.invalidateQueries({ queryKey: ["menu-photos", date] });
  };

  const deleteMenu = async (date, mealType) => {
    await axios.delete(api("meal/admin/menu"), { ...authHeaders(), data: { date, mealType } });
    refresh(date);
  };

  const deletePhoto = async (date, url) => {
    await axios.delete(api("meal/delete-menu-images"), { ...authHeaders(), data: { date, url } });
    refresh(date);
  };

  return { deleteMenu, deletePhoto, refresh };
};

export const useAddMeal = () => {
  const [isPublishing, setIsPublishing] = useState(false);

  const publishMenu = async ({ date, lunch, dinner, referenceImages }) => {
    const userId = sessionStorage.getItem("userId");
    setIsPublishing(true);
    try {
      if (referenceImages.length > 0) {
        const imageUrls = await Promise.all(referenceImages.map((file) => uploadAdminImage(file, "menu")));
        await axios.put(api("meal/update-meal-images"), { date, imageUrls, userId }, authHeaders());
      }
      await axios.post(api("meal/admin/day-menu"), { date, lunch, dinner }, authHeaders());
    } finally {
      setIsPublishing(false);
    }
  };

  return { publishMenu, isPublishing };
};

export default useAddMeal;
