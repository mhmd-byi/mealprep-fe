import axios from "axios";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const MEAL_TAG_OPTIONS_KEY = ["meal-tag-options"];

export const MEAL_TAG_GROUPS = [
  { group: "cuisine", field: "cuisines", title: "Cuisine" },
  { group: "cookingStyle", field: "cookingStyles", title: "Cooking Style" },
  { group: "dishType", field: "dishTypes", title: "Dish Type" },
];

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
});

export const useMealTagOptions = () => {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: MEAL_TAG_OPTIONS_KEY,
    queryFn: async () => {
      const response = await axios.get(`${process.env.REACT_APP_API_URL}meal-tag-options`, authHeaders());
      return response.data;
    },
    staleTime: 60 * 1000,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: MEAL_TAG_OPTIONS_KEY });

  const addOption = async (group, label) => {
    const response = await axios.post(`${process.env.REACT_APP_API_URL}meal-tag-options`, { group, label }, authHeaders());
    await refresh();
    return response.data;
  };

  const editOption = async (optionId, label) => {
    await axios.put(`${process.env.REACT_APP_API_URL}meal-tag-options/${optionId}`, { label }, authHeaders());
    await refresh();
  };

  const removeOption = async (optionId) => {
    await axios.delete(`${process.env.REACT_APP_API_URL}meal-tag-options/${optionId}`, authHeaders());
    await refresh();
  };

  return {
    optionsFor: (group) => data?.[group] || [],
    isLoading,
    addOption,
    editOption,
    removeOption,
  };
};
