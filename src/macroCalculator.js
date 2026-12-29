export const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary", description: "Desk job, little or no exercise", factor: 1.2, proteinPerKg: 1.2 },
  { value: "light", label: "Lightly active", description: "Exercise 1–3 days/week", factor: 1.375, proteinPerKg: 1.4 },
  { value: "moderate", label: "Moderately active", description: "Exercise 3–5 days/week", factor: 1.55, proteinPerKg: 1.6 },
  { value: "high", label: "Very active", description: "Hard exercise 6–7 days/week", factor: 1.725, proteinPerKg: 1.8 },
];

export const GOALS = [
  { value: "lose", label: "Lose weight", calorieFactor: 0.8, proteinBonus: 0.2 },
  { value: "maintain", label: "Maintain weight", calorieFactor: 1, proteinBonus: 0 },
  { value: "gain", label: "Gain muscle", calorieFactor: 1.1, proteinBonus: 0.2 },
];

export const MEAL_SHARE = 0.3;
export const HOME_SHARE = 1 - MEAL_SHARE * 2;

const FAT_SHARE = 0.25;
const KETO_CARB_SHARE = 0.08;
const MAX_PROTEIN_SHARE = 0.4;
const LOW_CARB_SHARE = 0.15;
const MIN_CALORIES = { female: 1200, male: 1500 };
const OBESE_BMI = 30;
const REFERENCE_BMI = 25;
const EXTRA_WEIGHT_SHARE = 0.4;
const KG_PER_LB = 0.45359237;
const CM_PER_INCH = 2.54;

export const EMPTY_MACRO_FORM = {
  units: "metric",
  gender: "",
  age: "",
  weight: "",
  heightCm: "",
  heightFt: "",
  heightIn: "",
  activity: "",
  goal: "lose",
  followsKeto: false,
};

const toNumber = (value) => {
  const number = Number(String(value ?? "").trim());
  return String(value ?? "").trim() && Number.isFinite(number) ? number : NaN;
};

export const parseMacroForm = (form) => {
  if (!form.gender) return { error: "Please choose your gender." };
  const age = toNumber(form.age);
  if (!Number.isInteger(age) || age < 15 || age > 80) return { error: "Please enter an age between 15 and 80." };

  const imperial = form.units === "imperial";
  const weight = toNumber(form.weight);
  const weightKg = imperial ? weight * KG_PER_LB : weight;
  if (!(weightKg >= 30 && weightKg <= 250)) {
    return { error: imperial ? "Please enter a weight between 66 and 550 lb." : "Please enter a weight between 30 and 250 kg." };
  }

  const heightCm = imperial
    ? (toNumber(form.heightFt) * 12 + (String(form.heightIn ?? "").trim() ? toNumber(form.heightIn) : 0)) * CM_PER_INCH
    : toNumber(form.heightCm);
  if (!(heightCm >= 120 && heightCm <= 230)) {
    return { error: imperial ? "Please enter a height between 4 ft and 7 ft 6 in." : "Please enter a height between 120 and 230 cm." };
  }

  const activity = ACTIVITY_LEVELS.find((level) => level.value === form.activity);
  if (!activity) return { error: "Please choose how active you are." };
  const goal = GOALS.find((option) => option.value === form.goal);
  if (!goal) return { error: "Please choose your goal." };

  return { value: { gender: form.gender, age, weightKg, heightCm, activity, goal, followsKeto: Boolean(form.followsKeto) } };
};

export const proteinWeightKg = (weightKg, heightCm) => {
  const heightSquared = (heightCm / 100) ** 2;
  if (weightKg / heightSquared <= OBESE_BMI) return weightKg;
  const referenceKg = REFERENCE_BMI * heightSquared;
  return referenceKg + EXTRA_WEIGHT_SHARE * (weightKg - referenceKg);
};

export const calculateMacros = ({ gender, age, weightKg, heightCm, activity, goal, followsKeto }) => {
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (gender === "male" ? 5 : -161);
  const target = Math.round((bmr * activity.factor * goal.calorieFactor) / 10) * 10;
  const calories = Math.max(MIN_CALORIES[gender] || MIN_CALORIES.female, target);
  const protein = Math.min(
    Math.round(proteinWeightKg(weightKg, heightCm) * (activity.proteinPerKg + goal.proteinBonus)),
    Math.round((calories * MAX_PROTEIN_SHARE) / 4)
  );

  let carbs;
  let fat;
  if (followsKeto) {
    carbs = Math.round((calories * KETO_CARB_SHARE) / 4);
    fat = Math.max(0, Math.round((calories - protein * 4 - carbs * 4) / 9));
  } else {
    fat = Math.round((calories * FAT_SHARE) / 9);
    carbs = Math.max(0, Math.round((calories - protein * 4 - fat * 9) / 4));
  }

  return {
    calories,
    protein,
    carbs,
    fat,
    perMeal: {
      calories: Math.round(calories * MEAL_SHARE),
      protein: Math.round(protein * MEAL_SHARE),
      carbs: Math.round(carbs * MEAL_SHARE),
      fat: Math.round(fat * MEAL_SHARE),
    },
    ourMealsCalories: Math.round(calories * MEAL_SHARE) * 2,
    homeCalories: calories - Math.round(calories * MEAL_SHARE) * 2,
  };
};

