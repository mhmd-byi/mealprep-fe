import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { RotateCcw, Undo2 } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import {
  LABEL_TEXTS_KEY,
  LABEL_TEXT_FIELDS,
  applyLabelText,
  formatLabelDate,
  labelFieldValue,
  removeLabelEdit,
  saveCustomerLabelText,
  saveLabelEdit,
} from "../../../labelDesign";
import { LabelPreview, LabelStyles, previewScale } from "./LabelPreview";

const SCOPE = "mpl-edit";

const inputClass =
  "block w-full rounded-lg border-0 px-3 py-2 text-sm text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-theme-color-1";

const formatWhen = (value) =>
  value ? new Date(value).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

const TextInput = ({ field, value, onChange, placeholder, className }) =>
  field.multiline ? (
    <textarea rows={2} maxLength={field.max} value={value} onChange={onChange} placeholder={placeholder} className={`${inputClass} resize-none ${className || ""}`} />
  ) : (
    <input type="text" maxLength={field.max} value={value} onChange={onChange} placeholder={placeholder} className={`${inputClass} h-10 ${className || ""}`} />
  );

export const LabelEditPopup = ({ entry, saved, edit, design, date, slot, slotLabel, onClose }) => {
  const queryClient = useQueryClient();
  const userId = String(entry.row.userId);
  const profile = entry.base;
  const [permanent, setPermanent] = useState(() => ({ name: saved?.name || "", address: saved?.address || "" }));
  const [oneOff, setOneOff] = useState(() => ({ ...(edit?.fields || {}) }));
  const [isSaving, setIsSaving] = useState(false);

  const withPermanent = useMemo(() => applyLabelText(profile, { name: permanent.name.trim(), address: permanent.address.trim() }, null), [profile, permanent]);
  const valueOf = (key) => (key in oneOff ? oneOff[key] : labelFieldValue(withPermanent, key, design));
  const changes = useMemo(
    () => Object.fromEntries(Object.entries(oneOff).filter(([key, value]) => value.trim() !== labelFieldValue(withPermanent, key, design))),
    [oneOff, withPermanent, design]
  );
  const preview = useMemo(() => applyLabelText(withPermanent, null, { fields: changes }), [withPermanent, changes]);
  const scale = previewScale(design, 105);

  const setField = (key) => (event) => setOneOff((current) => ({ ...current, [key]: event.target.value }));
  const resetField = (key) =>
    setOneOff((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });

  const save = async () => {
    if (isSaving) return;
    try {
      setIsSaving(true);
      const nextPermanent = { name: permanent.name.trim(), address: permanent.address.trim() };
      const permanentChanged = nextPermanent.name !== (saved?.name || "") || nextPermanent.address !== (saved?.address || "");
      if (permanentChanged) await saveCustomerLabelText(userId, nextPermanent);
      const trimmed = Object.fromEntries(Object.entries(changes).map(([key, value]) => [key, value.trim()]));
      if (Object.keys(trimmed).length > 0) await saveLabelEdit({ date, slot, userId, fields: trimmed });
      else if (edit) await removeLabelEdit(date, slot, userId);
      queryClient.invalidateQueries({ queryKey: [LABEL_TEXTS_KEY] });
      toast.success("Label saved.");
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the label.");
      setIsSaving(false);
    }
  };

  const resetAll = () => {
    setOneOff({});
    setPermanent({ name: "", address: "" });
  };

  return (
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title={`Edit label: ${profile.name || "customer"}`}
      maxWidthClass="max-w-5xl"
      content={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto]">
          <LabelStyles design={design} scope={SCOPE} />
          <div className="space-y-6">
            <p className="text-sm text-gray-600">
              The customer's own profile is never changed here. Change a line just for this print, or save a shorter name or address for
              every future label.
            </p>

            <section className="space-y-3">
              <div>
                <p className="text-sm font-bold text-gray-900">
                  Just this print: {slotLabel}, {formatLabelDate(date)}
                </p>
                <p className="text-xs text-gray-500">
                  Kept for this date and meal, so a reprint looks the same. Other days are not affected.
                  {edit?.updatedByName ? ` Last edited by ${edit.updatedByName} on ${formatWhen(edit.updatedAt)}.` : ""}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {LABEL_TEXT_FIELDS.map((field) => {
                  const isChanged = field.key in changes;
                  return (
                    <label key={field.key} className={`block ${field.multiline ? "sm:col-span-2" : ""}`}>
                      <span className="flex gap-2 justify-between items-center mb-1 text-xs font-medium text-gray-700">
                        <span>
                          {field.label}
                          {isChanged && <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 bg-amber-100 rounded">Edited</span>}
                        </span>
                        {isChanged && (
                          <button type="button" onClick={() => resetField(field.key)} className="flex gap-1 items-center text-xs font-semibold text-gray-500 hover:text-gray-800">
                            <Undo2 className="w-3 h-3" />
                            Original
                          </button>
                        )}
                      </span>
                      <TextInput field={field} value={valueOf(field.key)} onChange={setField(field.key)} className={isChanged ? "ring-amber-400" : ""} />
                    </label>
                  );
                })}
              </div>
              <p className="text-xs text-gray-500">Leave a line empty to leave it off this label.</p>
            </section>

            <section className="p-4 space-y-3 bg-gray-50 rounded-xl border border-gray-100">
              <div>
                <p className="text-sm font-bold text-gray-900">Every future label for this customer</p>
                <p className="text-xs text-gray-500">
                  A shorter name or address that fits the label better. Used on all their labels from now on, until you clear it. Leave a box
                  empty to use their profile.
                  {saved?.updatedByName ? ` Saved by ${saved.updatedByName} on ${formatWhen(saved.updatedAt)}.` : ""}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3">
                <label className="block">
                  <span className="block mb-1 text-xs font-medium text-gray-700">Label name</span>
                  <TextInput
                    field={LABEL_TEXT_FIELDS[0]}
                    value={permanent.name}
                    onChange={(event) => setPermanent((current) => ({ ...current, name: event.target.value }))}
                    placeholder={`From profile: ${profile.name || "—"}`}
                  />
                </label>
                <label className="block">
                  <span className="block mb-1 text-xs font-medium text-gray-700">Label address</span>
                  <TextInput
                    field={LABEL_TEXT_FIELDS[1]}
                    value={permanent.address}
                    onChange={(event) => setPermanent((current) => ({ ...current, address: event.target.value }))}
                    placeholder={`From profile: ${profile.address || "—"}`}
                  />
                </label>
              </div>
            </section>
          </div>

          <div className="space-y-2 lg:sticky lg:top-0 lg:self-start">
            <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">Preview</p>
            <LabelPreview label={preview} design={design} scope={SCOPE} scale={scale} />
            <p className="max-w-xs text-xs text-gray-500">Long text shrinks by itself to fit. Press Save, then print from the Labels page.</p>
          </div>
        </div>
      }
      footerLeft={
        <button type="button" onClick={resetAll} className="flex gap-1.5 items-center px-3 py-2 text-sm font-semibold text-gray-600 rounded-lg hover:bg-gray-100">
          <RotateCcw className="w-4 h-4" />
          Back to profile
        </button>
      }
      buttons={[
        { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isSaving ? "Saving..." : "Save", onClick: save, className: "bg-theme-color-1 text-white hover:bg-black" },
      ]}
    />
  );
};
