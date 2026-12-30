import axios from "axios";
import { useQuery } from "@tanstack/react-query";

export const LABEL_DEFAULTS = {
  widthMm: 60,
  heightMm: 30,
  paddingMm: 1.5,
  offsetXMm: 0,
  offsetYMm: 0,
  uppercase: true,
  barOrder: "diet-first",
  vegText: "VEG",
  nonVegText: "NON VEG",
  websiteText: "WWW.MEALPREP.CO.IN",
  show: {
    address: true,
    name: true,
    date: true,
    mobile: true,
    macros: true,
    bar: true,
    tag: true,
    website: true,
    decorations: true,
  },
  sizes: {
    name: 17,
    address: 8,
    details: 8.5,
    macros: 7.5,
    bar: 8.5,
    website: 7.5,
  },
};

export const mergeDesign = (design) => ({
  ...LABEL_DEFAULTS,
  ...(design || {}),
  show: { ...LABEL_DEFAULTS.show, ...(design?.show || {}) },
  sizes: { ...LABEL_DEFAULTS.sizes, ...(design?.sizes || {}) },
});

const api = (path) => `${process.env.REACT_APP_API_URL}${path}`;
const authHeaders = () => ({ headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } });

export const LABEL_SETTINGS_KEY = ["label-settings"];

let lastDesign = null;

const shapeSettings = (data) => {
  lastDesign = mergeDesign(data?.design);
  return { ...data, design: lastDesign, defaults: mergeDesign(data?.defaults) };
};

export const fetchLabelSettings = async () => shapeSettings((await axios.get(api("admin/label-settings"), authHeaders())).data);

export const saveLabelSettings = async (design) => shapeSettings((await axios.put(api("admin/label-settings"), { design }, authHeaders())).data);

export const useLabelSettings = () => useQuery({ queryKey: LABEL_SETTINGS_KEY, queryFn: fetchLabelSettings, staleTime: 60 * 1000 });

