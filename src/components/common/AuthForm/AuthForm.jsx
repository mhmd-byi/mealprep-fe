import { useEffect, useState } from "react";
import { ArrowRight, Phone, ShieldCheck } from "lucide-react";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export const AUTH_INPUT_CLASSES =
  "block w-full h-[54px] rounded-[14px] border-0 bg-white px-4 text-[16px] text-gray-900 ring-[1.5px] ring-inset ring-[#cfd9d3] placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-theme-color-1 focus:shadow-[0_0_0_4px_rgba(60,155,98,0.15)] disabled:bg-[#f4f7f5]";

export const AUTH_SELECT_CLASSES = `${AUTH_INPUT_CLASSES} pl-4 pr-10`;

export const AUTH_LABEL_CLASSES = "block mb-2 text-[13px] font-semibold text-gray-700";

export const AuthTextLink = ({ onClick, small = false, children }) => (
  <button
    type="button"
    onClick={onClick}
    className={`font-semibold text-[#2c7a4b] hover:underline ${small ? "text-[13px]" : "text-[14px]"}`}
  >
    {children}
  </button>
);

export const AuthField = ({ label, htmlFor, action, children }) => (
  <div>
    <div className="flex justify-between items-center mb-2">
      <label htmlFor={htmlFor} className="text-[13px] font-semibold text-gray-700">
        {label}
      </label>
      {action}
    </div>
    {children}
  </div>
);

export const PhoneField = ({ id = "mobile", value, onChange, disabled = false, withIcon = false, onChangeNumber }) => (
  <div
    className={`flex gap-3 items-center h-[54px] px-4 rounded-[14px] ring-[1.5px] ring-inset ring-[#cfd9d3] focus-within:ring-2 focus-within:ring-theme-color-1 focus-within:shadow-[0_0_0_4px_rgba(60,155,98,0.15)] ${
      disabled ? "bg-[#f4f7f5]" : "bg-white"
    }`}
  >
    {withIcon && <Phone className="flex-shrink-0 w-5 h-5 text-gray-500" aria-hidden="true" />}
    <span className="text-[16px] font-semibold text-gray-900">+91</span>
    <span className="w-px h-6 bg-[#d9e1dc]" aria-hidden="true" />
    <input
      id={id}
      name="mobile"
      type="tel"
      inputMode="numeric"
      autoComplete="tel-national"
      placeholder="98765 43210"
      maxLength={10}
      value={value}
      onChange={onChange}
      disabled={disabled}
      className="flex-1 p-0 min-w-0 text-[16px] text-gray-900 bg-transparent border-0 placeholder:text-gray-400 focus:ring-0 focus:outline-none"
    />
    {onChangeNumber && (
      <AuthTextLink small onClick={onChangeNumber}>
        Change
      </AuthTextLink>
    )}
  </div>
);

export const OtpBoxes = ({ id = "otp", value, onChange }) => {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, OTP_LENGTH - 1);

  return (
    <div className="flex relative gap-2">
      {Array.from({ length: OTP_LENGTH }, (_, index) => (
        <div
          key={index}
          className={`flex flex-1 justify-center items-center h-14 text-[22px] font-semibold text-gray-900 bg-white rounded-xl ${
            focused && index === activeIndex
              ? "ring-2 ring-theme-color-1 shadow-[0_0_0_4px_rgba(60,155,98,0.15)]"
              : "ring-[1.5px] ring-[#cfd9d3]"
          }`}
        >
          {value[index] || ""}
        </div>
      ))}
      <input
        id={id}
        aria-label="Verification code"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={OTP_LENGTH}
        className="absolute inset-0 p-0 w-full h-full text-transparent bg-transparent border-0 caret-transparent selection:bg-transparent focus:ring-0 focus:outline-none"
      />
    </div>
  );
};

export const OtpResend = ({ onResend }) => {
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const timer = setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  const resend = () => {
    setSecondsLeft(RESEND_SECONDS);
    onResend();
  };

  return (
    <div className="flex justify-between items-center mt-2.5 text-[13px] text-gray-500">
      <span>Didn't get it?</span>
      {secondsLeft > 0 ? (
        <span>Resend in 0:{String(secondsLeft).padStart(2, "0")}</span>
      ) : (
        <AuthTextLink small onClick={resend}>
          Resend code
        </AuthTextLink>
      )}
    </div>
  );
};

