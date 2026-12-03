import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Share2 } from "lucide-react";
import { MapsLink } from "./MapsLink";

const actionClass = "inline-flex gap-1 items-center text-xs font-semibold";
const idleClass = "text-gray-600 hover:text-gray-900";

const copyText = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(area);
  if (!copied) throw new Error("Copy failed");
};

const canShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

export const MapsLinkActions = ({ url, name = "", className = "" }) => {
  const [copied, setCopied] = useState(false);

  if (!url) return null;

  const copy = async (event) => {
    event.stopPropagation();
    try {
      await copyText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the link. Open it and copy it from the address bar.");
    }
  };

  const share = async (event) => {
    event.stopPropagation();
    const label = name.trim() ? `Delivery location for ${name.trim()}` : "Delivery location";
    try {
      await navigator.share({ title: label, text: label, url });
    } catch (err) {
      if (err?.name !== "AbortError") toast.error("Couldn't open sharing. Use Copy instead.");
    }
  };

  return (
    <div className={`flex flex-wrap gap-x-3 gap-y-1 items-center ${className}`}>
      <MapsLink url={url} />
      <button
        type="button"
        onClick={copy}
        className={`${actionClass} ${copied ? "text-green-700" : idleClass}`}
        aria-label={copied ? "Maps link copied" : "Copy maps link"}
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Copied" : "Copy"}
      </button>
      {canShare() && (
        <button type="button" onClick={share} className={`${actionClass} ${idleClass}`} aria-label="Share maps link">
          <Share2 className="w-3.5 h-3.5" />
          Share
        </button>
      )}
    </div>
  );
};
