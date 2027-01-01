import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Gift, ShieldCheck } from "lucide-react";
import { Input } from "../../components";
import { AuthLayout } from "../../components/common/AuthLayout/AuthLayout";
import { ProfileDetailsFields } from "../../components/common/ProfileDetailsFields/ProfileDetailsFields";
import { PasswordMatchMessage } from "../../components/common/PasswordMatchMessage/PasswordMatchMessage";
import {
  AUTH_INPUT_CLASSES,
  AUTH_LABEL_CLASSES,
  AUTH_SELECT_CLASSES,
  AuthButton,
  AuthError,
  AuthField,
  AuthFooter,
  OtpBoxes,
  OtpResend,
  PhoneField,
  StepProgress,
  TakenNotice,
} from "../../components/common/AuthForm/AuthForm";
import { useSignup } from "./useSignup";
import { checkPincode } from "./usePincodeValidation";
import { MAPS_LINK_HELP } from "../../mapsLink";
import { checkReferralCode, formatINR } from "../../wallet";
import { LegalConsent } from "../../components/common/LegalLinks/LegalLinks";

const STEPS = ["Phone", "Details", "Delivery"];

const STEP_COPY = [
  { title: "Verify your phone", subtitle: "We'll send a 6-digit code to confirm it's you." },
  { title: "Your details", subtitle: "Tell us who you are and set a password." },
  { title: "Where should we deliver?", subtitle: "Your pincode and address for delivery." },
];

