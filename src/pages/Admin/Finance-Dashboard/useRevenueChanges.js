import { useState, useEffect } from "react";
import axios from "axios";

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
});

export const useRevenueChanges = () => {
  const [months, setMonths] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRevenueChanges = async () => {
      try {
        const response = await axios.get(`${process.env.REACT_APP_API_URL}finance/revenue-changes`, authHeaders());
        setMonths(response.data.months || []);
      } catch (err) {
        console.error("Error fetching revenue changes:", err);
        setError(err.response?.data?.message || err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRevenueChanges();
  }, []);

  return { months, isLoading, error };
};

export default useRevenueChanges;
