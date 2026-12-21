import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { isValidEmail, isValidMobile, sanitizeMobileInput } from "../../utils";

export const useLogin = () => {
  const navigate = useNavigate();
  const [loaderState, setLoaderState] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    mobile: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "mobile") {
      setFormData((prev) => ({ ...prev, mobile: sanitizeMobileInput(value) }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOtpChange = (value) => {
    setOtp(value);
  };

  const resetOtp = () => {
    setOtpSent(false);
    setOtp("");
    setErrMsg("");
  };

  const sendOtp = async () => {
    if (!isValidMobile(formData.mobile)) {
      setErrMsg("Please enter a valid 10-digit mobile number");
      return;
    }
    setLoaderState(true);
    try {
      await axios({
        method: "POST",
        url: `${process.env.REACT_APP_API_URL}activity/send-otp`,
        data: {
          mobileNumber: formData.mobile,
        },
      });
      setOtpSent(true);
      setErrMsg("");
    } catch (err) {
      setErrMsg(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoaderState(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidEmail(formData.email)) {
      setErrMsg("Please enter a valid email address");
      return;
    }
    setLoaderState(true);
    axios({
      method: "POST",
      url: `${process.env.REACT_APP_API_URL}user/login`,
      data: {
        email: formData.email.toLowerCase(),
        password: formData.password,
      },
    })
      .then((res) => {
        setLoaderState(false);
        sessionStorage.setItem("token", res.data.tokens.access.token);
        sessionStorage.setItem(
          "tokenExpireDate",
          res.data.tokens.access.expires
        );
        sessionStorage.setItem("userId", res.data.userId);
        sessionStorage.setItem("email", formData.email.toLowerCase());
        sessionStorage.setItem("userName", `${res.data.firstName || ""} ${res.data.lastName || ""}`.trim());
        navigate("/dashboard");
      })
      .catch((err) => {
        setLoaderState(false);
        setErrMsg("Invalid email or password");
      });
  };

  const handleOtpLogin = async (e) => {
    e.preventDefault();
    if (!otp) {
      setErrMsg("Please enter the OTP");
      return;
    }
    setLoaderState(true);
    let verified = false;
    try {
      await axios({
        method: "POST",
        url: `${process.env.REACT_APP_API_URL}activity/verify-otp`,
        data: {
          mobile: formData.mobile,
          otp: otp,
        },
      });
      verified = true;
      const res = await axios({
        method: "POST",
        url: `${process.env.REACT_APP_API_URL}user/login-with-otp`,
        data: {
          mobile: formData.mobile,
          otp: otp,
        },
      });
      sessionStorage.setItem("token", res.data.tokens.access.token);
      sessionStorage.setItem(
        "tokenExpireDate",
        res.data.tokens.access.expires
      );
      sessionStorage.setItem("userId", res.data.userId);
      sessionStorage.setItem("mobile", formData.mobile);
      sessionStorage.setItem("email", res.data.email);
      sessionStorage.setItem("userName", `${res.data.firstName || ""} ${res.data.lastName || ""}`.trim());
      setLoaderState(false);
      navigate("/dashboard");
    } catch (err) {
      setLoaderState(false);
      setErrMsg(
        err.response?.data?.message ||
          (verified ? "Failed to login with OTP" : "Invalid OTP")
      );
    }
  };

  return {
    handleSubmit,
    handleChange,
    formData,
    loaderState,
    errMsg,
    // OTP login handlers
    handleOtpLogin,
    otpSent,
    otp,
    handleOtpChange,
    resetOtp,
    sendOtp,
  };
};
