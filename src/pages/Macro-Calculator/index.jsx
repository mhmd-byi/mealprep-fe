import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Helmet } from "react-helmet";
import {
  ArrowDown,
  ArrowRight,
  BicepsFlexed,
  Calculator,
  Check,
  CircleAlert,
  CircleCheck,
  Droplet,
  Dumbbell,
  Flame,
  Footprints,
  House,
  Info,
  Lightbulb,
  Mars,
  Moon,
  Pencil,
  Plus,
  RotateCw,
  Ruler,
  Scale,
  Sofa,
  Star,
  Sun,
  User,
  Utensils,
  Venus,
  Weight,
  Wheat,
} from "lucide-react";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { useDashboard } from "../../components/common/Dashboard/useDashboard";
import { useActiveCarbTypes, useCarbLookup } from "../../carbTypes";
import { useActivePlans } from "../../plans";
import {
  ACTIVITY_LEVELS,
  calculateMacros,
  EMPTY_MACRO_FORM,
  fitNote,
  GOALS,
  HOME_SHARE,
  ketoNote,
  MEAL_SHARE,
  macroProfilePayload,
  parseMacroForm,
  suggestCarbType,
  suggestionSummary,
} from "../../macroCalculator";

const UNIT_OPTIONS = [
  { value: "metric", label: "kg, cm" },
  { value: "imperial", label: "lb, ft" },
];

const GENDER_OPTIONS = [
  { value: "male", label: "Male", icon: Mars },
  { value: "female", label: "Female", icon: Venus },
];

const ACTIVITY_ICONS = { sedentary: Sofa, light: Footprints, moderate: Dumbbell, high: Flame };
const GOAL_ICONS = { lose: ArrowDown, maintain: Scale, gain: BicepsFlexed };

const INPUT_CLASS =
  "block w-full h-[42px] rounded-lg border-0 pl-10 pr-3 text-base text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-theme-color-1 sm:text-sm";
const PLAIN_INPUT_CLASS = INPUT_CLASS.replace("pl-10", "pl-3.5");

const calculateFrom = (form) => {
  const parsed = parseMacroForm(form);
  return parsed.error ? null : { input: parsed.value, result: calculateMacros(parsed.value) };
};

const percent = (value) => Math.round(value * 100);
const share = (calories, total) => (total > 0 ? Math.round((calories / total) * 100) : 0);
const kcal = (value) => value.toLocaleString("en-IN");

const planPrice = (plans) => {
  const monthly = plans.find((plan) => plan.period === "Monthly");
  if (monthly) return `₹${kcal(monthly.price)} / month`;
  const cheapest = [...plans].sort((a, b) => a.price - b.price)[0];
  if (!cheapest) return "";
  return `₹${kcal(cheapest.price)}${cheapest.period === "Weekly" ? " / week" : ""}`;
};

const Section = ({ label, action, children, className = "" }) => (
  <div className={`space-y-1.5 ${className}`}>
    <div className="flex gap-1.5 items-center">
      <p className="text-sm font-semibold text-gray-900">{label}</p>
      {action}
    </div>
    {children}
  </div>
);

const Segmented = ({ options, value, onChange, tone }) => (
  <div className="flex gap-2">
    {options.map((option) => {
      const active = option.value === value;
      const solid = tone === "solid";
      const Icon = active && solid ? Check : option.icon;
      const look = active
        ? solid
          ? "text-white bg-theme-color-1 border-theme-color-1"
          : "text-theme-color-1 bg-green-50 border-theme-color-1"
        : "text-gray-700 bg-gray-50 border-gray-200 hover:border-theme-color-1";
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(option.value)}
          className={`flex flex-1 gap-1.5 justify-center items-center h-[42px] text-sm font-semibold rounded-lg border-[1.5px] transition-colors ${look}`}
        >
          {Icon && <Icon className="w-4 h-4" />}
          {option.label}
        </button>
      );
    })}
  </div>
);

