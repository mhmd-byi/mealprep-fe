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

  // Publishing does two real, existing things: attaches the reference photo(s)
  // customers actually see (meal/update-meal-images), and replaces that day's
  // structured item list used for the admin's own records (meal/add-meal).
  const publishMenu = async ({ date, mealType, items, referenceImages }) => {
    const userId = sessionStorage.getItem("userId");
    setIsPublishing(true);
    try {
      if (referenceImages.length > 0) {
        const imageUrls = await Promise.all(referenceImages.map((file) => uploadAdminImage(file, "menu")));
        await axios.put(
          `${process.env.REACT_APP_API_URL}meal/update-meal-images`,
          { date, imageUrls, userId },
          authHeaders()
        );
      }

      await axios.post(
        `${process.env.REACT_APP_API_URL}meal/add-meal`,
        { userId, date, mealType, items },
        authHeaders()
      );
    } finally {
      setIsPublishing(false);
    }
  };

  return { publishMenu, isPublishing };
};

export default useAddMeal;
