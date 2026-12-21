const NO_ALLERGY_TEXT = new Set([
  "no",
  "none",
  "na",
  "nil",
  "nill",
  "nothing",
  "noallergy",
  "noallergies",
  "noknownallergy",
  "noknownallergies",
  "noneknown",
  "notapplicable",
]);

export const hasAllergy = (value) => {
  const normalized = (value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  return normalized.length > 0 && !NO_ALLERGY_TEXT.has(normalized);
};
