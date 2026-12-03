import { CouponBox } from "../../components/common/Coupon/CouponBox";
import { formatINR } from "../../alacarteDisplay";
import { useCouponCheck } from "../../coupons";

export const usePlanCoupon = (planName, lunchDinner, code, setCode) =>
  useCouponCheck({ kind: "plan", plan: planName, lunchDinner }, code, setCode);

export const PlanCoupon = ({ planName, lunchDinner, price, code, onCodeChange }) => {
  const coupon = usePlanCoupon(planName, lunchDinner, code, onCodeChange);
  const discount = coupon.appliedCode ? coupon.discount : 0;

  return (
    <div className="mb-3 space-y-2">
      <CouponBox coupon={coupon} context={{ kind: "plan", plan: planName, lunchDinner }} />
      {discount > 0 && !coupon.isChecking && (
        <p className="flex justify-between items-baseline px-1 text-sm">
          <span className="text-gray-600">You pay</span>
          <span>
            <span className="mr-2 text-gray-400 line-through">{formatINR(price)}</span>
            <span className="font-bold text-gray-900">{formatINR(Math.round((price - discount) * 100) / 100)}</span>
          </span>
        </p>
      )}
    </div>
  );
};

export default PlanCoupon;
