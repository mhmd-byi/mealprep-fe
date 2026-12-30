import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Printer, RotateCcw } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import { LABEL_SETTINGS_KEY, LONG_SAMPLE_LABEL, mergeDesign, printLabels, saveLabelSettings } from "../../../labelDesign";
import { LabelPreview, LabelStyles, previewScale } from "./LabelPreview";

const SCOPE = "mpl-draft";

const PRESETS = [
  { label: "60 × 30 mm", widthMm: 60, heightMm: 30 },
  { label: "50 × 25 mm", widthMm: 50, heightMm: 25 },
  { label: "75 × 50 mm", widthMm: 75, heightMm: 50 },
  { label: "100 × 50 mm", widthMm: 100, heightMm: 50 },
];

const NUMBERS = {
  widthMm: { label: "Width (mm)", min: 25, max: 120, step: 1 },
  heightMm: { label: "Height (mm)", min: 15, max: 100, step: 1 },
  paddingMm: { label: "Inner margin (mm)", min: 0, max: 6, step: 0.1 },
  offsetXMm: { label: "Nudge right (mm)", min: -5, max: 5, step: 0.1 },
  offsetYMm: { label: "Nudge down (mm)", min: -5, max: 5, step: 0.1 },
};

const SIZES = [
  { key: "name", label: "Name" },
  { key: "address", label: "Address" },
  { key: "details", label: "Date and mobile" },
  { key: "macros", label: "Macros" },
  { key: "bar", label: "Black bar" },
  { key: "website", label: "Website" },
];

const SHOW = [
  { key: "address", label: "Address" },
  { key: "name", label: "Customer name" },
  { key: "date", label: "Delivery date" },
  { key: "mobile", label: "Mobile number" },
  { key: "macros", label: "Macros line" },
  { key: "bar", label: "Black bar (diet and carb type)" },
  { key: "tag", label: "NEW and (L) (D) (LD) in the bar" },
  { key: "website", label: "Website" },
  { key: "decorations", label: "Decorations" },
];

const inputClass =
  "block w-full h-10 rounded-lg border-0 px-3 text-sm text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-theme-color-1";

const Section = ({ title, hint, children }) => (
  <section className="space-y-3">
    <div>
      <p className="text-sm font-bold text-gray-900">{title}</p>
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
    {children}
  </section>
);

const inRange = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;

const usable = (form, defaults) => {
  const design = mergeDesign(form);
  Object.entries(NUMBERS).forEach(([key, rule]) => {
    const value = Number(design[key]);
    design[key] = inRange(value, rule.min, rule.max) ? value : defaults[key];
  });
  SIZES.forEach(({ key }) => {
    const value = Number(design.sizes[key]);
    design.sizes[key] = inRange(value, 4, 30) ? value : defaults.sizes[key];
  });
  return design;
};

const problem = (form) => {
  for (const [key, rule] of Object.entries(NUMBERS)) {
    if (!inRange(Number(form[key]), rule.min, rule.max) || form[key] === "") return `${rule.label.replace(" (mm)", "")} must be between ${rule.min} and ${rule.max} mm.`;
  }
  for (const { key, label } of SIZES) {
    if (!inRange(Number(form.sizes[key]), 4, 30)) return `${label} text size must be between 4 and 30 pt.`;
  }
  if (!Object.values(form.show).some(Boolean)) return "Show at least one line on the label.";
  if (form.show.bar && (!form.vegText.trim() || !form.nonVegText.trim())) return "Fill in the Veg and Non-veg wording for the black bar.";
  return "";
};

const formatSaved = (settings) => {
  if (!settings?.updatedAt) return "Using the standard design. Nothing has been saved yet.";
  const when = new Date(settings.updatedAt).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  return `Last saved by ${settings.updatedByName || "an admin"} on ${when}.`;
};

