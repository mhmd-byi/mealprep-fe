import { useState } from "react";
import Popup from "../../components/common/Popup/Popup";
import { CouponBox } from "../../components/common/Coupon/CouponBox";
import { formatINR } from "../../alacarteDisplay";
import { useAppliedCoupon } from "../../coupons";

const MEAL_TYPE_LABELS = { veg: "Veg", "non-veg": "Non-Veg", both: "Veg & Non-Veg" };
const LUNCH_DINNER_LABELS = { lunch: "Only Lunch", dinner: "Only Dinner", lunchAndDinner: "Lunch & Dinner" };

const startLabel = (dateKey) =>
  new Date(`${dateKey}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const ReviewOrderPopup = ({ planName, price, meals, details, carbLabel, startsAfterCurrent, onClose, onPay }) => {
  const coupon = useAppliedCoupon({ kind: "plan", plan: planName, lunchDinner: details.lunchDinner });
  const [isPaying, setIsPaying] = useState(false);
  const [message, setMessage] = useState("");

  const discount = coupon.appliedCode ? coupon.discount : 0;
  const total = Math.round((price - discount) * 100) / 100;
  const canPay = !isPaying && !coupon.isChecking;

  const summary = [
    MEAL_TYPE_LABELS[details.mealType] || details.mealType,
    LUNCH_DINNER_LABELS[details.lunchDinner] || details.lunchDinner,
    carbLabel,
    startsAfterCurrent ? "Starts after your current plan" : details.mealStartDate ? `Starts ${startLabel(details.mealStartDate)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const handlePay = async () => {
    if (!canPay) return;
    setIsPaying(true);
    setMessage("");
    await onPay(coupon.appliedCode, setMessage);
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
          <div className="flex gap-3 justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="space-y-1 min-w-0">
              <p className="font-bold text-gray-900">{planName}</p>
              <p className="text-xs text-gray-600">{summary}</p>
              <p className="text-xs text-gray-500">
                {meals} meal{meals === 1 ? "" : "s"}
              </p>
            </div>
            <p className="font-bold text-gray-900">{formatINR(price)}</p>
          </div>

          <CouponBox coupon={coupon} context={{ kind: "plan", plan: planName, lunchDinner: details.lunchDinner }} disabled={isPaying} />

          <div className="space-y-2 text-[15px]">
            <div className="flex justify-between text-gray-700">
              <span>Plan price</span>
              <span>{formatINR(price)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between font-semibold text-green-800">
                <span>Coupon ({coupon.appliedCode})</span>
                <span>−{formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between pt-2.5 text-base font-bold text-gray-900 border-t border-gray-200">
              <span>To pay</span>
              <span>{formatINR(total)}</span>
            </div>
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
