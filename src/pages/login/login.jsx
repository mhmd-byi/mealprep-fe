import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLogin } from "./useLogin";
import { Input } from "../../components";
import { AuthLayout } from "../../components/common/AuthLayout/AuthLayout";
import {
  AUTH_INPUT_CLASSES,
  AuthButton,
  AuthError,
  AuthField,
  AuthFooter,
  AuthTextLink,
  OtpBoxes,
  OtpHint,
  OtpResend,
  PhoneField,
  SegmentedTabs,
} from "../../components/common/AuthForm/AuthForm";

const TABS = ["Mobile OTP", "Email & password"];

const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

const Login = () => {
  const navigate = useNavigate();
  const navigateToSignup = () => navigate("/signup");
  const navigateToForgotPassword = () => navigate("/forgot-password");
  const [tabValue, setTabValue] = useState(() => (isDesktop() ? 1 : 0));

  const {
    handleChange,
    handleSubmit,
    formData,
    loaderState,
    errMsg,
    handleOtpLogin,
    otpSent,
    otp,
    handleOtpChange,
    resetOtp,
    sendOtp,
  } = useLogin();

  const handleOtpForm = (e) => {
    if (otpSent) {
      handleOtpLogin(e);
      return;
    }
    e.preventDefault();
    sendOtp();
  };

  return (
    <AuthLayout
      heading="Healthy Meals Made Easy"
      subheading="Log in to manage your subscription, track meals and stay on top of your healthy-eating journey."
      mobileTitle="Welcome back"
      mobileSubtitle="Your next meal is a tap away."
    >
      <h2 className="hidden text-2xl font-bold text-center text-gray-900 lg:block">Welcome back</h2>
      <p className="hidden mt-1 text-sm text-center text-gray-500 lg:block">Log in to your Mealprep account to continue.</p>

      <div className="lg:mt-8">
        <SegmentedTabs tabs={TABS} value={tabValue} onChange={setTabValue} />
      </div>

      {tabValue === 0 && (
        <form className="flex flex-col gap-4 mt-5" onSubmit={handleOtpForm}>
          <AuthField label="Mobile number" htmlFor="mobile">
            <PhoneField
              id="mobile"
              value={formData.mobile}
              onChange={handleChange}
              disabled={otpSent}
              withIcon
              onChangeNumber={otpSent ? resetOtp : undefined}
            />
          </AuthField>

          {otpSent && (
            <AuthField label="Enter the code" htmlFor="otp">
              <OtpBoxes id="otp" value={otp} onChange={handleOtpChange} />
              <OtpResend onResend={sendOtp} />
            </AuthField>
          )}

          <AuthError message={errMsg} />

          {otpSent ? (
            <AuthButton id="login" type="submit">
              {loaderState ? "Logging in..." : "Verify & log in"}
            </AuthButton>
          ) : (
            <>
              <AuthButton type="submit">{loaderState ? "Sending..." : "Send OTP"}</AuthButton>
              <OtpHint />
            </>
          )}
        </form>
      )}

      {tabValue === 1 && (
        <form className="flex flex-col gap-4 mt-5" onSubmit={handleSubmit}>
          <AuthField label="Email address" htmlFor="email">
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="name@email.com"
              value={formData.email}
              onChange={handleChange}
              classes={AUTH_INPUT_CLASSES}
            />
          </AuthField>

          <AuthField
            label="Password"
            htmlFor="password"
            action={<AuthTextLink onClick={navigateToForgotPassword}>Forgot password?</AuthTextLink>}
          >
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              classes={`${AUTH_INPUT_CLASSES} pr-12`}
            />
          </AuthField>

          <AuthError message={errMsg} />

          <AuthButton id="login" type="submit">
            {loaderState ? "Logging in..." : "Log in"}
          </AuthButton>
        </form>
      )}

      <AuthFooter label="New to Mealprep?" action="Create an account" onClick={navigateToSignup} boxed />
    </AuthLayout>
  );
};

export default Login;
