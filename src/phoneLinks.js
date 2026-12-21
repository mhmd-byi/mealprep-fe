export const phoneDigits = (phone) => String(phone || "").replace(/\D/g, "");

export const telLink = (phone) => {
  const digits = phoneDigits(phone);
  return digits ? `tel:${digits.length === 10 ? `+91${digits}` : `+${digits}`}` : "";
};

export const whatsappLink = (phone) => {
  const digits = phoneDigits(phone);
  return digits ? `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}` : "";
};
