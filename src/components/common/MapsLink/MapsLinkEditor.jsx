import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { MapsLinkActions } from "./MapsLinkActions";
import { normalizeMapsLink } from "../../../mapsLink";

const inputClass =
  "w-full px-3 py-2 text-sm font-normal text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";

export const MapsLinkEditor = ({ userId, value, name = "", onSaved }) => {
  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    const maps = normalizeMapsLink(draft);
    if (maps.error) {
      toast.error(maps.error);
      return;
    }
    try {
      setIsSaving(true);
      const response = await axios.patch(
        `${process.env.REACT_APP_API_URL}user/${userId}`,
        { mapsUrl: maps.value },
        { headers: { Authorization: `Bearer ${sessionStorage.getItem("token")}` } }
      );
      onSaved(response.data.mapsUrl || "");
      setDraft(null);
      toast.success(maps.value ? "Google Maps link saved." : "Google Maps link removed.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save the Google Maps link.");
    } finally {
      setIsSaving(false);
    }
  };

  if (draft !== null) {
    return (
      <div className="space-y-2">
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="https://maps.app.goo.gl/..."
          className={inputClass}
          autoFocus
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={save}
            disabled={isSaving}
            className="px-3 py-1.5 text-xs font-semibold text-white rounded-md bg-theme-color-1 hover:bg-black disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={() => setDraft(null)}
            disabled={isSaving}
            className="px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3 items-center">
      {value ? <MapsLinkActions url={value} name={name} /> : <span className="text-sm font-normal text-gray-400">Not added</span>}
      <button
        type="button"
        onClick={() => setDraft(value || "")}
        className="inline-flex gap-1 items-center text-xs font-semibold text-gray-600 hover:text-gray-900"
      >
        <Pencil className="w-3.5 h-3.5" />
        {value ? "Edit" : "Add link"}
      </button>
    </div>
  );
};