const midpoint = (macro) => {
  if (!macro || !Number.isFinite(macro.min)) return null;
  return Number.isFinite(macro.max) ? (macro.min + macro.max) / 2 : macro.min;
};

const suitsGoal = (candidate, goal) => !Array.isArray(candidate.carbType.goals) || candidate.carbType.goals.includes(goal);

const closestByCalories = (pool, perMealCalories) =>
  pool.reduce((best, candidate) =>
    Math.abs(candidate.kcal - perMealCalories) < Math.abs(best.kcal - perMealCalories) ? candidate : best
  );

const lowestCarbShare = (pool) =>
  pool.reduce((best, candidate) => (candidate.carbs / candidate.kcal < best.carbs / best.kcal ? candidate : best));

const firstNonEmpty = (...pools) => pools.find((pool) => pool.length > 0) || [];

export const suggestCarbType = (carbTypes, perMealCalories, followsKeto, goal) => {
  const candidates = (carbTypes || [])
    .map((carbType) => {
      const kcal = midpoint(carbType.nutrition?.kcal);
      if (!kcal) return null;
      const carbs = midpoint(carbType.nutrition?.carbs);
    const protein = midpoint(carbType.nutrition?.protein);
      return {
        carbType,
        kcal: Math.round(kcal),
        carbs: carbs === null ? null : Math.round(carbs),
        protein: protein === null ? null : Math.round(protein),
        lowCarb: carbs !== null && (carbs * 4) / kcal < LOW_CARB_SHARE,
      };
    })
    .filter(Boolean);
  if (candidates.length === 0) return null;

  const forGoal = candidates.filter((candidate) => suitsGoal(candidate, goal));
  const pool = forGoal.length > 0 ? forGoal : candidates;
  const finish = (chosen, noLowCarbBox) => ({ ...chosen, noLowCarbBox, matchesGoal: suitsGoal(chosen, goal) });

  if (followsKeto) {
    const lowCarb = firstNonEmpty(
      pool.filter((candidate) => candidate.lowCarb),
      candidates.filter((candidate) => candidate.lowCarb)
    );
    if (lowCarb.length > 0) return finish(closestByCalories(lowCarb, perMealCalories), false);
    const withCarbs = pool.filter((candidate) => candidate.carbs !== null);
    return finish(withCarbs.length > 0 ? lowestCarbShare(withCarbs) : closestByCalories(pool, perMealCalories), true);
  }

  const regular = firstNonEmpty(
    pool.filter((candidate) => !candidate.lowCarb),
    candidates.filter((candidate) => !candidate.lowCarb),
    pool
  );
  return finish(closestByCalories(regular, perMealCalories), false);
};

export const suggestionSummary = (perMealCalories, suggestion, followsKeto) => {
  const base = `Your meals should be about ${perMealCalories} kcal. This meal box is about ${suggestion.kcal} kcal`;
  if (followsKeto && !suggestion.noLowCarbBox) return `${base}, the closest match among our low-carb meals.`;
  if (!followsKeto && suggestion.matchesGoal) return `${base}, the closest match for your goal.`;
  return `${base}.`;
};

export const ketoNote = (suggestion) => {
  if (!suggestion.noLowCarbBox) return "";
  if (suggestion.carbs === null) return "We don't have a keto meal box right now, so this is the closest match by calories.";
  return `We don't have a keto meal box right now. This is our lowest-carb option, with about ${suggestion.carbs} g carbs per meal, which is more than a keto diet usually allows.`;
};

export const fitNote = (perMealCalories, suggestion) => {
  if (perMealCalories > suggestion.kcal * 1.2) {
    return `Your meals need about ${perMealCalories} kcal, more than this meal box (about ${suggestion.kcal} kcal). Add a healthy snack or an À la carte item to make up the difference.`;
  }
  if (perMealCalories < suggestion.kcal * 0.8) {
    return `This meal box (about ${suggestion.kcal} kcal) is a little more than you need per meal, so keep your other meals lighter.`;
  }
  return "";
};

const tenth = (value) => Math.round(value * 10) / 10;

export const macroProfilePayload = (form, input, result, carbType) => ({
  form,
  age: input.age,
  weightKg: tenth(input.weightKg),
  heightCm: tenth(input.heightCm),
  calories: result.calories,
  protein: result.protein,
  carbs: result.carbs,
  fat: result.fat,
  mealCalories: result.perMeal.calories,
  mealProtein: result.perMeal.protein,
  mealCarbs: result.perMeal.carbs,
  mealFat: result.perMeal.fat,
  homeCalories: result.homeCalories,
  carbTypeSlug: carbType?.slug ?? "",
  carbTypeName: carbType?.name ?? "",
});
