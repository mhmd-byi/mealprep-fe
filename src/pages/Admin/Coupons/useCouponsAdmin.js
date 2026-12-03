import axios from "axios";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { COUPONS_KEY } from "../../../coupons";

const base = () => process.env.REACT_APP_API_URL;
const auth = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

export const errorText = (error, fallback) => error?.response?.data?.message || fallback;

export const useAdminCoupons = (status, search) =>
  useQuery({
    queryKey: [COUPONS_KEY, "admin", "list", status, search],
    queryFn: async () => (await axios.get(`${base()}admin/coupons`, { ...auth(), params: { status, search } })).data,
    placeholderData: keepPreviousData,
  });

export const useAdminCoupon = (couponId) =>
  useQuery({
    queryKey: [COUPONS_KEY, "admin", "detail", couponId],
    queryFn: async () => (await axios.get(`${base()}admin/coupons/${couponId}`, auth())).data,
    enabled: Boolean(couponId),
  });

export const useCustomerSearch = (query) =>
  useQuery({
    queryKey: [COUPONS_KEY, "admin", "customers", query],
    queryFn: async () => (await axios.get(`${base()}admin/coupons/customers`, { ...auth(), params: { q: query } })).data,
    enabled: query.trim().length >= 2,
    staleTime: 30 * 1000,
    placeholderData: keepPreviousData,
  });

export const useAdminPlanNames = () =>
  useQuery({
    queryKey: ["plans", "admin"],
    queryFn: async () => (await axios.get(`${base()}admin/plans`, auth())).data,
    select: (data) => (data?.plans || []).map((plan) => ({ name: plan.name, isActive: plan.isActive })),
  });

export const useCouponActions = () => {
  const queryClient = useQueryClient();
  const run = async (request) => {
    const response = await request();
    await queryClient.invalidateQueries({ queryKey: [COUPONS_KEY] });
    return response.data;
  };

  return {
    saveCoupon: (id, payload) =>
      run(() => (id ? axios.put(`${base()}admin/coupons/${id}`, payload, auth()) : axios.post(`${base()}admin/coupons`, payload, auth()))),
    setCouponActive: (id, isActive) => run(() => axios.patch(`${base()}admin/coupons/${id}/active`, { isActive }, auth())),
    deleteCoupon: (id) => run(() => axios.delete(`${base()}admin/coupons/${id}`, auth())),
  };
};
