import { useId, useState } from "react";
import { AlertCircle, Check, ChevronDown, ChevronUp, TicketPercent } from "lucide-react";
import { formatINR } from "../../../alacarteDisplay";
import { couponErrorText, useCouponOffers } from "../../../coupons";

const OfferCard = ({ offer, busy, onApply }) =>
  offer.usable ? (
    <div className="flex flex-col gap-2 p-3.5 bg-green-50 rounded-2xl border-2 border-dashed border-theme-color-1">
      <div className="flex gap-3 justify-between items-start">
        <div className="space-y-1 min-w-0">
          <span className="inline-block px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-green-900 bg-white rounded-md border border-green-200">
            {offer.code}
          </span>
          <p className="font-bold text-gray-900">{offer.headline}</p>
          {offer.description && <p className="text-sm text-gray-700">{offer.description}</p>}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => onApply(offer.code)}
          className="flex-shrink-0 px-4 py-2 text-sm font-semibold text-white rounded-lg bg-[#2E7D4F] hover:bg-black disabled:opacity-60"
        >
          Apply
        </button>
      </div>
      <p className="pt-2 text-sm font-semibold text-green-800 border-t border-green-200 border-dashed">You save {formatINR(offer.saving)} on this order</p>
      {offer.footnote && <p className="text-xs text-gray-600">{offer.footnote}</p>}
    </div>
  ) : (
    <div className="flex flex-col gap-1 p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
      <div className="flex gap-3 justify-between items-center">
        <span className="px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-gray-600 bg-white rounded-md border border-gray-200">{offer.code}</span>
        <span className="px-3 py-1.5 text-xs font-semibold text-gray-500 bg-gray-200 rounded-lg">Not available</span>
      </div>
      <p className="font-bold text-gray-700">{offer.headline}</p>
      <p className="text-sm text-amber-800">{offer.reason}</p>
    </div>
  );

export const CouponBox = ({ coupon, context, disabled = false }) => {
  const inputId = useId();
  const errorId = useId();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [isApplying, setIsApplying] = useState(false);
  const [showOffers, setShowOffers] = useState(false);
  const { data: offers = [] } = useCouponOffers(context, !coupon.appliedCode && !disabled);

  const usable = offers.filter((offer) => offer.usable);
  const unusable = offers.filter((offer) => !offer.usable);

  const apply = async (code) => {
    if (isApplying || disabled) return;
    setIsApplying(true);
    setError("");
    try {
      await coupon.apply(code);
      setDraft("");
      setShowOffers(false);
    } catch (err) {
      setDraft(code);
      setError(couponErrorText(err, "This code can't be used right now."));
    } finally {
      setIsApplying(false);
    }
  };

  if (coupon.appliedCode) {
    return (
      <div className="flex gap-3 justify-between items-center p-3.5 bg-green-50 rounded-2xl border border-green-300">
        <div className="flex gap-3 items-center min-w-0">
          <span className="flex flex-shrink-0 justify-center items-center w-9 h-9 text-white rounded-full bg-[#2E7D4F]">
            <Check className="w-4 h-4" strokeWidth={3} />
          </span>
          <div className="min-w-0">
            <p className="font-mono text-sm font-bold tracking-wider text-green-900">{coupon.appliedCode} applied</p>
            <p className="text-sm text-green-800">
              {coupon.isChecking ? "Updating your saving..." : `${coupon.result.headline} · You save ${formatINR(coupon.discount)}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            coupon.remove();
            setError("");
          }}
          className="px-3 py-2 text-sm font-semibold text-red-700 rounded-lg hover:bg-red-50 disabled:opacity-60"
        >
          Remove
        </button>
      </div>
    );
  }

  const shownError = error || (coupon.error ? `${coupon.code}: ${coupon.error}` : "");

  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="block text-sm font-semibold text-gray-700">
        Coupon code
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          value={draft}
          disabled={disabled}
          onChange={(event) => {
            setDraft(event.target.value.toUpperCase());
            setError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              apply(draft);
            }
          }}
          maxLength={20}
          placeholder="Enter code"
          aria-invalid={Boolean(shownError)}
          aria-describedby={shownError ? errorId : undefined}
          className={`flex-1 min-w-0 px-3.5 py-2.5 font-mono text-sm font-bold tracking-wider text-gray-900 bg-white rounded-xl border-2 focus:outline-none focus:ring-2 focus:ring-theme-color-1 ${
            shownError ? "border-red-500" : "border-gray-300"
          }`}
        />
        <button
          type="button"
          disabled={disabled || isApplying || !draft.trim()}
          onClick={() => apply(draft)}
          className="px-5 text-sm font-semibold text-white rounded-xl bg-[#2E7D4F] hover:bg-black disabled:opacity-50"
        >
          {isApplying ? "Checking..." : "Apply"}
        </button>
      </div>
      {shownError && (
        <p id={errorId} className="flex gap-1.5 items-center text-sm text-red-700">
          <AlertCircle className="flex-shrink-0 w-4 h-4" />
          {shownError}
        </p>
      )}

      {offers.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setShowOffers((open) => !open)}
            aria-expanded={showOffers}
            className="flex gap-2 justify-between items-center px-3.5 py-3 w-full text-sm font-semibold text-green-900 bg-green-50 rounded-xl border border-dashed border-theme-color-1"
          >
            <span className="flex gap-2 items-center">
              <TicketPercent className="w-4 h-4" />
              {showOffers ? "Hide available offers" : `View available offers (${offers.length})`}
            </span>
            {showOffers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showOffers && (
            <div className="pt-1 space-y-3">
              {usable.length > 0 && (
                <>
                  <p className="text-xs font-semibold tracking-wide text-gray-600 uppercase">Can be used</p>
                  {usable.map((offer) => (
                    <OfferCard key={offer.code} offer={offer} busy={isApplying || disabled} onApply={apply} />
                  ))}
                </>
              )}
              {unusable.length > 0 && (
                <>
                  <p className="text-xs font-semibold tracking-wide text-gray-600 uppercase">Not for this order</p>
                  {unusable.map((offer) => (
                    <OfferCard key={offer.code} offer={offer} busy onApply={apply} />
                  ))}
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CouponBox;
