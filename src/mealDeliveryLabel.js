import { buildLabel, loadLabelDesign, printLabels, withLabelTexts } from "./labelDesign";

export const getCoverageCodeFromMealCounts = (meal) => {
  const hasLunch = (meal?.lunchMeals || 0) + (meal?.nextDayLunchMeals || 0) > 0;
  const hasDinner = (meal?.dinnerMeals || 0) + (meal?.nextDayDinnerMeals || 0) > 0;
  if (hasLunch && hasDinner) return "LD";
  if (hasLunch) return "L";
  if (hasDinner) return "D";
  return "";
};

export const getCoverageCodeFromDeliveredLists = (userId, lunchRows, dinnerRows) => {
  const inLunch = lunchRows.some((r) => String(r.userId) === String(userId));
  const inDinner = dinnerRows.some((r) => String(r.userId) === String(userId));
  if (inLunch && inDinner) return "LD";
  if (inLunch) return "L";
  if (inDinner) return "D";
  return "";
};

export const buildMealLabel = (row, { coverageCode, date, carbs }) => buildLabel(row, { coverageCode, date, carbs });

export const printMealDeliveryLabels = async (labels, { date, slot } = {}) => {
  if (!labels || labels.length === 0) return;
  const [design, edited] = await Promise.all([loadLabelDesign(), withLabelTexts(labels, { date, slot })]);
  printLabels(edited, design);
};
