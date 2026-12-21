import { Utensils, CalendarCheck, Activity, ArrowLeft } from "lucide-react";
import whiteLogo from "../../../assets/images/logo/white-logo.png";
import authBg from "../../../assets/images/auth-bg.png";
import plate from "../../../assets/images/dashboard/slide1.jpg";
import { StepProgress } from "../AuthForm/AuthForm";

const FEATURES = [
  { icon: Utensils, text: "Fresh, chef-prepped meals delivered daily" },
  { icon: CalendarCheck, text: "Flexible weekly, monthly and trial plans" },
  { icon: Activity, text: "Customize, pause and track every meal" },
];

const PLATE_STYLE = {
  backgroundImage: `url(${plate})`,
  backgroundSize: "675px auto",
  backgroundPosition: "-25px -2px",
  backgroundRepeat: "no-repeat",
};

const MobileHero = ({ title, subtitle, compact, onBack, steps, step }) => (
  <div
    className="relative overflow-hidden bg-center bg-cover lg:hidden bg-theme-color-1"
    style={{ backgroundImage: `url(${authBg})` }}
  >
    <div aria-hidden="true" className="absolute inset-0 bg-[#0e4626]/30" />
    {compact ? (
      <div className="relative px-5 pt-7 pb-12">
        <div className="flex justify-between items-center">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="flex justify-center items-center w-10 h-10 text-white rounded-full bg-white/20"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <img src={whiteLogo} alt="Mealprep" className="w-[104px]" />
          <span className="w-10" />
        </div>
        <div className="px-1 mt-6 text-left">
          <h1 className="text-[26px] leading-[31px] font-bold text-white">{title}</h1>
          {subtitle ? <p className="mt-1.5 text-sm text-white">{subtitle}</p> : null}
          {steps ? (
            <div className="mt-4">
              <StepProgress steps={steps} step={step} onDark />
            </div>
          ) : null}
        </div>
      </div>
    ) : (
      <div className="relative px-6 pt-7 pb-[43px] text-left">
        <div
          aria-hidden="true"
          className="absolute top-[68px] -right-[62px] w-[216px] h-[216px] rounded-full border-[6px] border-white/90 shadow-[0_14px_30px_rgba(0,0,0,0.25)]"
          style={PLATE_STYLE}
        />
        <img src={whiteLogo} alt="Mealprep" className="relative w-[118px]" />
        <div className="relative mt-[46px] max-w-[190px]">
          <h1 className="text-[36px] leading-[40px] font-bold text-white">{title}</h1>
          {subtitle ? <p className="mt-2.5 text-[15px] leading-[21px] text-white">{subtitle}</p> : null}
        </div>
      </div>
    )}
  </div>
);

export const AuthLayout = ({
  heading,
  subheading,
  maxWidthClass = "max-w-sm",
  mobileTitle,
  mobileSubtitle,
  mobileCompact = false,
  onMobileBack,
  mobileSteps,
  mobileStep = 0,
  children,
}) => (
  <div className="flex flex-col min-h-screen bg-white lg:flex-row">
    <MobileHero
      title={mobileTitle}
      subtitle={mobileSubtitle}
      compact={mobileCompact}
      onBack={onMobileBack}
      steps={mobileSteps}
      step={mobileStep}
    />
    <div
      className="hidden relative flex-1 justify-center items-center bg-center bg-cover lg:flex bg-theme-color-1"
      style={{ backgroundImage: `url(${authBg})` }}
    >
      <div className="relative z-10 px-10 max-w-md text-white">
        <img src={whiteLogo} alt="Mealprep" className="mx-auto mb-10 w-40" />
        <h1 className="text-3xl font-bold leading-tight">{heading}</h1>
        <p className="mt-3 text-green-50">{subheading}</p>
        <div className="mt-10 space-y-5">
          {FEATURES.map(({ icon: Icon, text }) => (
            <div key={text} className="flex gap-3 items-center">
              <div className="flex flex-shrink-0 justify-center items-center w-9 h-9 rounded-lg bg-white/15">
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-green-50">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
    <div className="flex relative z-10 flex-col flex-1 px-6 pt-7 pb-6 -mt-7 bg-white rounded-t-[28px] shadow-[0_-8px_30px_rgba(0,0,0,0.14)] sm:px-10 lg:flex-row lg:overflow-y-auto lg:justify-center lg:items-center lg:py-12 lg:mt-0 lg:rounded-none lg:shadow-none">
      <div className={`flex flex-col flex-1 mx-auto w-full text-left ${maxWidthClass} lg:flex-none lg:mx-0`}>
        {children}
      </div>
    </div>
  </div>
);

export default AuthLayout;