export const AuthButton = ({ id, type = "button", onClick, disabled = false, children }) => (
  <button
    id={id}
    type={type}
    onClick={onClick}
    disabled={disabled}
    className="flex justify-center items-center w-full h-[54px] rounded-[14px] bg-theme-color-1 text-[16px] font-semibold text-white shadow-[0_8px_18px_rgba(60,155,98,0.35)] transition-colors hover:bg-black disabled:bg-[#295f3f] disabled:shadow-none disabled:cursor-not-allowed disabled:hover:bg-[#295f3f]"
  >
    {children}
  </button>
);

export const SegmentedTabs = ({ tabs, value, onChange }) => (
  <div role="tablist" className="flex p-1 h-[46px] rounded-xl bg-[#eef3ef]">
    {tabs.map((label, index) => {
      const active = value === index;
      return (
        <button
          key={label}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(index)}
          className={`flex-1 rounded-[9px] text-[14px] transition-colors ${
            active
              ? "font-semibold text-[#2c7a4b] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
              : "font-medium text-gray-500"
          }`}
        >
          {label}
        </button>
      );
    })}
  </div>
);

export const OtpHint = () => (
  <div className="flex gap-2 items-center text-[13px] leading-[18px] text-gray-500">
    <ShieldCheck className="flex-shrink-0 w-4 h-4 text-[#2c7a4b]" aria-hidden="true" />
    We'll send a 6-digit code to verify it's you.
  </div>
);

export const AuthError = ({ message }) =>
  message && message.length > 1 ? (
    <div className="px-4 py-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">{message}</div>
  ) : null;

export const TakenNotice = ({ message, onLogin }) => (
  <div
    role="alert"
    className="flex flex-wrap gap-x-2 gap-y-1 items-center px-4 py-3 mt-2 text-[14px] text-red-700 bg-red-50 rounded-lg border border-red-200"
  >
    <span>{message}</span>
    <button type="button" onClick={onLogin} className="font-semibold text-red-700 underline">
      Log in instead
    </button>
  </div>
);

export const AuthFooter = ({ label, action, onClick, boxed = false }) => (
  <>
    <div className="flex-shrink-0 h-7" />
    {boxed ? (
      <button
        type="button"
        onClick={onClick}
        className="flex gap-3 justify-between items-center px-4 py-3.5 mt-auto w-full text-left rounded-2xl border-[1.5px] border-[#b7dcc5] bg-[#eef7f1] hover:bg-[#e3f1e8]"
      >
        <span className="flex flex-col">
          <span className="text-[13px] leading-[18px] text-gray-600">{label}</span>
          <span className="text-[16px] leading-[22px] font-bold text-[#2c7a4b]">{action}</span>
        </span>
        <span className="flex flex-none justify-center items-center w-9 h-9 text-white rounded-full bg-[#2c7a4b]">
          <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
        </span>
      </button>
    ) : (
      <div className="flex gap-1.5 justify-center pt-4 mt-auto text-[14px] text-gray-500 border-t border-[#eaf0ec]">
        {label}
        <AuthTextLink onClick={onClick}>{action}</AuthTextLink>
      </div>
    )}
  </>
);

export const StepProgress = ({ steps, step, onDark = false }) => (
  <div>
    <div className="flex gap-1.5">
      {steps.map((label, index) => {
        const reached = index <= step;
        const color = onDark
          ? reached
            ? "bg-white"
            : "bg-white/40"
          : reached
          ? "bg-theme-color-1"
          : "bg-gray-200";
        return <span key={label} className={`flex-1 h-[5px] rounded-[3px] ${color}`} />;
      })}
    </div>
    <div className="flex gap-1.5 mt-2">
      {steps.map((label, index) => {
        const current = index === step;
        const color = onDark
          ? current
            ? "text-white"
            : "text-white/85"
          : current
          ? "text-gray-900"
          : "text-gray-500";
        return (
          <span key={label} className={`flex-1 text-[12px] font-semibold ${color}`}>
            {index + 1} {label}
          </span>
        );
      })}
    </div>
  </div>
);
