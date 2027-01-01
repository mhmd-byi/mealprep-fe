import { ChevronRight, FileText, ScrollText } from "lucide-react";

export const PRIVACY_POLICY_URL = "https://mealprep.co.in/privacy-policy/";
export const TERMS_URL = "https://mealprep.co.in/terms-and-conditions/";

const LINKS = [
  { label: "Privacy Policy", url: PRIVACY_POLICY_URL, icon: FileText },
  { label: "Terms & Conditions", url: TERMS_URL, icon: ScrollText },
];

export const LegalLinksCard = () => (
  <div className="p-4 sm:p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <h3 className="mb-1 text-base font-bold text-gray-900">Legal</h3>
    {LINKS.map(({ label, url, icon: Icon }) => (
      <a
        key={url}
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex gap-2.5 items-center py-2.5 text-sm font-medium text-gray-800 hover:text-theme-color-1"
      >
        <Icon className="w-[18px] h-[18px] text-theme-color-1" />
        <span className="flex-1">{label}</span>
        <ChevronRight className="w-[18px] h-[18px] text-gray-400" />
      </a>
    ))}
  </div>
);

export const LegalConsent = () => (
  <p className="text-xs leading-relaxed text-center text-gray-500">
    By creating an account, you agree to our{" "}
    <a href={TERMS_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-theme-color-1 hover:underline">
      Terms &amp; Conditions
    </a>{" "}
    and{" "}
    <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-theme-color-1 hover:underline">
      Privacy Policy
    </a>
    .
  </p>
);
