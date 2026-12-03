import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Search, X } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { formatINR } from "../../../alacarteDisplay";
import { AUDIENCE_OPTIONS, formatCouponDay, normalizeCouponCode, todayKey } from "../../../coupons";
import { errorText, useAdminCoupon, useAdminPlanNames, useCouponActions, useCustomerSearch } from "./useCouponsAdmin";

const inputClass =
  "w-full px-3 py-2 text-sm text-gray-800 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1 disabled:bg-gray-100 disabled:text-gray-500";

const PLAN_SCOPES = [
  { value: "all", label: "All plans" },
  { value: "some", label: "Chosen plans" },
  { value: "none", label: "No plans" },
];

const asText = (value) => (value === null || value === undefined ? "" : String(value));

const blankForm = () => ({
  code: "",
  title: "",
  discountType: "percent",
  value: "",
  maxDiscount: "",
  minOrder: "",
  planScope: "all",
  planNames: [],
  alacarte: true,
  audience: "all",
  customers: [],
  totalLimit: "",
  perCustomerLimit: "1",
  startDate: todayKey(),
  endDate: "",
  showInOffers: true,
  isActive: true,
});

const formFromCoupon = (coupon, customers) => ({
  code: coupon.code,
  title: coupon.title || "",
  discountType: coupon.discountType,
  value: asText(coupon.value),
  maxDiscount: asText(coupon.maxDiscount),
  minOrder: coupon.minOrder ? String(coupon.minOrder) : "",
  planScope: coupon.planScope,
  planNames: coupon.planNames || [],
  alacarte: Boolean(coupon.alacarte),
  audience: coupon.audience,
  customers: customers || [],
  totalLimit: asText(coupon.totalLimit),
  perCustomerLimit: asText(coupon.perCustomerLimit),
  startDate: coupon.startDate,
  endDate: coupon.endDate || "",
  showInOffers: Boolean(coupon.showInOffers),
  isActive: Boolean(coupon.isActive),
});

const duplicateForm = (coupon, customers) => {
  const today = todayKey();
  const startDate = coupon.startDate > today ? coupon.startDate : today;
  return {
    ...formFromCoupon(coupon, customers),
    code: "",
    startDate,
    endDate: coupon.endDate && coupon.endDate >= startDate ? coupon.endDate : "",
    isActive: true,
  };
};

const previewHeadline = (form) => {
  const value = Number(form.value);
  if (!form.value || !Number.isFinite(value) || value <= 0) return form.discountType === "flat" ? "₹— off" : "—% off";
  if (form.discountType === "flat") return `${formatINR(value)} off`;
  const max = Number(form.maxDiscount);
  return form.maxDiscount && max > 0 ? `${value}% off, up to ${formatINR(max)}` : `${value}% off`;
};

const previewScope = (form) => {
  const parts = [];
  if (form.planScope === "all") parts.push("All plans");
  if (form.planScope === "some") parts.push(form.planNames.length ? form.planNames.join(", ") : "No plans chosen yet");
  if (form.alacarte) parts.push("À la carte");
  return parts.join(" and ") || "Nowhere yet";
};

const Section = ({ title, hint, children }) => (
  <section className="p-5 space-y-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <div>
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
      {hint && <p className="text-sm text-gray-500">{hint}</p>}
    </div>
    {children}
  </section>
);

