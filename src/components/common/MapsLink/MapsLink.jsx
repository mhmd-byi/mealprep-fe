import { Navigation } from "lucide-react";

export const MapsLink = ({ url, label = "Open in Maps", className = "" }) => {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
      className={`inline-flex gap-1 items-center text-xs font-semibold text-theme-color-1 hover:underline ${className}`}
    >
      <Navigation className="w-3.5 h-3.5" />
      {label}
    </a>
  );
};