const ChoiceCard = ({ icon: Icon, label, description, active, onClick }) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`relative flex flex-col gap-1 items-center px-1.5 py-2.5 min-w-0 text-center rounded-xl border-[1.5px] transition-colors ${
      active ? "bg-green-50 border-theme-color-1" : "bg-white border-gray-200 hover:border-theme-color-1"
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? "text-theme-color-1" : "text-gray-600"}`} />
    <span className="text-xs font-semibold leading-4 text-gray-900">{label}</span>
    {description && <span className="text-[11px] leading-4 text-gray-500">{description}</span>}
    {active && (
      <span className="flex absolute -top-2 -right-1.5 justify-center items-center w-5 h-5 text-white rounded-full border-2 border-white bg-theme-color-1">
        <Check className="w-3 h-3" strokeWidth={3} />
      </span>
    )}
  </button>
);

const IconInput = ({ icon: Icon, className = INPUT_CLASS, ...props }) => (
  <div className="relative">
    {Icon && <Icon className="absolute left-3 top-1/2 w-4 h-4 text-gray-400 -translate-y-1/2 pointer-events-none" />}
    <input {...props} className={className} />
  </div>
);

const Gauge = () => (
  <div className="flex flex-col flex-shrink-0 items-center">
    <svg width="64" height="40" viewBox="0 0 64 40" aria-hidden="true">
      <path d="M7 36 A25 25 0 0 1 57 36" stroke="#bbf7d0" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M7 36 A25 25 0 0 1 44 14" stroke="currentColor" className="text-theme-color-1" strokeWidth="6" strokeLinecap="round" fill="none" />
      <line x1="32" y1="36" x2="43" y2="22" stroke="#1f2937" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="36" r="4" fill="#1f2937" />
    </svg>
    <span className="text-[11px] font-semibold leading-4 text-theme-color-1">kcal</span>
  </div>
);

const MACRO_COLORS = { protein: "#2C7A4B", carbs: "#f59e0b", fat: "#a855f7" };

