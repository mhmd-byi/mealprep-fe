import axios from "axios";
import { ACTIVITY_LEVELS, GOALS } from "../../../macroCalculator";
import { downloadCSV } from "../Finance-Dashboard/exportCsv";

const HEADERS = [
  "Name",
  "Email",
  "Mobile",
  "Current Plan",
  "Gender",
  "Age",
  "Weight (kg)",
  "Height (cm)",
  "Activity Level",
  "Goal",
  "Keto / Low-carb",
  "Daily Calories (kcal)",
  "Daily Protein (g)",
  "Daily Carbs (g)",
  "Daily Fat (g)",
  "Per Meal Calories (kcal)",
  "Per Meal Protein (g)",
  "Per Meal Carbs (g)",
  "Per Meal Fat (g)",
  "Home Meals Calories (kcal)",
  "Suggested Meal Box",
  "Saved On",
];

const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const genderLabel = (gender) => (gender === "male" ? "Male" : gender === "female" ? "Female" : "");

const savedOn = (value) => {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString("en-GB") : "";
};

export const customersWithMacros = (users = []) => users.filter((user) => user.macroProfile?.calories);

export const buildMacrosCSV = (users) => {
  const rows = customersWithMacros(users).map((user) => {
    const macro = user.macroProfile;
    const form = macro.form || {};
    const subscriptions = user.subscriptions || [];
    return [
      `${user.firstName || ""} ${user.lastName || ""}`.trim(),
      user.email,
      user.mobile,
      subscriptions[subscriptions.length - 1]?.plan || "No plan",
      genderLabel(form.gender),
      macro.age,
      macro.weightKg,
      macro.heightCm,
      ACTIVITY_LEVELS.find((level) => level.value === form.activity)?.label || "",
      GOALS.find((goal) => goal.value === form.goal)?.label || "",
      form.followsKeto ? "Yes" : "No",
      macro.calories,
      macro.protein,
      macro.carbs,
      macro.fat,
      macro.mealCalories,
      macro.mealProtein,
      macro.mealCarbs,
      macro.mealFat,
      macro.homeCalories,
      macro.carbTypeName,
      savedOn(macro.savedAt),
    ];
  });
  return [HEADERS, ...rows].map((row) => row.map(cell).join(",")).join("\n");
};

export const exportCustomerMacros = async () => {
  const response = await axios.get(`${process.env.REACT_APP_API_URL}user/all`, {
    headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` },
  });
  const users = Array.isArray(response.data) ? response.data : [];
  const count = customersWithMacros(users).length;
  if (count > 0) {
    downloadCSV(`\uFEFF${buildMacrosCSV(users)}`, `customer-macros-${new Date().toISOString().slice(0, 10)}.csv`);
  }
  return count;
};
