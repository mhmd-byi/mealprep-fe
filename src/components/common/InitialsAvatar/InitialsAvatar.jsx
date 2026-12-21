const getInitials = (name) =>
  (name || "")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export const InitialsAvatar = ({ name, className = "w-9 h-9" }) => (
  <div className={`flex flex-shrink-0 justify-center items-center text-xs font-bold text-green-800 bg-green-100 rounded-full ${className}`}>
    {getInitials(name)}
  </div>
);