const CalorieRing = ({ result }) => {
  const size = 112;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const parts = [
    { key: "protein", calories: result.protein * 4, color: MACRO_COLORS.protein },
    { key: "carbs", calories: result.carbs * 4, color: MACRO_COLORS.carbs },
    { key: "fat", calories: result.fat * 9, color: MACRO_COLORS.fat },
  ];
  const total = parts.reduce((sum, part) => sum + part.calories, 0) || 1;
  let offset = 0;
  const arcs = parts.map((part) => {
    const length = (part.calories / total) * circumference;
    const arc = { ...part, dash: Math.max(0, length - 3), offset };
    offset += length;
    return arc;
  });

  return (
    <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#f3f4f6" strokeWidth={stroke} fill="none" />
        {arcs.map((arc) => (
          <circle
            key={arc.key}
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={arc.color}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={`${arc.dash} ${circumference - arc.dash}`}
            strokeDashoffset={-arc.offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ))}
      </svg>
      <div className="flex absolute inset-0 flex-col justify-center items-center">
        <span className="text-xl font-bold leading-7 text-gray-900">{kcal(result.calories)}</span>
        <span className="text-[11px] leading-4 text-gray-500">kcal/day</span>
      </div>
    </div>
  );
};

const MacroStat = ({ icon: Icon, label, grams, pct, iconClass }) => (
  <div className="flex flex-col flex-1 gap-px items-center min-w-0">
    <span className={`flex justify-center items-center mb-0.5 w-8 h-8 rounded-lg ${iconClass}`}>
      <Icon className="w-4 h-4" />
    </span>
    <span className="text-[11px] leading-4 text-gray-600">{label}</span>
    <span className="text-base font-bold text-gray-900">{grams} g</span>
    <span className="text-[11px] leading-4 text-gray-500">({pct}%)</span>
  </div>
);

const MealCard = ({ icon: Icon, iconClass, label, meal }) => (
  <div className="flex-1 p-2.5 min-w-0 bg-white rounded-xl border border-gray-200">
    <p className="flex gap-1.5 items-center text-sm font-semibold text-gray-900">
      <Icon className={`w-4 h-4 flex-shrink-0 ${iconClass}`} />
      {label} <span className="font-normal text-gray-500">({percent(MEAL_SHARE)}%)</span>
    </p>
    <p className="text-xl font-bold text-gray-900">
      {kcal(meal.calories)} <span className="text-sm font-semibold text-gray-500">kcal</span>
    </p>
    <p className="flex flex-wrap gap-x-2 text-[11px] leading-4 text-gray-600">
      <span>
        Protein <b className="text-gray-900">{meal.protein} g</b>
      </span>
      <span>
        Carbs <b className="text-gray-900">{meal.carbs} g</b>
      </span>
      <span>
        Fat <b className="text-gray-900">{meal.fat} g</b>
      </span>
    </p>
  </div>
);

const savedFormOf = (saved) => (saved?.form ? { ...EMPTY_MACRO_FORM, ...saved.form } : null);

const MacroCalculator = () => {
  const { userDetails, setUserDetails, isLoading } = useDashboard();

  return (
    <DashboardLayoutComponent>
      <Helmet>
        <title>Macro Calculator | Mealprep</title>
      </Helmet>
      {isLoading ? (
        <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
          <div className="mx-auto max-w-3xl">
            <Hero results={false} />
          </div>
        </div>
      ) : (
        <MacroCalculatorContent
          saved={userDetails.macroProfile}
          onSaved={(macroProfile) => setUserDetails((previous) => ({ ...previous, macroProfile }))}
        />
      )}
    </DashboardLayoutComponent>
  );
};

const Hero = ({ results }) => (
  <div className="flex gap-3 items-center p-3.5 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-100 sm:p-5">
    <div className="flex flex-shrink-0 justify-center items-center w-11 h-11 bg-white rounded-xl border border-green-200 text-theme-color-1">
      <Calculator className="w-[22px] h-[22px]" />
    </div>
    <div className="flex-1 min-w-0">
      <h2 className="text-xl font-bold text-gray-900">Macro Calculator</h2>
      <p className="text-sm text-gray-600">
        {results ? "Your personalised nutrition plan, based on your details." : "Find your daily calories and macros based on your goal."}
      </p>
    </div>
    <Gauge />
  </div>
);

const MacroCalculatorContent = ({ saved, onSaved }) => {
  const { data: carbTypes = [] } = useActiveCarbTypes();
  const { data: plans = [] } = useActivePlans();
  const carbs = useCarbLookup();
  const [form, setForm] = useState(() => savedFormOf(saved) || EMPTY_MACRO_FORM);
  const [error, setError] = useState("");
  const [calculated, setCalculated] = useState(() => {
    const savedForm = savedFormOf(saved);
    return savedForm ? calculateFrom(savedForm) : null;
  });
  const [view, setView] = useState(() => (calculated ? "results" : "form"));
  const [saveState, setSaveState] = useState("saved");
  const [activityHelp, setActivityHelp] = useState(false);
  const topRef = useRef(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [view]);

  const persist = async (savedForm, next) => {
    const userId = sessionStorage.getItem("userId");
    if (!userId) return;
    const match = suggestCarbType(carbTypes, next.result.perMeal.calories, next.input.followsKeto, next.input.goal.value);
    setSaveState("saving");
    try {
      const response = await axios.put(
        `${process.env.REACT_APP_API_URL}user/${userId}/macro-profile`,
        macroProfilePayload(savedForm, next.input, next.result, match ? { slug: match.carbType.slug, name: match.carbType.name } : null),
        { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }
      );
      onSaved(response.data?.macroProfile || null);
      setSaveState("saved");
    } catch (saveError) {
      setSaveState("failed");
      toast.error(saveError.response?.data?.message || "Could not save your macro targets. Please try again.");
    }
  };

  const update = (patch) => {
    setForm((previous) => ({ ...previous, ...patch }));
    setError("");
  };

  const changeUnits = (units) => {
    if (units !== form.units) update({ units, weight: "", heightCm: "", heightFt: "", heightIn: "" });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsed = parseMacroForm(form);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }
    const next = { input: parsed.value, result: calculateMacros(parsed.value) };
    setCalculated(next);
    setView("results");
    persist(form, next);
  };

  const result = calculated?.result;
  const followsKeto = Boolean(calculated?.input.followsKeto);
  const suggestion = result ? suggestCarbType(carbTypes, result.perMeal.calories, followsKeto, calculated.input.goal.value) : null;
  const notes = result && suggestion ? [ketoNote(suggestion), fitNote(result.perMeal.calories, suggestion)].filter(Boolean) : [];
  const imperial = form.units === "imperial";
  const price = planPrice(plans);
  const showResults = view === "results" && result;

  const bullets = suggestion
    ? [
        `About ${suggestion.kcal} kcal per meal`,
        suggestion.protein !== null ? `${suggestion.protein} g protein per meal` : "",
        followsKeto && !suggestion.noLowCarbBox ? "Low-carb meal box" : "",
        suggestion.matchesGoal ? `Suits your goal: ${calculated.input.goal.label.toLowerCase()}` : "",
      ].filter(Boolean)
    : [];

  return (
    <>
      <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
        <div ref={topRef} className="mx-auto space-y-3 max-w-3xl scroll-mt-4 sm:space-y-5">
          <Hero results={Boolean(showResults)} />

          {showResults ? (
            <>
              <div className="flex gap-3 items-center px-3.5 py-3 bg-white rounded-2xl border border-gray-100 shadow-sm">
                {saveState === "saving" ? (
                  <span className="flex flex-shrink-0 justify-center items-center w-9 h-9 bg-white rounded-full border-[3px] border-gray-100">
                    <span className="w-4 h-4 rounded-full border-2 animate-spin border-theme-color-1 border-t-transparent" />
                  </span>
                ) : saveState === "failed" ? (
                  <span className="flex flex-shrink-0 justify-center items-center w-9 h-9 text-white bg-red-500 rounded-full border-[3px] border-red-100">
                    <CircleAlert className="w-5 h-5" />
                  </span>
                ) : (
                  <span className="flex flex-shrink-0 justify-center items-center w-9 h-9 text-white rounded-full border-[3px] border-green-100 bg-theme-color-1">
                    <CircleCheck className="w-5 h-5" />
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-900">
                    {saveState === "saving" ? "Saving your details..." : saveState === "failed" ? "Not saved yet" : "Your details are saved"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {saveState === "failed" ? "Check your internet and try again" : "You can update them anytime"}
                  </p>
                </div>
                {saveState === "failed" ? (
                  <button
                    type="button"
                    onClick={() => persist(form, calculated)}
                    className="flex gap-1.5 items-center px-3.5 py-1.5 text-sm font-semibold text-gray-700 bg-white rounded-full border border-gray-300 hover:bg-gray-50"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    Retry
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setView("form")}
                    className="flex gap-1.5 items-center px-3.5 py-1.5 text-sm font-semibold text-gray-700 bg-white rounded-full border border-gray-300 hover:bg-gray-50"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
              </div>

              <div className="flex gap-3 items-center p-3.5 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-5">
                <CalorieRing result={result} />
                <div className="flex-1 space-y-2 min-w-0">
                  <p className="text-sm font-bold text-gray-900">Daily Macro Targets</p>
                  <div className="flex divide-x divide-gray-100">
                    <MacroStat
                      icon={Dumbbell}
                      label="Protein"
                      grams={result.protein}
                      pct={share(result.protein * 4, result.calories)}
                      iconClass="bg-green-50 text-theme-color-1"
                    />
                    <MacroStat
                      icon={Wheat}
                      label="Carbs"
                      grams={result.carbs}
                      pct={share(result.carbs * 4, result.calories)}
                      iconClass="bg-amber-50 text-amber-600"
                    />
                    <MacroStat
                      icon={Droplet}
                      label="Fat"
                      grams={result.fat}
                      pct={share(result.fat * 9, result.calories)}
                      iconClass="bg-purple-50 text-purple-600"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3.5 space-y-3 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-5">
                <p className="text-base font-bold text-gray-900">Meal Distribution Plan</p>
                <div className="flex overflow-hidden relative rounded-xl">
                  <div className="flex flex-col flex-1 gap-0.5 items-center px-2.5 py-3 text-center bg-emerald-50">
                    <House className="w-[22px] h-[22px] text-theme-color-1" />
                    <p className="text-xs font-semibold text-gray-900">At Home ({percent(HOME_SHARE)}%)</p>
                    <p className="text-lg font-bold text-gray-900">~ {kcal(result.homeCalories)} kcal</p>
                    <p className="text-[11px] leading-4 text-gray-600">Breakfast + Snack</p>
                  </div>
                  <div className="flex flex-col flex-1 gap-0.5 items-center px-2.5 py-3 text-center bg-green-100">
                    <Utensils className="w-[22px] h-[22px] text-theme-color-1" />
                    <p className="text-xs font-semibold text-gray-900">Our Meals ({percent(MEAL_SHARE * 2)}%)</p>
                    <p className="text-lg font-bold text-gray-900">~ {kcal(result.ourMealsCalories)} kcal</p>
                    <p className="text-[11px] leading-4 text-gray-600">Lunch + Dinner</p>
                  </div>
                  <span className="flex absolute top-1/2 left-1/2 justify-center items-center w-7 h-7 text-gray-700 bg-white rounded-full shadow-md -translate-x-1/2 -translate-y-1/2">
                    <Plus className="w-3.5 h-3.5" strokeWidth={3} />
                  </span>
                </div>
                <div className="flex gap-2.5">
                  <MealCard icon={Sun} iconClass="text-amber-500" label="Lunch" meal={result.perMeal} />
                  <MealCard icon={Moon} iconClass="text-indigo-500" label="Dinner" meal={result.perMeal} />
                </div>
                <div className="flex gap-2.5 items-center p-2.5 text-xs text-gray-700 bg-amber-50 rounded-xl border border-amber-100">
                  <Lightbulb className="flex-shrink-0 w-[18px] h-[18px] text-amber-600" />
                  <p>
                    Our lunch and dinner give you about {percent(MEAL_SHARE * 2)}% of your daily calories and macros. The other{" "}
                    {percent(HOME_SHARE)}% comes from your breakfast and snacks at home.
                  </p>
                </div>
              </div>

              {suggestion ? (
                <div className="p-3.5 space-y-2 bg-gradient-to-br from-green-50 to-green-100 rounded-2xl border border-green-200 sm:p-5">
                  <span className="inline-flex gap-1.5 items-center px-2.5 py-1 text-xs font-semibold text-white rounded-full bg-theme-color-1">
                    <Star className="w-3 h-3" fill="currentColor" />
                    Recommended for you
                  </span>
                  <p className="text-lg font-bold text-gray-900">{suggestion.carbType.name}</p>
                  {carbs.description(suggestion.carbType.slug) && (
                    <p className="text-sm text-gray-600">{carbs.description(suggestion.carbType.slug)}</p>
                  )}
                  <ul className="space-y-1">
                    {bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-1.5 items-center text-sm text-gray-700">
                        <CircleCheck className="flex-shrink-0 w-4 h-4 text-white" fill="#2C7A4B" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-gray-600">{suggestionSummary(result.perMeal.calories, suggestion, followsKeto)}</p>
                  {notes.map((note) => (
                    <p key={note} className="text-xs text-amber-800">
                      {note}
                    </p>
                  ))}
                  <div className="flex gap-3 items-center p-2.5 mt-1 bg-white rounded-xl">
                    <div className="flex-1 min-w-0">
                      {price && (
                        <>
                          <p className="text-xs text-gray-600">From</p>
                          <p className="text-base font-bold text-gray-900">{price}</p>
                        </>
                      )}
                    </div>
                    <Link
                      to="/dashboard/plans"
                      className="flex flex-shrink-0 gap-1.5 items-center px-4 py-2.5 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:opacity-90"
                    >
                      Choose Plan
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 text-sm text-gray-600 bg-white rounded-2xl border border-gray-100">
                  We couldn't match a meal box right now. Please check the plans page for the options.
                </div>
              )}

              <button
                type="button"
                onClick={() => setView("form")}
                className="flex gap-2.5 justify-center items-center py-3 w-full text-base font-semibold text-gray-900 bg-white rounded-2xl border border-gray-200 shadow-sm hover:bg-gray-50"
              >
                <RotateCw className="w-[18px] h-[18px]" />
                Recalculate Macros
              </button>

              <p className="flex gap-2 items-start text-xs text-gray-500">
                <Info className="flex-shrink-0 mt-0.5 w-3.5 h-3.5" />
                These are estimates, not medical advice. Recalculate every 4–6 weeks or when your weight changes. If you are
                pregnant or have a medical condition, check with your doctor first.
              </p>
            </>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-3.5 space-y-3 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-5 sm:space-y-4"
            >
              <Section label="Units">
                <Segmented tone="solid" options={UNIT_OPTIONS} value={form.units} onChange={changeUnits} />
              </Section>
              <Section label="Gender">
                <Segmented tone="soft" options={GENDER_OPTIONS} value={form.gender} onChange={(gender) => update({ gender })} />
              </Section>

              <div className="grid grid-cols-2 gap-2.5">
                <Section label="Age (years)">
                  <IconInput
                    icon={User}
                    type="number"
                    inputMode="numeric"
                    value={form.age}
                    onChange={(event) => update({ age: event.target.value })}
                    placeholder="30"
                  />
                </Section>
                <Section label={`Weight (${imperial ? "lb" : "kg"})`}>
                  <IconInput
                    icon={Weight}
                    type="number"
                    inputMode="decimal"
                    value={form.weight}
                    onChange={(event) => update({ weight: event.target.value })}
                    placeholder={imperial ? "150" : "68"}
                  />
                </Section>
              </div>

              {imperial ? (
                <Section label="Height (ft, in)">
                  <div className="grid grid-cols-2 gap-2.5">
                    <IconInput
                      icon={Ruler}
                      type="number"
                      inputMode="numeric"
                      value={form.heightFt}
                      onChange={(event) => update({ heightFt: event.target.value })}
                      placeholder="5 ft"
                    />
                    <IconInput
                      className={PLAIN_INPUT_CLASS}
                      type="number"
                      inputMode="numeric"
                      value={form.heightIn}
                      onChange={(event) => update({ heightIn: event.target.value })}
                      placeholder="7 in"
                    />
                  </div>
                </Section>
              ) : (
                <Section label="Height (cm)">
                  <IconInput
                    icon={Ruler}
                    type="number"
                    inputMode="decimal"
                    value={form.heightCm}
                    onChange={(event) => update({ heightCm: event.target.value })}
                    placeholder="170"
                  />
                </Section>
              )}

              <Section
                label="Activity Level"
                action={
                  <button
                    type="button"
                    aria-label="About activity levels"
                    aria-expanded={activityHelp}
                    onClick={() => setActivityHelp((current) => !current)}
                    className={activityHelp ? "text-theme-color-1" : "text-gray-500"}
                  >
                    <Info className="w-4 h-4" />
                  </button>
                }
              >
                {activityHelp && (
                  <p className="text-xs text-gray-600">
                    Pick the level that matches a normal week for you, counting both your work and your exercise.
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2 pt-1.5 pr-1 min-[370px]:grid-cols-4">
                  {ACTIVITY_LEVELS.map((level) => (
                    <ChoiceCard
                      key={level.value}
                      icon={ACTIVITY_ICONS[level.value] || Dumbbell}
                      label={level.label}
                      description={level.description}
                      active={form.activity === level.value}
                      onClick={() => update({ activity: level.value })}
                    />
                  ))}
                </div>
              </Section>

              <Section label="Your Goal">
                <div className="grid grid-cols-3 gap-2 pt-1.5 pr-1">
                  {GOALS.map((goal) => (
                    <ChoiceCard
                      key={goal.value}
                      icon={GOAL_ICONS[goal.value] || Scale}
                      label={goal.label}
                      active={form.goal === goal.value}
                      onClick={() => update({ goal: goal.value })}
                    />
                  ))}
                </div>
              </Section>

              <label className="flex gap-2.5 items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.followsKeto}
                  onChange={(event) => update({ followsKeto: event.target.checked })}
                  className="w-5 h-5 rounded-md border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
                />
                <span className="text-sm text-gray-700">I follow a keto or very low-carb diet</span>
              </label>

              {error && <div className="px-4 py-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">{error}</div>}

              <button
                type="submit"
                className="flex gap-2.5 justify-center items-center py-3.5 w-full text-base font-semibold text-white bg-gradient-to-r rounded-full shadow-[0_6px_14px_rgba(44,122,75,0.3)] from-[#3C9B62] via-theme-color-1 to-[#1F5E39] hover:opacity-95"
              >
                <Calculator className="w-5 h-5" />
                Calculate Macros
                <ArrowRight className="w-[18px] h-[18px]" />
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default MacroCalculator;