const Field = ({ label, htmlFor, hint, children }) => (
  <div>
    <label htmlFor={htmlFor} className="block mb-1 text-sm font-semibold text-gray-700">
      {label}
    </label>
    {children}
    {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
  </div>
);

const Affixed = ({ prefix, suffix, children }) => (
  <div className="flex items-stretch">
    {prefix && <span className="flex items-center px-3 text-sm text-gray-500 bg-gray-50 rounded-l-lg border border-r-0 border-gray-300">{prefix}</span>}
    <div className={`flex-1 min-w-0 ${prefix ? "[&>input]:rounded-l-none" : ""} ${suffix ? "[&>input]:rounded-r-none" : ""}`}>{children}</div>
    {suffix && <span className="flex items-center px-3 text-sm text-gray-500 bg-gray-50 rounded-r-lg border border-l-0 border-gray-300">{suffix}</span>}
  </div>
);

const ChoiceButton = ({ selected, onClick, children }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={`px-4 py-2 text-sm font-semibold rounded-lg border ${
      selected ? "bg-theme-color-1 text-white border-theme-color-1" : "bg-white text-gray-700 border-gray-300 hover:border-theme-color-1"
    }`}
  >
    {children}
  </button>
);

const Toggle = ({ id, checked, onChange, label, hint }) => (
  <label htmlFor={id} className="flex gap-3 items-start cursor-pointer">
    <input id={id} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 w-5 h-5 accent-green-700" />
    <span>
      <span className="block text-sm font-semibold text-gray-800">{label}</span>
      {hint && <span className="block text-xs text-gray-500">{hint}</span>}
    </span>
  </label>
);

const CustomerPicker = ({ selected, onChange }) => {
  const [query, setQuery] = useState("");
  const { data: results = [], isFetching } = useCustomerSearch(query);
  const chosen = new Set(selected.map((customer) => customer._id));

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 w-4 h-4 text-gray-400 -translate-y-1/2" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name, mobile or email"
          aria-label="Search customers"
          className={`${inputClass} pl-9`}
        />
      </div>
      {query.trim().length >= 2 && (
        <ul className="overflow-y-auto max-h-56 rounded-lg border border-gray-200 divide-y divide-gray-100">
          {results.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-gray-500">{isFetching ? "Searching..." : "No customers found."}</li>
          ) : (
            results.map((customer) => (
              <li key={customer._id} className="flex gap-3 justify-between items-center px-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{customer.name}</p>
                  <p className="text-xs text-gray-500 truncate">{[customer.mobile, customer.email].filter(Boolean).join(" · ")}</p>
                </div>
                <button
                  type="button"
                  disabled={chosen.has(customer._id)}
                  onClick={() => onChange([...selected, customer])}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-theme-color-1"
                >
                  {chosen.has(customer._id) ? "Added" : "Add"}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
      {selected.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selected.map((customer) => (
            <span key={customer._id} className="inline-flex gap-1.5 items-center py-1 pr-1.5 pl-3 text-sm text-gray-800 bg-gray-100 rounded-full">
              {customer.name}
              {customer.mobile && <span className="text-xs text-gray-500">{customer.mobile}</span>}
              <button
                type="button"
                onClick={() => onChange(selected.filter((entry) => entry._id !== customer._id))}
                className="p-0.5 text-gray-500 rounded-full hover:bg-gray-200 hover:text-red-600"
                aria-label={`Remove ${customer.name}`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-gray-500">No customers added yet.</p>
      )}
    </div>
  );
};

const Preview = ({ form }) => {
  const code = form.code || "YOURCODE";
  const footnote = [
    form.audience === "new" ? "New customers" : form.audience === "renewal" ? "Renewing customers" : form.audience === "selected" ? "Just for you" : "",
    form.endDate ? `Valid till ${formatCouponDay(form.endDate)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="p-5 space-y-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">What customers see</p>
      <div className="flex flex-col gap-2 p-3.5 bg-green-50 rounded-2xl border-2 border-dashed border-theme-color-1">
        <div className="flex gap-3 justify-between items-start">
          <div className="space-y-1 min-w-0">
            <span className="inline-block px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-green-900 bg-white rounded-md border border-green-200">{code}</span>
            <p className="font-bold text-gray-900">{previewHeadline(form)}</p>
            {form.title && <p className="text-sm text-gray-700 break-words">{form.title}</p>}
          </div>
          <span className="flex-shrink-0 px-4 py-2 text-sm font-semibold text-white rounded-lg bg-[#2E7D4F]">Apply</span>
        </div>
        {footnote && <p className="text-xs text-gray-600">{footnote}</p>}
      </div>
      <dl className="space-y-1.5 text-sm">
        <div className="flex gap-3 justify-between">
          <dt className="text-gray-500">Works on</dt>
          <dd className="font-medium text-right text-gray-800">{previewScope(form)}</dd>
        </div>
        {form.minOrder && Number(form.minOrder) > 0 && (
          <div className="flex gap-3 justify-between">
            <dt className="text-gray-500">Minimum order</dt>
            <dd className="font-medium text-gray-800">{formatINR(form.minOrder)}</dd>
          </div>
        )}
        <div className="flex gap-3 justify-between">
          <dt className="text-gray-500">Valid</dt>
          <dd className="font-medium text-right text-gray-800">
            {form.startDate ? formatCouponDay(form.startDate) : "—"} {form.endDate ? `– ${formatCouponDay(form.endDate)}` : "onwards"}
          </dd>
        </div>
      </dl>
      <p className="pt-3 text-xs text-gray-500 border-t border-gray-100">
        {!form.isActive
          ? "Saved as paused. Customers can't use it until you resume it."
          : form.showInOffers
          ? "Listed under “View available offers” at checkout."
          : "Hidden from the offers list. Customers need to know the code."}
      </p>
    </div>
  );
};

const CouponFormBody = ({ initial, couponId, uses }) => {
  const navigate = useNavigate();
  const { saveCoupon } = useCouponActions();
  const { data: plans = [] } = useAdminPlanNames();
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const set = (field) => (value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage("");
  };
  const setFromEvent = (field) => (event) => set(field)(event.target.value);

  const planChoices = [
    ...plans,
    ...form.planNames.filter((name) => !plans.some((plan) => plan.name === name)).map((name) => ({ name, isActive: false })),
  ];
  const togglePlan = (name) =>
    set("planNames")(form.planNames.includes(name) ? form.planNames.filter((entry) => entry !== name) : [...form.planNames, name]);

  const codeLocked = Boolean(couponId) && uses > 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    setMessage("");
    try {
      const payload = {
        code: form.code,
        title: form.title.trim(),
        discountType: form.discountType,
        value: form.value,
        maxDiscount: form.discountType === "percent" ? form.maxDiscount : "",
        minOrder: form.minOrder,
        planScope: form.planScope,
        planNames: form.planScope === "some" ? form.planNames : [],
        alacarte: form.alacarte,
        audience: form.audience,
        customerIds: form.audience === "selected" ? form.customers.map((customer) => customer._id) : [],
        totalLimit: form.totalLimit,
        perCustomerLimit: form.perCustomerLimit,
        startDate: form.startDate,
        endDate: form.endDate,
        showInOffers: form.showInOffers,
        isActive: form.isActive,
      };
      const saved = await saveCoupon(couponId, payload);
      toast.success(couponId ? `${saved.code} updated.` : `${saved.code} created.`);
      navigate(`/dashboard/coupons/${saved._id}`, { replace: true });
    } catch (error) {
      setMessage(errorText(error, "Could not save this coupon."));
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 items-start lg:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="space-y-5">
        <Section title="Code and description">
          <Field
            label="Code"
            htmlFor="coupon-code"
            hint={codeLocked ? `Used ${uses} time${uses === 1 ? "" : "s"}, so the code can't change. Duplicate it to make a new code.` : "3 to 20 letters or numbers. Customers type this at checkout."}
          >
            <input
              id="coupon-code"
              value={form.code}
              disabled={codeLocked}
              onChange={(event) => set("code")(normalizeCouponCode(event.target.value).replace(/[^A-Z0-9]/g, ""))}
              maxLength={20}
              placeholder="e.g. WELCOME10"
              className={`${inputClass} font-mono font-bold tracking-wider`}
              required
            />
          </Field>
          <Field label="Description (optional)" htmlFor="coupon-title" hint="A short line customers see with the offer.">
            <input
              id="coupon-title"
              value={form.title}
              onChange={setFromEvent("title")}
              maxLength={80}
              placeholder="e.g. 10% off your first plan"
              className={inputClass}
            />
          </Field>
        </Section>

        <Section title="Discount">
          <div className="flex flex-wrap gap-2">
            <ChoiceButton selected={form.discountType === "percent"} onClick={() => set("discountType")("percent")}>
              Percentage
            </ChoiceButton>
            <ChoiceButton selected={form.discountType === "flat"} onClick={() => set("discountType")("flat")}>
              Fixed amount
            </ChoiceButton>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={form.discountType === "percent" ? "Percentage off" : "Amount off"} htmlFor="coupon-value">
              <Affixed prefix={form.discountType === "flat" ? "₹" : null} suffix={form.discountType === "percent" ? "%" : null}>
                <input
                  id="coupon-value"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={form.discountType === "percent" ? 100 : undefined}
                  step="any"
                  value={form.value}
                  onChange={setFromEvent("value")}
                  className={inputClass}
                  required
                />
              </Affixed>
            </Field>
            {form.discountType === "percent" && (
              <Field label="Maximum discount (optional)" htmlFor="coupon-max" hint="Leave empty for no cap.">
                <Affixed prefix="₹">
                  <input id="coupon-max" type="number" inputMode="decimal" min={1} step="any" value={form.maxDiscount} onChange={setFromEvent("maxDiscount")} className={inputClass} />
                </Affixed>
              </Field>
            )}
            <Field label="Minimum order (optional)" htmlFor="coupon-min" hint="For À la carte this is the items total, before delivery.">
              <Affixed prefix="₹">
                <input id="coupon-min" type="number" inputMode="decimal" min={0} step="any" value={form.minOrder} onChange={setFromEvent("minOrder")} className={inputClass} />
              </Affixed>
            </Field>
          </div>
          <p className="text-xs text-gray-500">Discounts are rounded to the nearest rupee, and the customer always pays at least ₹1.</p>
        </Section>

        <Section title="Where it works">
          <div className="flex flex-wrap gap-2">
            {PLAN_SCOPES.map((scope) => (
              <ChoiceButton key={scope.value} selected={form.planScope === scope.value} onClick={() => set("planScope")(scope.value)}>
                {scope.label}
              </ChoiceButton>
            ))}
          </div>
          {form.planScope === "some" && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {planChoices.length === 0 ? (
                <p className="text-sm text-gray-500">Loading plans...</p>
              ) : (
                planChoices.map((plan) => (
                  <label key={plan.name} className="flex gap-2.5 items-center p-3 rounded-lg border border-gray-200 cursor-pointer hover:border-theme-color-1">
                    <input type="checkbox" checked={form.planNames.includes(plan.name)} onChange={() => togglePlan(plan.name)} className="w-4 h-4 accent-green-700" />
                    <span className="text-sm font-medium text-gray-800">{plan.name}</span>
                    {!plan.isActive && <span className="px-2 py-0.5 ml-auto text-xs text-gray-600 bg-gray-100 rounded-full">Archived</span>}
                  </label>
                ))
              )}
            </div>
          )}
          <div className="pt-1">
            <Toggle
              id="coupon-alacarte"
              checked={form.alacarte}
              onChange={set("alacarte")}
              label="À la carte orders"
              hint="The discount comes off the items only, never the delivery fee."
            />
          </div>
        </Section>

        <Section title="Who can use it">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {AUDIENCE_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex gap-3 items-start p-3 rounded-lg border cursor-pointer ${
                  form.audience === option.value ? "border-theme-color-1 bg-green-50" : "border-gray-200 hover:border-theme-color-1"
                }`}
              >
                <input
                  type="radio"
                  name="coupon-audience"
                  checked={form.audience === option.value}
                  onChange={() => set("audience")(option.value)}
                  className="mt-0.5 w-4 h-4 accent-green-700"
                />
                <span>
                  <span className="block text-sm font-semibold text-gray-800">{option.label}</span>
                  <span className="block text-xs text-gray-500">{option.hint}</span>
                </span>
              </label>
            ))}
          </div>
          {form.audience === "selected" && <CustomerPicker selected={form.customers} onChange={set("customers")} />}
        </Section>

        <Section title="Limits and dates">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Total uses" htmlFor="coupon-total" hint="Leave empty for no limit.">
              <input id="coupon-total" type="number" inputMode="numeric" min={1} step={1} value={form.totalLimit} onChange={setFromEvent("totalLimit")} className={inputClass} />
            </Field>
            <Field label="Uses per customer" htmlFor="coupon-per" hint="Leave empty for no limit.">
              <input id="coupon-per" type="number" inputMode="numeric" min={1} step={1} value={form.perCustomerLimit} onChange={setFromEvent("perCustomerLimit")} className={inputClass} />
            </Field>
            <Field label="Starts" htmlFor="coupon-start">
              <input id="coupon-start" type="date" value={form.startDate} onChange={setFromEvent("startDate")} className={inputClass} required />
            </Field>
            <Field label="Ends (optional)" htmlFor="coupon-end" hint="Works until the end of this day. Leave empty for no end date.">
              <input id="coupon-end" type="date" value={form.endDate} min={form.startDate || undefined} onChange={setFromEvent("endDate")} className={inputClass} />
            </Field>
          </div>
        </Section>

        <Section title="Visibility">
          <Toggle
            id="coupon-offers"
            checked={form.showInOffers}
            onChange={set("showInOffers")}
            label="Show in available offers"
            hint="Customers who can use it see it at checkout. Turn off for codes you share privately."
          />
          <Toggle id="coupon-active" checked={form.isActive} onChange={set("isActive")} label="Active" hint="Turn off to keep the coupon paused." />
        </Section>

        {message && <p className="p-3 text-sm text-red-700 bg-red-50 rounded-lg">{message}</p>}

        <div className="flex flex-wrap gap-2 justify-end">
          <Link
            to={couponId ? `/dashboard/coupons/${couponId}` : "/dashboard/coupons"}
            className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
          >
            Cancel
          </Link>
          <button type="submit" disabled={isSaving} className="px-5 py-2 text-sm font-semibold text-white rounded-lg bg-[#2E7D4F] hover:bg-black disabled:opacity-50">
            {isSaving ? "Saving..." : couponId ? "Save changes" : "Create coupon"}
          </button>
        </div>
      </div>

      <div className="lg:sticky lg:top-6">
        <Preview form={form} />
      </div>
    </form>
  );
};

export const CouponForm = () => {
  const { couponId } = useParams();
  const location = useLocation();
  const { data, isLoading, isError, error } = useAdminCoupon(couponId);
  const duplicate = !couponId ? location.state?.duplicateOf : null;

  const heading = couponId ? (data ? `Edit ${data.coupon.code}` : "Edit coupon") : duplicate ? `Duplicate ${duplicate.code}` : "New coupon";

  let body;
  if (couponId && isLoading) body = <p className="py-10 text-center text-gray-500">Loading coupon...</p>;
  else if (couponId && isError) body = <p className="text-sm text-red-600">{errorText(error, "Could not load this coupon.")}</p>;
  else if (couponId) body = <CouponFormBody key={couponId} couponId={couponId} uses={data.coupon.uses} initial={formFromCoupon(data.coupon, data.customers)} />;
  else body = <CouponFormBody key="new" initial={duplicate ? duplicateForm(duplicate, location.state?.customers) : blankForm()} uses={0} />;

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-6 w-full">
          <div>
            <Link
              to={couponId ? `/dashboard/coupons/${couponId}` : "/dashboard/coupons"}
              className="inline-flex gap-1 items-center text-sm font-semibold text-gray-500 hover:text-theme-color-1"
            >
              <ArrowLeft className="w-4 h-4" />
              {couponId ? "Back to coupon" : "All coupons"}
            </Link>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">{heading}</h2>
          </div>
          {body}
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default CouponForm;
