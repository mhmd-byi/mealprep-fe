const GOOGLE_HOST = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/;
const GOOGLE_MAPS_HOST = /^maps\.google\.[a-z]{2,3}(\.[a-z]{2})?$/;
const BARE_LINK = /^[\w-]+(\.[\w-]+)+\/\S*$/i;

export const MAPS_LINK_ERROR = "Please paste a Google Maps or Apple Maps link to your location.";

export const MAPS_LINK_HELP =
  "Open Google Maps, tap your location, then Share → Copy link and paste it here. It helps our delivery team reach you.";

const isMapsLink = (url) => {
  const host = url.hostname.toLowerCase();
  const path = url.pathname.toLowerCase();
  if (host === "maps.app.goo.gl") return path.length > 1;
  if (host === "goo.gl") return path.startsWith("/maps");
  if (GOOGLE_MAPS_HOST.test(host)) return true;
  if (GOOGLE_HOST.test(host)) return path.startsWith("/maps");
  return host === "maps.apple.com" || host === "maps.apple";
};

const extractLink = (text) => {
  const found = text.match(/https?:\/\/\S+/i);
  if (found) return found[0];
  return BARE_LINK.test(text) ? `https://${text}` : text;
};

export const normalizeMapsLink = (value) => {
  const trimmed = (value || "").trim();
  if (!trimmed) return { value: "" };
  let url;
  try {
    url = new URL(extractLink(trimmed));
  } catch {
    return { error: MAPS_LINK_ERROR };
  }
  if ((url.protocol !== "https:" && url.protocol !== "http:") || !isMapsLink(url)) {
    return { error: MAPS_LINK_ERROR };
  }
  url.protocol = "https:";
  return { value: url.toString() };
};
