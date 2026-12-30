import { useState } from "react";
import { AlertTriangle, Check, WalletMinimal } from "lucide-react";
import Popup from "../../components/common/Popup/Popup";
import { formatINR } from "../../alacarteDisplay";
import { formatTastePreference } from "../../tastePreferences";
import { usePlanCoupon } from "./PlanCoupon";
import { useWallet } from "../../wallet";

const MEAL_TYPE_LABELS = { veg: "Veg", "non-veg": "Non-Veg", both: "Veg & Non-Veg" };
const LUNCH_DINNER_LABELS = { lunch: "Only Lunch", dinner: "Only Dinner", lunchAndDinner: "Lunch & Dinner" };

const startLabel = (dateKey) =>
  new Date(`${dateKey}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const noop = () => {};

const Detail = ({ label, children }) => (
  <div className="flex gap-4 justify-between py-2">
    <dt className="text-sm text-gray-500">{label}</dt>
    <dd className="text-sm font-medium text-right text-gray-900 break-words">{children}</dd>
  </div>
);

export const ReviewOrderPopup = ({ planName, price, meals, details, carbLabel, startsAfterCurrent, couponCode, onClose, onPay }) => {
  const coupon = usePlanCoupon(planName, details.lunchDinner, couponCode, noop);
  const [isPaying, setIsPaying] = useState(false);
  const [message, setMessage] = useState("");

  const { data: wallet } = useWallet();
  const [useWalletCredit, setUseWalletCredit] = useState(true);
  const discount = coupon.appliedCode ? coupon.discount : 0;
  const afterCoupon = Math.round((price - discount) * 100) / 100;
  const walletBalance = Math.max(0, wallet?.balance || 0);
  const walletUse = useWalletCredit ? Math.max(0, Math.round(Math.min(walletBalance, afterCoupon - 1) * 100) / 100) : 0;
  const total = Math.round((afterCoupon - walletUse) * 100) / 100;
  const savings = Math.round((discount + walletUse) * 100) / 100;
  const canPay = !isPaying && !coupon.isChecking;
  const taste = formatTastePreference(details);

  const handlePay = async () => {
    if (!canPay) return;
    setIsPaying(true);
    setMessage("");
    await onPay(coupon.appliedCode, setMessage, walletUse > 0);
    setIsPaying(false);
  };

  return (
    <Popup
      isOpen
      onClose={isPaying ? () => {} : onClose}
      title="Review your order"
      maxWidthClass="max-w-lg"
      content={
        <div className="space-y-4">
          <div className="px-4 py-2 bg-gray-50 rounded-2xl border border-gray-100">
            <dl className="divide-y divide-gray-200">
              <Detail label="Plan">{planName}</Detail>
              <Detail label="Meals">
                {meals} meal{meals === 1 ? "" : "s"} · {LUNCH_DINNER_LABELS[details.lunchDinner] || details.lunchDinner}
              </Detail>
              <Detail label="Meal type">{MEAL_TYPE_LABELS[details.mealType] || details.mealType}</Detail>
              <Detail label="Carb type">{carbLabel}</Detail>
              <Detail label="Starts">{startsAfterCurrent ? "After your current plan ends" : details.mealStartDate ? startLabel(details.mealStartDate) : "—"}</Detail>
              <Detail label="Allergies / Note">{details.allergy?.trim() || "None"}</Detail>
              <Detail label="Taste">{taste || "Not specified"}</Detail>
            </dl>
          </div>

          {couponCode && coupon.appliedCode && (
            <p className="flex gap-2 items-center px-3.5 py-2.5 text-sm font-semibold text-green-900 bg-green-50 rounded-xl border border-green-300">
              <Check className="flex-shrink-0 w-4 h-4" strokeWidth={3} />
              <span>
                <span className="font-mono tracking-wider">{coupon.appliedCode}</span> applied · {coupon.result.headline}
              </span>
            </p>
          )}
          {couponCode && coupon.error && (
            <p className="flex gap-2 items-start px-3.5 py-2.5 text-sm text-amber-900 bg-amber-50 rounded-xl border border-amber-300">
              <AlertTriangle className="flex-shrink-0 mt-0.5 w-4 h-4" />
              <span>
                {couponCode} can't be used: {coupon.error} Go back to remove it, or pay the full price.
              </span>
            </p>
          )}

          {walletBalance > 0 && (
            <label className="flex gap-3 items-center px-3.5 py-2.5 bg-green-50 rounded-xl border border-green-100 cursor-pointer">
              <span className="flex flex-shrink-0 justify-center items-center w-9 h-9 bg-white rounded-full text-theme-color-1">
                <WalletMinimal className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-gray-900">Use wallet balance</span>
                <span className="block text-xs text-gray-500">
                  {afterCoupon <= 1 ? "Not available on this amount" : `${formatINR(walletBalance)} available`}
                </span>
              </span>
              <input
                type="checkbox"
                checked={useWalletCredit && afterCoupon > 1}
                disabled={afterCoupon <= 1 || isPaying}
                onChange={(e) => setUseWalletCredit(e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
                aria-label="Use wallet balance"
              />
            </label>
          )}

          <div className="space-y-2 text-[15px]">
            <div className="flex justify-between text-gray-700">
              <span>Plan price</span>
              <span className={savings > 0 ? "text-gray-400 line-through" : ""}>{formatINR(price)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between font-semibold text-green-800">
                <span>Coupon ({coupon.appliedCode})</span>
                <span>−{formatINR(discount)}</span>
              </div>
            )}
            {walletUse > 0 && (
              <div className="flex justify-between font-semibold text-green-800">
                <span>Wallet credit</span>
                <span>−{formatINR(walletUse)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2.5 text-base font-bold text-gray-900 border-t border-gray-200">
              <span>To pay</span>
              <span>{coupon.isChecking ? "Checking..." : formatINR(total)}</span>
            </div>
            {savings > 0 && <p className="text-sm font-semibold text-right text-green-800">You save {formatINR(savings)}</p>}
          </div>

          {message && <p className="p-3 text-sm text-red-700 bg-red-50 rounded-lg">{message}</p>}
          <p className="text-xs text-center text-gray-500">Secure payment by Razorpay</p>
        </div>
      }
      buttons={[
        { label: "Back", onClick: isPaying ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        {
          label: isPaying ? "Opening payment..." : `Pay ${formatINR(total)}`,
          onClick: handlePay,
          className: `bg-[#2E7D4F] text-white hover:bg-black ${canPay ? "" : "opacity-50 cursor-not-allowed"}`,
        },
      ]}
    />
  );
};

export default ReviewOrderPopup;
