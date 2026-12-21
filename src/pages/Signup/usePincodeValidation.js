const indorePinCodes = [
  452001, 453441, 453551, 453001, 452016, 453111, 452009, 452003, 452020,
  453331, 452010, 452006, 452013, 452002, 452015, 452018, 452014, 452011,
  453771, 453236, 453112, 453446, 453332, 453115, 452007, 452012, 452005,
  452008, 453220, 453661,
];

export const checkPincode = (value) => {
  const pinValue = Number(value);
  if (!value || isNaN(pinValue)) return { valid: false, message: "" };

  const pinIs6Dig = pinValue > 100000 && pinValue < 999999;
  if (!pinIs6Dig) return { valid: false, message: "Enter Valid 6 digit Pin Code" };

  if (!indorePinCodes.includes(pinValue)) {
    return { valid: false, message: "Only Indore candidates are allowed to sign up" };
  }
  return { valid: true, message: "" };
};