export const loadLabelDesign = async () => {
  try {
    return (await fetchLabelSettings()).design;
  } catch {
    return lastDesign || mergeDesign();
  }
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const formatLabelDate = (value) => {
  if (!value) return "";
  const match = typeof value === "string" && value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const date = match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

export const buildLabel = (row, { coverageCode = "", date, carbs }) => {
  const diet = row.dietaryType || row.dietaryPreference;
  return {
    id: String(row.userId || row._id || ""),
    name: (row.name || "").trim(),
    address: (row.address || "").trim(),
    mobile: row.mobile || "",
    date: formatLabelDate(date),
    macros: carbs ? carbs.labelMacros(row.carbType) : "",
    carbCode: carbs ? carbs.shortCode(row.carbType) : "",
    carbName: carbs ? carbs.label(row.carbType) : "",
    dietType: diet === "non-veg" ? "non-veg" : "veg",
    tag: `${row.isNewCustomer ? "NEW " : ""}${coverageCode ? `(${coverageCode})` : ""}`.trim(),
  };
};

export const SAMPLE_LABEL = {
  id: "sample",
  name: "Riya Sharma",
  address: "Flat 4B, Green Park Society, Near City Mall, MG Road",
  mobile: "9800000000",
  date: formatLabelDate(new Date()),
  macros: "P-39GM,C-53GM,F-22GM 569KCAL",
  carbCode: "LCHP",
  carbName: "Low Carb High Protein",
  dietType: "veg",
  tag: "NEW (LD)",
};

export const LONG_SAMPLE_LABEL = {
  ...SAMPLE_LABEL,
  id: "long-sample",
  name: "Venkata Subramanian Iyer",
  address: "House No. 112, Second Floor, Sunrise Heights Apartments, Behind Shri Krishna Temple, Vijay Nagar Sector 4",
  dietType: "non-veg",
};

export const dietText = (label, design) => (label.dietType === "non-veg" ? design.nonVegText : design.vegText);

export const labelDietText = (label, design) => (typeof label.dietLabel === "string" ? label.dietLabel : dietText(label, mergeDesign(design)));

export const LABEL_TEXT_FIELDS = [
  { key: "name", label: "Name", max: 60 },
  { key: "address", label: "Address", max: 200, multiline: true },
  { key: "date", label: "Date", max: 20 },
  { key: "mobile", label: "Mobile", max: 20 },
  { key: "macros", label: "Macros line", max: 60 },
  { key: "diet", label: "Veg / Non Veg wording", max: 12 },
  { key: "carbCode", label: "Carb type code", max: 12 },
  { key: "tag", label: "Tag (NEW, L/D)", max: 16 },
];

export const labelFieldValue = (label, key, design) => (key === "diet" ? labelDietText(label, design) : label[key] || "");

export const applyLabelText = (label, saved, edit) => {
  let next = label;
  if (saved && (saved.name || saved.address)) {
    next = { ...next, ...(saved.name ? { name: saved.name } : {}), ...(saved.address ? { address: saved.address } : {}), hasSavedText: true };
  }
  const fields = edit && edit.fields;
  if (fields && Object.keys(fields).length > 0) {
    const changes = {};
    LABEL_TEXT_FIELDS.forEach(({ key }) => {
      if (typeof fields[key] !== "string") return;
      if (key === "diet") changes.dietLabel = fields[key];
      else changes[key] = fields[key];
    });
    next = { ...next, ...changes, isEdited: true };
  }
  return next;
};

export const LABEL_TEXTS_KEY = "label-texts";

export const fetchLabelTexts = async (date, slot) =>
  (await axios.get(api("admin/label-texts"), { ...authHeaders(), params: { ...(date ? { date } : {}), ...(slot ? { slot } : {}) } })).data;

export const indexLabelTexts = (data) => ({
  saved: new Map((data?.saved || []).map((item) => [String(item.userId), item])),
  edits: new Map((data?.edits || []).map((item) => [String(item.userId), item])),
});

export const saveCustomerLabelText = async (userId, text) => (await axios.put(api(`admin/label-texts/customer/${userId}`), text, authHeaders())).data;

export const saveLabelEdit = async (edit) => (await axios.put(api("admin/label-texts/edit"), edit, authHeaders())).data;

export const removeLabelEdit = async (date, slot, userId) => (await axios.delete(api(`admin/label-texts/edit/${date}/${slot}/${userId}`), authHeaders())).data;

export const withLabelTexts = async (labels, { date, slot } = {}) => {
  try {
    const texts = indexLabelTexts(await fetchLabelTexts(date, slot));
    return labels.map((label) => applyLabelText(label, texts.saved.get(label.id), slot ? texts.edits.get(label.id) : null));
  } catch {
    return labels;
  }
};

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ORNAMENT = `<svg class="mpl-ornament" viewBox="0 0 140 14" aria-hidden="true"><path d="M4 9 C 24 2, 46 2, 62 8 M136 9 C 116 2, 94 2, 78 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M62 8 C 66 3, 74 3, 78 8 C 74 12, 66 12, 62 8 Z" fill="currentColor"/></svg>`;

const SWIRL = `<svg class="mpl-swirl" viewBox="0 0 64 22" aria-hidden="true"><path d="M3 15 C 14 5, 26 19, 38 11 S 56 2, 59 9 C 61 15, 52 17, 50 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;

const WEB_ICON = `<svg class="mpl-web-icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.2" cy="12.8" r="2" fill="currentColor"/><path d="M2 7.6a6.4 6.4 0 0 1 6.4 6.4M2 2.6A11.4 11.4 0 0 1 13.4 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

const fitAttr = (size) => `data-fit="${Number(size) || 8}"`;

export const labelHtml = (label, rawDesign) => {
  const d = mergeDesign(rawDesign);
  const { show, sizes } = d;
  const diet = labelDietText(label, d);
  const barParts = d.barOrder === "carb-first" ? [label.carbCode, diet] : [diet, label.carbCode];
  const parts = [];
  if (show.decorations) parts.push(ORNAMENT);
  if (show.address || show.name) {
    parts.push(
      `<div class="mpl-top">${show.address ? `<div class="mpl-address" ${fitAttr(sizes.address)}><span>${escapeHtml(label.address)}</span></div>` : ""}${
        show.name ? `<div class="mpl-name" ${fitAttr(sizes.name)}><span>${escapeHtml(label.name)}</span></div>` : ""
      }</div>`
    );
  }
  if (show.date || show.mobile) {
    parts.push(
      `<div class="mpl-details">${show.date ? `<span class="mpl-date" ${fitAttr(sizes.details)}>${escapeHtml(label.date)}</span>` : ""}${
        show.mobile ? `<span class="mpl-mobile" ${fitAttr(sizes.details)}>${escapeHtml(label.mobile)}</span>` : ""
      }</div>`
    );
  }
  if (show.macros && label.macros) {
    parts.push(`<div class="mpl-macros-row"><span class="mpl-macros" ${fitAttr(sizes.macros)}>${escapeHtml(label.macros)}</span>${show.decorations ? SWIRL : ""}</div>`);
  }
  if (show.bar) {
    parts.push(
      `<div class="mpl-bar"><span ${fitAttr(sizes.bar)}>${escapeHtml(barParts[0])}</span>${
        show.tag && label.tag ? `<span class="mpl-tag" ${fitAttr(sizes.bar * 0.8)}>${escapeHtml(label.tag)}</span>` : ""
      }<span ${fitAttr(sizes.bar)}>${escapeHtml(barParts[1])}</span></div>`
    );
  }
  if (show.website && d.websiteText) {
    parts.push(`<div class="mpl-web">${WEB_ICON}<span ${fitAttr(sizes.website)}>${escapeHtml(d.websiteText)}</span></div>`);
  }
  return `<div class="mpl${show.address && show.name ? " mpl-two-col" : ""}"><div class="mpl-inner">${parts.join("")}</div></div>`;
};

export const labelCss = (rawDesign, scope = "") => {
  const d = mergeDesign(rawDesign);
  const s = (selector) =>
    selector
      .split(",")
      .map((part) => `${scope ? `${scope} ` : ""}${part.trim()}`)
      .join(", ");
  const rules = [
    [
      ".mpl",
      `width:${d.widthMm}mm;height:${d.heightMm}mm;overflow:hidden;position:relative;background:#fff;color:#000;font-family:Arial,Helvetica,sans-serif;line-height:1.1;box-sizing:border-box;${
        d.uppercase ? "text-transform:uppercase;" : ""
      }-webkit-print-color-adjust:exact;print-color-adjust:exact;`,
    ],
    [".mpl *, .mpl *::before, .mpl *::after", "box-sizing:border-box;margin:0;padding:0;"],
    [".mpl svg", "display:inline-block;flex:0 0 auto;"],
    [
      ".mpl-inner",
      `position:absolute;top:0;left:0;right:0;bottom:0;padding:${d.paddingMm}mm;display:flex;flex-direction:column;gap:0.35mm;transform:translate(${d.offsetXMm}mm,${d.offsetYMm}mm);`,
    ],
    [".mpl-ornament", "position:absolute;top:0.25mm;left:50%;width:14mm;height:1.5mm;margin-left:-7mm;"],
    [".mpl-top", "flex:1 1 auto;min-height:0;display:flex;gap:1.5mm;"],
    [".mpl-address, .mpl-name", "min-width:0;overflow:hidden;display:flex;flex-direction:column;word-break:break-word;overflow-wrap:anywhere;"],
    [".mpl-address > span, .mpl-name > span", "margin:auto 0;"],
    [".mpl-address", `flex:1 1 0;font-weight:700;font-size:${d.sizes.address}pt;line-height:1.12;`],
    [".mpl-name", `flex:1 1 0;font-weight:800;font-size:${d.sizes.name}pt;line-height:1.02;`],
    [".mpl-two-col .mpl-address", "flex:0 0 46%;"],
    [".mpl-details", `display:flex;gap:1.5mm;font-weight:700;font-size:${d.sizes.details}pt;`],
    [".mpl-details > span", "flex:1 1 0;min-width:0;white-space:nowrap;overflow:hidden;text-align:center;"],
    [".mpl-two-col .mpl-date", "flex:0 0 46%;"],
    [".mpl-macros-row", "display:flex;align-items:center;gap:1mm;"],
    [".mpl-macros", `flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;font-weight:700;font-size:${d.sizes.macros}pt;`],
    [".mpl-swirl", "width:9mm;height:3mm;"],
    [
      ".mpl-bar",
      `display:flex;align-items:center;justify-content:space-between;gap:1.5mm;margin-left:15%;padding:0.45mm 2mm;background:#000;color:#fff;font-weight:800;font-size:${d.sizes.bar}pt;line-height:1.15;`,
    ],
    [".mpl-bar > span", "min-width:0;white-space:nowrap;overflow:hidden;"],
    [".mpl-web", `display:flex;align-items:center;justify-content:center;gap:1mm;font-weight:700;font-size:${d.sizes.website}pt;`],
    [".mpl-web > span", "min-width:0;white-space:nowrap;overflow:hidden;"],
    [".mpl-web-icon", "width:2.4mm;height:2.4mm;"],
  ];
  return rules.map(([selector, body]) => `${s(selector)}{${body}}`).join("\n");
};

export const fitLabelText = (root) => {
  if (!root) return;
  const elements = Array.from(root.querySelectorAll("[data-fit]"));
  const inTop = (el) => (el.closest(".mpl-top") ? 1 : 0);
  elements.sort((a, b) => inTop(a) - inTop(b));
  elements.forEach((el) => {
    const base = Number(el.dataset.fit) || 8;
    const min = Math.max(4, base * 0.5);
    let size = base;
    el.style.fontSize = `${size}pt`;
    for (let step = 0; step < 80 && size > min && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1); step += 1) {
      size = Math.max(min, Math.round((size - 0.25) * 100) / 100);
      el.style.fontSize = `${size}pt`;
    }
  });
};

export const printLabels = (labels, rawDesign, title = "Meal labels") => {
  if (!labels || labels.length === 0) return;
  const d = mergeDesign(rawDesign);

  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
  document.body.appendChild(iframe);
  const cleanup = () => {
    if (document.body.contains(iframe)) document.body.removeChild(iframe);
  };

  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>@page{size:${d.widthMm}mm ${d.heightMm}mm;margin:0;}html,body{margin:0;padding:0;background:#fff;}.mpl{break-after:page;page-break-after:always;}.mpl:last-child{break-after:auto;page-break-after:auto;}${labelCss(
      d
    )}</style></head><body>${labels.map((label) => labelHtml(label, d)).join("")}</body></html>`
  );
  doc.close();

  iframe.contentWindow.onafterprint = cleanup;
  setTimeout(cleanup, 60000);

  const fontsReady = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise((resolve) => setTimeout(resolve, 1500))]).then(() => {
    fitLabelText(doc.body);
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
  });
};
