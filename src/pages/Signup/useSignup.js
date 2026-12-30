import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendEmail, isValidEmail, isValidMobile, sanitizeMobileInput } from "../../utils";
import { normalizeMapsLink } from "../../mapsLink";
import { OTHER_PROFESSION } from "../../profileFields";

const EMAIL_TAKEN_MESSAGE = "This email is already registered. Please log in or use a different email.";

const lookupAvailability = async (payload) => {
  try {
    const { data } = await axios.post(`${process.env.REACT_APP_API_URL}user/availability`, payload);
    return data;
  } catch {
    return null;
  }
};

export const useSignup = () => {
  const navigate = useNavigate();
  const [loaderState, setLoaderState] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otp, setOtp] = useState("");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    postalAddress: "",
    mapsUrl: "",
    pincode: "",
    gender: "",
    genderOther: "",
    profession: "",
    professionOther: "",
    referralCode: (new URLSearchParams(window.location.search).get("ref") || "").toUpperCase().slice(0, 20),
  });
  const getCurrentDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };
  const currentDate = getCurrentDate();

  const [takenValues, setTakenValues] = useState({ email: "", mobile: "" });
  const emailValue = formData.email.trim();
  const emailTaken = emailValue !== "" && takenValues.email === emailValue;
  const mobileTaken = formData.mobile !== "" && takenValues.mobile === formData.mobile;

  useEffect(() => {
    if (!isValidEmail(emailValue)) return undefined;
    const timer = setTimeout(async () => {
      const result = await lookupAvailability({ email: emailValue });
      if (result?.emailTaken) setTakenValues((prev) => ({ ...prev, email: emailValue }));
    }, 500);
    return () => clearTimeout(timer);
  }, [emailValue]);

  useEffect(() => {
    if (!isValidMobile(formData.mobile)) return;
    const mobile = formData.mobile;
    lookupAvailability({ mobile }).then((result) => {
      if (result?.mobileTaken) setTakenValues((prev) => ({ ...prev, mobile }));
    });
  }, [formData.mobile]);

  const confirmEmailFree = async () => {
    if (emailTaken) return false;
    setLoaderState(true);
    const result = await lookupAvailability({ email: emailValue });
    setLoaderState(false);
    if (!result?.emailTaken) return true;
    setTakenValues((prev) => ({ ...prev, email: emailValue }));
    return false;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "mobile") {
      setFormData((prev) => ({ ...prev, mobile: sanitizeMobileInput(value) }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const updateFormData = (patch) => setFormData((prev) => ({ ...prev, ...patch }));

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
      const availability = await lookupAvailability({ mobile: formData.mobile });
      if (availability?.mobileTaken) {
        setTakenValues((prev) => ({ ...prev, mobile: formData.mobile }));
        setErrMsg("");
        return;
      }
      await axios({
        method: "POST",
        url: `${process.env.REACT_APP_API_URL}activity/send-otp`,
        data: {
          mobileNumber: formData.mobile,
          name: formData.firstName,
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

  const verifyOtp = async () => {
    if (!otp) {
      setErrMsg("Please enter the OTP");
      return;
    }
    setLoaderState(true);
    try {
      await axios({
        method: "POST",
        url: `${process.env.REACT_APP_API_URL}activity/verify-otp`,
        data: {
          mobile: formData.mobile,
          otp: otp,
        },
      });
      setOtpVerified(true);
      setErrMsg("");
      return true;
    } catch (err) {
      setErrMsg(err.response?.data?.message || "Invalid OTP");
      return false;
    } finally {
      setLoaderState(false);
    }
  };

  const findProblem = (upTo) => {
    if (!otpVerified) return { step: 0, message: "Please verify your mobile number with OTP first" };
    if (upTo < 1) return null;
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      return { step: 1, message: "Please enter your first and last name" };
    }
    if (!isValidEmail(formData.email)) return { step: 1, message: "Please enter a valid email address" };
    if (emailTaken) return { step: 1, message: EMAIL_TAKEN_MESSAGE };
    if (!formData.password) return { step: 1, message: "Please enter a password" };
    if (formData.password !== formData.confirmPassword) return { step: 1, message: "Passwords do not match" };
    if (formData.gender === "other" && !formData.genderOther.trim()) {
      return { step: 1, message: "Please type your gender" };
    }
    if (formData.profession === OTHER_PROFESSION && !formData.professionOther.trim()) {
      return { step: 1, message: "Please type your profession" };
    }
    if (upTo < 2) return null;
    if (!formData.postalAddress.trim()) return { step: 2, message: "Please enter your address" };
    return null;
  };

  const activityEntry = async (userId) => {
    try {
      const res = await axios({
        method: "POST",
        url: `${process.env.REACT_APP_API_URL}activity/add-activity`,
        data: {
          userId: userId,
          date: currentDate,
          description: "Account created",
          category: "account",
        },
      });
    } catch (e) {
      console.error("Error adding activity:", e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otpVerified) {
      setErrMsg("Please verify your mobile number with OTP first");
      return;
    }
    if (!isValidEmail(formData.email)) {
      setErrMsg("Please enter a valid email address");
      return;
    }
    const maps = normalizeMapsLink(formData.mapsUrl);
    if (maps.error) {
      setErrMsg(maps.error);
      return;
    }
    setLoaderState(true);
    axios({
      method: "POST",
      url: `${process.env.REACT_APP_API_URL}user`,
      data: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        mobile: formData.mobile,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        postalAddress: formData.postalAddress + " " + formData.pincode,
        mapsUrl: maps.value,
        gender: formData.gender,
        genderOther: formData.genderOther,
        profession: formData.profession,
        professionOther: formData.professionOther,
        ...(formData.referralCode.trim() ? { referralCode: formData.referralCode.trim().toUpperCase() } : {}),
      },
    })
      .then((res) => {
        sessionStorage.setItem("token", res.data.tokens.access.token);
        sessionStorage.setItem("userId", res.data.user._id);
        sessionStorage.setItem("userName", `${formData.firstName} ${formData.lastName}`.trim());
        activityEntry(res.data.user._id);
        sendEmail(formData.email, `${formData.firstName} ${formData.lastName}`, "Welcome to Mealprep – Your Fit Meal Journey Begins!", `Dear ${formData.firstName},\n
          Thank you for signing up with Mealprep! 🎉 Your journey towards healthy and convenient eating starts here.\n
          To begin, visit the Plans section and choose a meal plan that suits your lifestyle. Subscribe now and let us take care of your daily nutrition!\n
          👉 Browse Meal Plans\n
          Stay healthy, stay fit!\n\n
          Team Mealprep\n
          `);
        setLoaderState(false);
        navigate("/dashboard/");
      })
      .catch((err) => {
        setLoaderState(false);
        const message =
          err.response && err.response.data.message
            ? err.response.data.message
            : "An unexpected error occurred";
        setErrMsg(message);
      });
  };

  return {
    formData,
    handleChange,
    updateFormData,
    handleSubmit,
    errMsg,
    setErrMsg,
    loaderState,
    otpSent,
    otpVerified,
    otp,
    handleOtpChange,
    resetOtp,
    sendOtp,
    verifyOtp,
    findProblem,
    emailTaken,
    mobileTaken,
    confirmEmailFree,
  };
};
