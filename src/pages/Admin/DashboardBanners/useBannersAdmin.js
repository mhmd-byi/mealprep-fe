import axios from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BANNERS_KEY } from "../../../dashboardBanners";
import { deleteUnsavedImage, uploadAdminImage } from "../../../utils/imageUpload";

const base = () => process.env.REACT_APP_API_URL;
const auth = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

export const errorText = (error, fallback) => error?.response?.data?.message || (error?.uploadFailed ? error.message : fallback);

export const useAdminBanners = () =>
  useQuery({
    queryKey: [...BANNERS_KEY, "admin"],
    queryFn: async () => (await axios.get(`${base()}admin/dashboard-banners`, auth())).data,
  });

export const useBannerActions = () => {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: BANNERS_KEY });

  const saveBanner = async (id, { imageFile, ...fields }) => {
    const imageUrl = imageFile ? await uploadAdminImage(imageFile, "banner") : undefined;
    const payload = imageUrl ? { ...fields, imageUrl } : fields;
    try {
      const response = id
        ? await axios.put(`${base()}admin/dashboard-banners/${id}`, payload, auth())
        : await axios.post(`${base()}admin/dashboard-banners`, payload, auth());
      await refresh();
      return response.data;
    } catch (error) {
      if (imageUrl) deleteUnsavedImage(imageUrl);
      throw error;
    }
  };

  const setupStandardBanners = async (standardBanners) => {
    for (const [index, banner] of standardBanners.entries()) {
      const blob = await (await fetch(banner.imageUrl)).blob();
      const imageFile = new File([blob], `standard-banner-${index + 1}.jpg`, { type: blob.type || "image/jpeg" });
      await saveBanner(null, { imageFile, buttonText: banner.buttonText, buttonLink: banner.buttonLink, isActive: true });
    }
  };

  return {
    saveBanner,
    setupStandardBanners,
    setBannerActive: async (id, isActive) => {
      await axios.put(`${base()}admin/dashboard-banners/${id}`, { isActive }, auth());
      await refresh();
    },
    deleteBanner: async (id) => {
      await axios.delete(`${base()}admin/dashboard-banners/${id}`, auth());
      await refresh();
    },
    reorderBanners: async (ids) => {
      await axios.put(`${base()}admin/dashboard-banners/order`, { ids }, auth());
      await refresh();
    },
  };
};
