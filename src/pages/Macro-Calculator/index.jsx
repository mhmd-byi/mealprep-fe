import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { ArrowRight, Calculator, Info, Sparkles } from "lucide-react";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { useActiveCarbTypes, useCarbLookup } from "../../carbTypes";
import {
  ACTIVITY_LEVELS,
  calculateMacros,
  EMPTY_MACRO_FORM,
  fitNote,
  GOALS,
  ketoNote,
  MEALS_PER_DAY,
  parseMacroForm,
  suggestCarbType,
  suggestionSummary,
} from "../../macroCalculator";

const inputClass =
  "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";

const UNIT_OPTIONS = [
  { value: "metric", label: "kg, cm" },
  { value: "imperial", label: "lb, ft" },
];

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
];

const Segmented = ({ options, value, onChange }) => (
  <div className="flex gap-2">
    {options.map((option) => (
      <button
        key={option.value}
        type="button"
        onClick={() => onChange(option.value)}
        className={`flex-1 px-3 py-2 text-sm font-semibold rounded-lg border transition-colors ${
          value === option.value
            ? "text-white bg-theme-color-1 border-theme-color-1"
            : "text-gray-700 bg-white border-gray-300 hover:border-theme-color-1"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

const Field = ({ label, children }) => (
  <div>
    <label className="block mb-1 text-sm font-medium text-gray-700">{label}</label>
    {children}
  </div>
);

const MacroTile = ({ label, grams, calories, total, tone }) => (
  <div className={`p-3 rounded-xl ${tone}`}>
    <p className="text-xs font-medium text-gray-600">{label}</p>
    <p className="text-xl font-bold text-gray-900">{grams} g</p>
    <p className="text-xs text-gray-500">{total > 0 ? Math.round((calories / total) * 100) : 0}% of calories</p>
  </div>
);

const MacroCalculator = () => {
  const { data: carbTypes = [] } = useActiveCarbTypes();
  const carbs = useCarbLookup();
  const [form, setForm] = useState(EMPTY_MACRO_FORM);
  const [error, setError] = useState("");
  const [calculated, setCalculated] = useState(null);
  const resultRef = useRef(null);

  useEffect(() => {
    if (calculated) resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [calculated]);

  const update = (patch) => {
    setForm((previous) => ({ ...previous, ...patch }));
    setCalculated(null);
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
    setCalculated({ input: parsed.value, result: calculateMacros(parsed.value) });
  };

  const result = calculated?.result;
  const followsKeto = Boolean(calculated?.input.followsKeto);
  const suggestion = result ? suggestCarbType(carbTypes, result.perMeal.calories, followsKeto, calculated.input.goal.value) : null;
  const notes = result && suggestion ? [ketoNote(suggestion), fitNote(result.perMeal.calories, suggestion)].filter(Boolean) : [];
  const imperial = form.units === "imperial";

  return (
    <DashboardLayoutComponent>
      <Helmet>
        <title>Macro Calculator | Mealprep</title>
      </Helmet>
      <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-3 sm:space-y-6 max-w-4xl">
          <div>
            <p className="text-xs text-gray-500 sm:text-sm">Dashboard &rsaquo; Macro Calculator</p>
            <h2 className="text-[22px] leading-7 font-bold text-gray-900 sm:text-2xl">Macro Calculator</h2>
            <p className="text-sm text-gray-500">
              Find your daily calories and macros, and the carb type that fits you best.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="grid grid-cols-1 gap-3.5 sm:gap-5 sm:grid-cols-2">
              <Field label="Units">
                <Segmented options={UNIT_OPTIONS} value={form.units} onChange={changeUnits} />
              </Field>
              <Field label="Gender">
                <Segmented options={GENDER_OPTIONS} value={form.gender} onChange={(gender) => update({ gender })} />
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:gap-5 sm:grid-cols-3">
              <Field label="Age (years)">
                <input
                  type="number"
                  inputMode="numeric"
                  className={inputClass}
                  value={form.age}
                  onChange={(event) => update({ age: event.target.value })}
                  placeholder="30"
                />
              </Field>
              <Field label={`Weight (${imperial ? "lb" : "kg"})`}>
                <input
                  type="number"
                  inputMode="decimal"
                  className={inputClass}
                  value={form.weight}
                  onChange={(event) => update({ weight: event.target.value })}
                  placeholder={imperial ? "150" : "68"}
                />
              </Field>
              {imperial ? (
                <Field label="Height (ft, in)">
                  <div className="flex gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      className={inputClass}
                      value={form.heightFt}
                      onChange={(event) => update({ heightFt: event.target.value })}
                      placeholder="5 ft"
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      className={inputClass}
                      value={form.heightIn}
                      onChange={(event) => update({ heightIn: event.target.value })}
                      placeholder="7 in"
                    />
                  </div>
                </Field>
              ) : (
                <Field label="Height (cm)">
                  <input
                    type="number"
                    inputMode="decimal"
                    className={inputClass}
                    value={form.heightCm}
                    onChange={(event) => update({ heightCm: event.target.value })}
                    placeholder="170"
                  />
                </Field>
              )}
            </div>

            <Field label="How active are you?">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ACTIVITY_LEVELS.map((level) => (
                  <button
                    key={level.value}
                    type="button"
                    onClick={() => update({ activity: level.value })}
                    className={`p-3 text-left rounded-xl border transition-colors ${
                      form.activity === level.value
                        ? "bg-green-50 border-theme-color-1 ring-1 ring-theme-color-1"
                        : "bg-white border-gray-200 hover:border-theme-color-1"
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-900">{level.label}</p>
                    <p className="text-xs text-gray-500">{level.description}</p>
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Your goal">
              <Segmented options={GOALS} value={form.goal} onChange={(goal) => update({ goal })} />
            </Field>

            <label className="flex gap-3 items-center p-3 bg-gray-50 rounded-xl border border-gray-100 cursor-pointer">
              <input
                type="checkbox"
                checked={form.followsKeto}
                onChange={(event) => update({ followsKeto: event.target.checked })}
                className="w-4 h-4 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
              />
              <span className="text-sm text-gray-700">I follow a keto or very low-carb diet</span>
            </label>

            {error && (
              <div className="px-4 py-3 text-sm text-red-700 bg-red-50 rounded-lg border border-red-200">{error}</div>
            )}

            <button
              type="submit"
              className="flex gap-2 justify-center items-center px-5 py-3 w-full text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black"
            >
              <Calculator className="w-4 h-4" />
              Calculate
            </button>
          </form>

          {result && (
            <div ref={resultRef} className="space-y-4 scroll-mt-4">
              <div className="p-3.5 sm:p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-sm font-medium text-gray-500">Your daily target</p>
                <p className="text-3xl font-bold text-gray-900">
                  {result.calories.toLocaleString("en-IN")} <span className="text-base font-semibold text-gray-500">kcal a day</span>
                </p>
                <div className="grid grid-cols-3 gap-3 mt-4">
                  <MacroTile label="Protein" grams={result.protein} calories={result.protein * 4} total={result.calories} tone="bg-green-50" />
                  <MacroTile label="Carbs" grams={result.carbs} calories={result.carbs * 4} total={result.calories} tone="bg-amber-50" />
                  <MacroTile label="Fat" grams={result.fat} calories={result.fat * 9} total={result.calories} tone="bg-blue-50" />
                </div>
                <p className="mt-4 text-sm text-gray-600">
                  Each meal (1 of {MEALS_PER_DAY} a day): about <span className="font-semibold">{result.perMeal.calories} kcal</span> ·{" "}
                  {result.perMeal.protein} g protein · {result.perMeal.carbs} g carbs · {result.perMeal.fat} g fat
                </p>
              </div>

              {suggestion ? (
                <div className="p-3.5 sm:p-5 bg-green-50 rounded-2xl border border-green-200">
                  <p className="flex gap-1.5 items-center text-xs font-semibold tracking-wide uppercase text-theme-color-1">
                    <Sparkles className="w-4 h-4" />
                    Suggested carb type
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">{suggestion.carbType.name}</p>
                  {carbs.description(suggestion.carbType.slug) && (
                    <p className="mt-1 text-sm text-gray-600">{carbs.description(suggestion.carbType.slug)}</p>
                  )}
                  {carbs.nutritionLine(suggestion.carbType.slug) && (
                    <p className="mt-1 text-xs text-gray-500">{carbs.nutritionLine(suggestion.carbType.slug)} (per meal)</p>
                  )}
                  <p className="mt-3 text-sm text-gray-700">{suggestionSummary(result.perMeal.calories, suggestion, followsKeto)}</p>
                  {notes.map((note) => (
                    <p key={note} className="mt-2 text-sm text-amber-800">
                      {note}
                    </p>
                  ))}
                  <Link
                    to="/dashboard/plans"
                    className="inline-flex gap-2 items-center px-4 py-2.5 mt-4 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black"
                  >
                    Choose a plan
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="p-3.5 sm:p-5 text-sm text-gray-600 bg-white rounded-2xl border border-gray-100">
                  We couldn't match a carb type right now. Please check the plans page for the options.
                </div>
              )}

              <p className="flex gap-2 items-start text-xs text-gray-500">
                <Info className="flex-shrink-0 mt-0.5 w-4 h-4" />
                These are estimates, not medical advice. Recalculate every 4–6 weeks or when your weight changes. If you are
                pregnant or have a medical condition, check with your doctor first.
              </p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default MacroCalculator;