const Signup = () => {
  const navigate = useNavigate();
  const navigateToSignin = () => navigate("/");
  const [step, setStep] = useState(0);
  const {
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
  } = useSignup();

  const { data: referral } = useQuery({
    queryKey: ["referral-enabled"],
    queryFn: () => checkReferralCode(""),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const { valid: pincodeValid, message: pincodeMessage } = checkPincode(formData.pincode);
  const copy = STEP_COPY[step];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const goToStep = (next) => {
    setErrMsg("");
    setStep(next);
  };

  const showProblem = (problem) => {
    setStep(problem.step);
    setErrMsg(problem.message);
  };

  const goBack = () => {
    if (step > 0) {
      goToStep(step - 1);
      return;
    }
    navigateToSignin();
  };

  const handleContinue = async () => {
    const problem = findProblem(step);
    if (problem) {
      showProblem(problem);
      return;
    }
    if (step === 1 && !(await confirmEmailFree())) return;
    goToStep(step + 1);
  };

  const handleVerify = async () => {
    if (!otp) {
      setErrMsg("Please enter the OTP");
      return;
    }
    if (await verifyOtp()) goToStep(1);
  };

  const handleForm = (e) => {
    e.preventDefault();
    if (step === 0) {
      if (otpVerified) handleContinue();
      else if (otpSent) handleVerify();
      else sendOtp();
      return;
    }
    if (step === 1) {
      handleContinue();
      return;
    }
    const problem = findProblem(2);
    if (problem) {
      showProblem(problem);
      return;
    }
    handleSubmit(e);
  };

  return (
    <AuthLayout
      heading="Start Your Healthy Eating Journey"
      subheading="Create an account to browse plans, customize your meals and get fresh food delivered to your door."
      maxWidthClass="max-w-lg"
      mobileTitle="Create your account"
      mobileCompact
      onMobileBack={goBack}
      mobileSteps={STEPS}
      mobileStep={step}
    >
      <h2 className="hidden text-2xl font-bold text-center text-gray-900 lg:block">Create your account</h2>
      <p className="hidden mt-1 text-sm text-center text-gray-500 lg:block">
        Already have an account?{" "}
        <button type="button" onClick={navigateToSignin} className="font-semibold text-theme-color-1 hover:underline">
          Log in
        </button>
      </p>
      <div className="hidden mt-8 lg:block">
        <StepProgress steps={STEPS} step={step} />
      </div>

      <h3 className="text-[22px] font-bold leading-[27px] text-gray-900 lg:mt-8">{copy.title}</h3>
      <p className="mt-1 text-[14px] leading-[20px] text-gray-500">{copy.subtitle}</p>

      <form className="flex flex-col gap-4 mt-5" onSubmit={handleForm}>
        {step === 0 && (
          <>
            <AuthField label="Mobile number" htmlFor="mobile">
              <PhoneField
                id="mobile"
                value={formData.mobile}
                onChange={handleChange}
                disabled={otpSent || otpVerified}
                onChangeNumber={otpSent && !otpVerified ? resetOtp : undefined}
              />
              {mobileTaken && (
                <TakenNotice message="This mobile number is already registered." onLogin={navigateToSignin} />
              )}
            </AuthField>

            {otpSent && !otpVerified && (
              <AuthField label="Enter the code" htmlFor="otp">
                <OtpBoxes id="otp" value={otp} onChange={handleOtpChange} />
                <OtpResend onResend={sendOtp} />
              </AuthField>
            )}

            {otpVerified && (
              <div className="flex gap-2 items-center px-4 py-2.5 text-sm font-medium text-green-700 bg-green-50 rounded-lg border border-green-200">
                <ShieldCheck className="flex-shrink-0 w-4 h-4" />
                Phone number verified
              </div>
            )}

            <AuthError message={errMsg} />

            {otpVerified ? (
              <AuthButton type="submit">Continue</AuthButton>
            ) : otpSent ? (
              <AuthButton type="submit">{loaderState ? "Verifying..." : "Verify & continue"}</AuthButton>
            ) : (
              <AuthButton type="submit" disabled={mobileTaken || loaderState}>
                {loaderState ? "Sending..." : "Send OTP"}
              </AuthButton>
            )}

            {!otpVerified && (
              <p className="text-[13px] leading-[18px] text-gray-500">
                Next: your name, email and password, then your delivery address.
              </p>
            )}
          </>
        )}

        {step === 1 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <AuthField label="First name" htmlFor="firstName">
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={handleChange}
                  classes={AUTH_INPUT_CLASSES}
                />
              </AuthField>
              <AuthField label="Last name" htmlFor="lastName">
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={handleChange}
                  classes={AUTH_INPUT_CLASSES}
                />
              </AuthField>
            </div>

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
              {emailTaken && (
                <TakenNotice message="This email is already registered." onLogin={navigateToSignin} />
              )}
            </AuthField>

            <ProfileDetailsFields
              gender={formData.gender}
              genderOther={formData.genderOther}
              profession={formData.profession}
              professionOther={formData.professionOther}
              onChange={updateFormData}
              showLabels
              inputClasses={AUTH_INPUT_CLASSES}
              selectClasses={AUTH_SELECT_CLASSES}
              labelClasses={AUTH_LABEL_CLASSES}
            />

            <AuthField label="Password" htmlFor="newPassword">
              <Input
                id="newPassword"
                name="password"
                type="password"
                placeholder="Enter password"
                value={formData.password}
                onChange={handleChange}
                classes={`${AUTH_INPUT_CLASSES} pr-12`}
              />
            </AuthField>

            <AuthField label="Confirm password" htmlFor="confirmNewPassword">
              <Input
                id="confirmNewPassword"
                name="confirmPassword"
                type="password"
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleChange}
                classes={`${AUTH_INPUT_CLASSES} pr-12`}
              />
              <PasswordMatchMessage password={formData.password} confirmPassword={formData.confirmPassword} />
            </AuthField>

            <AuthError message={errMsg} />

            <AuthButton type="submit" disabled={emailTaken || loaderState}>
              {loaderState ? "Checking..." : "Continue"}
            </AuthButton>
          </>
        )}

        {step === 2 && (
          <>
            <AuthField label="Area pincode" htmlFor="pincode">
              <Input
                id="pincode"
                name="pincode"
                type="text"
                placeholder="Enter area pincode"
                value={formData.pincode}
                onChange={(e) => updateFormData({ pincode: e.target.value.replace(/\D/g, "") })}
                classes={AUTH_INPUT_CLASSES}
              />
              {pincodeMessage && (
                <p className="flex gap-2 items-center mt-2 text-sm text-red-500">
                  <AlertTriangle className="flex-shrink-0 w-4 h-4" />
                  {pincodeMessage}
                </p>
              )}
            </AuthField>

            <AuthField label="Address" htmlFor="address">
              <Input
                id="address"
                name="postalAddress"
                type="text"
                placeholder="House no., street, area"
                value={formData.postalAddress}
                onChange={handleChange}
                classes={AUTH_INPUT_CLASSES}
              />
            </AuthField>

            <AuthField label="Google Maps link (optional)" htmlFor="mapsUrl">
              <Input
                id="mapsUrl"
                name="mapsUrl"
                type="text"
                placeholder="Paste a Google Maps link"
                value={formData.mapsUrl}
                onChange={handleChange}
                classes={AUTH_INPUT_CLASSES}
              />
              <p className="mt-1.5 text-xs text-gray-500">{MAPS_LINK_HELP}</p>
            </AuthField>

            {referral?.enabled && (
              <AuthField label="Referral code (optional)" htmlFor="referralCode">
                <Input
                  id="referralCode"
                  name="referralCode"
                  type="text"
                  placeholder="Friend's code, e.g. AARAVK7M"
                  value={formData.referralCode}
                  onChange={(e) => updateFormData({ referralCode: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20) })}
                  classes={`${AUTH_INPUT_CLASSES} uppercase tracking-wider`}
                />
                <p className="flex gap-1.5 items-center mt-1.5 text-xs text-gray-500">
                  <Gift className="flex-shrink-0 w-3.5 h-3.5 text-theme-color-1" />
                  Got a code from a friend? You'll get {formatINR(referral.refereeReward)} wallet credit after your first plan.
                </p>
              </AuthField>
            )}

            <AuthError message={errMsg} />

            <AuthButton type="submit" disabled={!pincodeValid || loaderState}>
              {loaderState ? "Creating account..." : "Create account"}
            </AuthButton>
            <LegalConsent />
          </>
        )}
      </form>

      {step === 0 && <AuthFooter label="Already have an account?" action="Log in" onClick={navigateToSignin} />}
    </AuthLayout>
  );
};

export default Signup;
