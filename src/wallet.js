import axios from "axios";
import { useQuery } from "@tanstack/react-query";

export const WALLET_KEY = ["wallet"];

const api = (path) => `${process.env.REACT_APP_API_URL}${path}`;

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
});

export const fetchWallet = async () => (await axios.get(api("wallet"), authHeaders())).data;

export const applyReferralCode = async (code) => (await axios.post(api("wallet/apply-referral"), { code }, authHeaders())).data;

export const checkReferralCode = async (code) => (await axios.get(api("referral/check"), { params: { code } })).data;

export const useWallet = (enabled = true) =>
  useQuery({
    queryKey: [...WALLET_KEY, sessionStorage.getItem("userId")],
    queryFn: fetchWallet,
    enabled: enabled && Boolean(sessionStorage.getItem("token")),
    staleTime: 0,
  });

export const formatINR = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
