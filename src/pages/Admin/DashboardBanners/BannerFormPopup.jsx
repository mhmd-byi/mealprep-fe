import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, ImagePlus } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import { BANNER_HEIGHT, BANNER_LINKS, BANNER_WIDTH } from "../../../dashboardBanners";
import { errorText } from "./useBannersAdmin";

const inputClass =
  "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const TARGET_RATIO = BANNER_WIDTH / BANNER_HEIGHT;

const Label = ({ children, hint }) => (
  <div className="mb-1">
    <label className="block text-sm font-medium text-gray-700">{children}</label>
    {hint && <p className="text-xs text-gray-400">{hint}</p>}
  </div>
);

const sizeWarning = ({ width, height }) => {
  if (!width || !height) return "";
  const ratio = width / height;
  if (Math.abs(ratio - TARGET_RATIO) / TARGET_RATIO <= 0.08) {
    return width < BANNER_WIDTH * 0.75 ? `This image is ${width} × ${height} px, so it may look blurry on large screens.` : "";
  }
  return ratio < TARGET_RATIO
    ? `This image is ${width} × ${height} px. It's taller than the banner, so some of the top and bottom will be cut off.`
    : `This image is ${width} × ${height} px. It's wider than the banner, so some of the left and right will be cut off.`;
};

export const BannerFormPopup = ({ banner, onClose, onSave }) => {
  const isEditing = Boolean(banner);
  const fileInput = useRef(null);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(banner?.imageUrl || "");
  const [imageSize, setImageSize] = useState(null);
  const [buttonText, setButtonText] = useState(banner ? banner.buttonText : "Purchase Plan Now");
  const [buttonLink, setButtonLink] = useState(banner ? banner.buttonLink : "plans");
  const [isActive, setIsActive] = useState(banner ? banner.isActive : true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!imageFile) return undefined;
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const chooseFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Choose a JPEG, PNG or WebP image.");
      return;
    }
    setImageSize(null);
    setImageFile(file);
  };

  const chooseLink = (value) => {
    setButtonLink(value);
    if (!value) setButtonText("");
    else if (!buttonText.trim()) setButtonText(value === "plans" ? "Purchase Plan Now" : "Take a look");
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (!imageFile && !banner?.imageUrl) return toast.error("Choose an image for the banner.");
    if (buttonLink && !buttonText.trim()) return toast.error("Add the button text, or choose \"No button\".");
    try {
      setIsSaving(true);
      await onSave({ imageFile, buttonText: buttonLink ? buttonText.trim() : "", buttonLink, isActive });
    } catch (error) {
      toast.error(errorText(error, "Could not save the banner."));
      setIsSaving(false);
    }
  };

  const warning = imageSize ? sizeWarning(imageSize) : "";

  return (
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title={isEditing ? "Edit banner" : "Add banner"}
      maxWidthClass="max-w-2xl"
      content={
        <div className="space-y-4">
          <div>
            <Label hint={`Best at ${BANNER_WIDTH} × ${BANNER_HEIGHT} px (a wide strip). JPEG, PNG or WebP.`}>Banner image</Label>
            <div className="overflow-hidden rounded-lg shadow-md bg-theme-color-1">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="block relative w-full bg-gray-100 aspect-[16/5] group"
                aria-label={previewUrl ? "Replace image" : "Choose image"}
              >
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt=""
                      className="object-cover w-full h-full"
                      onLoad={(event) => setImageSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
                    />
                    <span className="flex absolute inset-0 gap-2 justify-center items-center text-sm font-semibold text-white opacity-0 transition-opacity bg-black/40 group-hover:opacity-100">
                      <ImagePlus className="w-5 h-5" />
                      Replace image
                    </span>
                  </>
                ) : (
                  <span className="flex flex-col gap-1.5 justify-center items-center h-full text-sm font-semibold text-gray-500 border-2 border-gray-300 border-dashed">
                    <ImagePlus className="w-7 h-7 text-theme-color-1" />
                    Choose image
                  </span>
                )}
              </button>
              <div className="px-4 py-3">
                {buttonLink && buttonText.trim() ? (
                  <span className="inline-block px-2 py-1 text-sm text-black bg-white rounded">{buttonText.trim()}</span>
                ) : (
                  <span className="text-xs text-white/70">No button on this banner</span>
                )}
              </div>
            </div>
            <input ref={fileInput} type="file" accept={ACCEPTED_TYPES.join(",")} className="hidden" onChange={chooseFile} />
            <p className="mt-1 text-xs text-gray-400">This is how it looks on the customer dashboard.</p>
            {warning && (
              <p className="flex gap-1.5 items-start mt-2 text-xs text-amber-700">
                <AlertTriangle className="flex-shrink-0 mt-px w-3.5 h-3.5" />
                {warning}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label>Button goes to</Label>
              <select className={inputClass} value={buttonLink} onChange={(e) => chooseLink(e.target.value)}>
                {BANNER_LINKS.map((link) => (
                  <option key={link.value || "none"} value={link.value}>
                    {link.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label hint="Up to 30 characters">Button text</Label>
              <input
                className={inputClass}
                value={buttonText}
                maxLength={30}
                disabled={!buttonLink}
                onChange={(e) => setButtonText(e.target.value)}
                placeholder={buttonLink ? "e.g. Purchase Plan Now" : "No button"}
              />
            </div>
          </div>

          <label className="flex gap-3 items-center p-3 bg-green-50 rounded-xl border border-green-100 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="w-5 h-5 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
            />
            <span>
              <span className="block text-sm font-semibold text-gray-900">Show on the customer dashboard</span>
              <span className="block text-xs text-gray-500">Untick to keep this banner here without customers seeing it.</span>
            </span>
          </label>
        </div>
      }
      buttons={[
        { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isSaving ? "Saving..." : "Save banner", onClick: handleSave, className: "bg-theme-color-1 text-white hover:bg-black" },
      ]}
    />
  );
};
