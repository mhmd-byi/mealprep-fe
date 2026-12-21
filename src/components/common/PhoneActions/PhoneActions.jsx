import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { copyText } from "../../../clipboard";
import { phoneDigits, telLink, whatsappLink } from "../../../phoneLinks";

const actionClass = "inline-flex gap-1 items-center text-xs font-semibold";
const idleClass = "text-gray-600 hover:text-gray-900";

const canShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

export const PhoneActions = ({ phone, name = "", className = "", numberClassName = "" }) => {
  const [copied, setCopied] = useState(false);
  const value = String(phone || "").trim();

  if (!phoneDigits(value)) return <span className={numberClassName}>{value || "—"}</span>;

  const copy = async (event) => {
    event.stopPropagation();
    try {
      await copyText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the number. Select it and copy it manually.");
    }
  };

  const share = async (event) => {
    event.stopPropagation();
    const label = name.trim() ? `${name.trim()}: ${value}` : value;
    try {
      await navigator.share({ title: name.trim() || "Mobile number", text: label });
    } catch (err) {
      if (err?.name !== "AbortError") toast.error("Couldn't open sharing. Use Copy instead.");
    }
  };

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <a
        href={telLink(value)}
        onClick={(event) => event.stopPropagation()}
        className={`font-semibold whitespace-nowrap text-theme-color-1 hover:underline ${numberClassName}`}
        aria-label={`Call ${value}`}
      >
        {value}
      </a>
      <div className="flex flex-wrap gap-x-3 gap-y-1 items-center print:hidden">
        <a
          href={whatsappLink(value)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => event.stopPropagation()}
          className={`${actionClass} text-green-700 hover:underline`}
          aria-label={`Open WhatsApp chat with ${value}`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          WhatsApp
        </a>
        <button
          type="button"
          onClick={copy}
          className={`${actionClass} ${copied ? "text-green-700" : idleClass}`}
          aria-label={copied ? "Mobile number copied" : "Copy mobile number"}
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
        {canShare() && (
          <button type="button" onClick={share} className={`${actionClass} ${idleClass}`} aria-label="Share mobile number">
            <Share2 className="w-3.5 h-3.5" />
            Share
          </button>
        )}
      </div>
    </div>
  );
};