export const LabelDesignPopup = ({ settings, previewLabel, onClose }) => {
  const queryClient = useQueryClient();
  const defaults = useMemo(() => mergeDesign(settings?.defaults), [settings]);
  const [form, setForm] = useState(() => mergeDesign(settings?.design));
  const [isSaving, setIsSaving] = useState(false);

  const preview = useMemo(() => usable(form, defaults), [form, defaults]);
  const scale = previewScale(preview, 105);

  const setValue = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const setNumber = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value === "" ? "" : Number(event.target.value) }));
  const setSize = (key) => (event) => setForm((current) => ({ ...current, sizes: { ...current.sizes, [key]: Number(event.target.value) } }));
  const setShow = (key) => (event) => setForm((current) => ({ ...current, show: { ...current.show, [key]: event.target.checked } }));

  const save = async () => {
    if (isSaving) return;
    const issue = problem(form);
    if (issue) return toast.error(issue);
    try {
      setIsSaving(true);
      const saved = await saveLabelSettings({
        ...form,
        vegText: form.vegText.trim(),
        nonVegText: form.nonVegText.trim(),
        websiteText: form.websiteText.trim(),
      });
      queryClient.setQueryData(LABEL_SETTINGS_KEY, saved);
      toast.success("Label design saved. Every label printed from now on uses it.");
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the label design.");
      setIsSaving(false);
    }
  };

  const testPrint = () => {
    const issue = problem(form);
    if (issue) return toast.error(issue);
    printLabels([previewLabel], preview, "Test label");
  };

  return (
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title="Label design"
      maxWidthClass="max-w-5xl"
      content={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">
          <LabelStyles design={preview} scope={SCOPE} />
          <div className="space-y-6">
            <p className="text-xs text-gray-500">{formatSaved(settings)}</p>

            <Section title="Label size" hint="Match the size of the labels loaded in the printer.">
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((preset) => {
                  const active = Number(form.widthMm) === preset.widthMm && Number(form.heightMm) === preset.heightMm;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setForm((current) => ({ ...current, widthMm: preset.widthMm, heightMm: preset.heightMm }))}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-full ${active ? "bg-theme-color-1 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {["widthMm", "heightMm"].map((key) => (
                  <label key={key} className="block">
                    <span className="block mb-1 text-xs font-medium text-gray-700">{NUMBERS[key].label}</span>
                    <input type="number" min={NUMBERS[key].min} max={NUMBERS[key].max} step={NUMBERS[key].step} value={form[key]} onChange={setNumber(key)} className={inputClass} />
                  </label>
                ))}
              </div>
            </Section>

            <Section
              title="Position"
              hint="If labels come out slightly off-centre, move everything by up to 5 mm. A negative number moves it left or up."
            >
              <div className="grid grid-cols-3 gap-3">
                {["paddingMm", "offsetXMm", "offsetYMm"].map((key) => (
                  <label key={key} className="block">
                    <span className="block mb-1 text-xs font-medium text-gray-700">{NUMBERS[key].label}</span>
                    <input type="number" min={NUMBERS[key].min} max={NUMBERS[key].max} step={NUMBERS[key].step} value={form[key]} onChange={setNumber(key)} className={inputClass} />
                  </label>
                ))}
              </div>
            </Section>

            <Section title="Text" hint="These are the largest sizes. A long name or address shrinks by itself to fit.">
              <label className="flex gap-2 items-center text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.uppercase)}
                  onChange={(event) => setForm((current) => ({ ...current, uppercase: event.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
                />
                Print everything in CAPITAL letters
              </label>
              <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                {SIZES.map(({ key, label }) => (
                  <label key={key} className="block">
                    <span className="flex justify-between mb-1 text-xs font-medium text-gray-700">
                      <span>{label}</span>
                      <span className="text-gray-500">{form.sizes[key]} pt</span>
                    </span>
                    <input type="range" min="4" max="30" step="0.5" value={form.sizes[key]} onChange={setSize(key)} className="w-full accent-theme-color-1" />
                  </label>
                ))}
              </div>
            </Section>

            <Section title="What's on the label">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SHOW.map(({ key, label }) => (
                  <label key={key} className="flex gap-2 items-center text-sm text-gray-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form.show[key])}
                      onChange={setShow(key)}
                      className="w-4 h-4 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </Section>

            <Section title="Black bar" hint="The wording for each diet, and which side the carb type code goes.">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block mb-1 text-xs font-medium text-gray-700">Veg wording</span>
                  <input type="text" maxLength={12} value={form.vegText} onChange={setValue("vegText")} className={inputClass} />
                </label>
                <label className="block">
                  <span className="block mb-1 text-xs font-medium text-gray-700">Non-veg wording</span>
                  <input type="text" maxLength={12} value={form.nonVegText} onChange={setValue("nonVegText")} className={inputClass} />
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "diet-first", label: `${form.vegText || "VEG"} on the left, carb type on the right` },
                  { key: "carb-first", label: `Carb type on the left, ${form.vegText || "VEG"} on the right` },
                ].map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, barOrder: option.key }))}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full ${
                      form.barOrder === option.key ? "bg-theme-color-1 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </Section>

            <Section title="Website">
              <input type="text" maxLength={40} value={form.websiteText} onChange={setValue("websiteText")} className={inputClass} placeholder="e.g. WWW.MEALPREP.CO.IN" />
            </Section>
          </div>

          <div className="space-y-4 lg:sticky lg:top-0 lg:self-start">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">Preview</p>
              <LabelPreview label={previewLabel} design={preview} scope={SCOPE} scale={scale} />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">A long name and address</p>
              <LabelPreview label={LONG_SAMPLE_LABEL} design={preview} scope={SCOPE} scale={scale} />
            </div>
            <button
              type="button"
              onClick={testPrint}
              className="flex gap-2 items-center px-4 py-2 text-sm font-semibold bg-white rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white"
            >
              <Printer className="w-4 h-4" />
              Test print this design
            </button>
            <p className="max-w-xs text-xs text-gray-500">Prints one label with these settings before you save, so you can check the size and position.</p>
          </div>
        </div>
      }
      footerLeft={
        <button
          type="button"
          onClick={() => setForm(mergeDesign(defaults))}
          className="flex gap-1.5 items-center px-3 py-2 text-sm font-semibold text-gray-600 rounded-lg hover:bg-gray-100"
        >
          <RotateCcw className="w-4 h-4" />
          Reset to standard
        </button>
      }
      buttons={[
        { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isSaving ? "Saving..." : "Save design", onClick: save, className: "bg-theme-color-1 text-white hover:bg-black" },
      ]}
    />
  );
};
