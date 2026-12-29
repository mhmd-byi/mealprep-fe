import { useRef } from "react";
import { CalendarDays, Info, Moon, Sun, Utensils } from "lucide-react";
import { VegNonVegIcon } from "../../components/common/VegNonVegIcon/VegNonVegIcon";
import { isNonVeg } from "./useFoodMenu";

const SLOTS = [
  { key: "lunch", label: "Lunch", Icon: Sun },
  { key: "dinner", label: "Dinner", Icon: Moon },
];

const CHIPS = [
  { key: "all", label: "All" },
  { key: "veg", label: "Veg" },
  { key: "non-veg", label: "Non-veg" },
];

export const DatePicker = ({ value, onChange, ariaLabel, className, children }) => {
  const input = useRef(null);

  const open = () => {
    const field = input.current;
    if (!field) return;
    if (typeof field.showPicker === "function") field.showPicker();
    else field.click();
  };

  return (
    <span className="inline-flex relative flex-none">
      <button type="button" onClick={open} aria-label={ariaLabel} className={className}>
        {children}
      </button>
      <input
        ref={input}
        type="date"
        value={value}
        onChange={(event) => event.target.value && onChange(event.target.value)}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
      />
    </span>
  );
};

export const SlotTabs = ({ value, counts, onChange }) => (
  <div role="tablist" className="flex gap-1 p-[3px] h-[40px] rounded-[12px] lg:p-1 lg:h-[50px] lg:rounded-[14px] bg-[#eef3ef]">
    {SLOTS.map(({ key, label, Icon }) => {
      const active = key === value;
      return (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(key)}
          className={`flex flex-1 gap-1.5 justify-center items-center rounded-[9px] text-[14px] lg:gap-2 lg:rounded-[11px] ${
            active
              ? "bg-white font-semibold text-[#2c7a4b] shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
              : "font-medium text-gray-600"
          }`}
        >
          <Icon className="w-4 h-4 lg:w-[18px] lg:h-[18px]" aria-hidden="true" />
          {label}
          <span className="text-[12px] font-semibold">{counts[key]}</span>
        </button>
      );
    })}
  </div>
);

export const PhotoSection = ({ photos, layout, onOpen }) => (
  <div>
    <div className="flex justify-between items-baseline mb-2 lg:mb-2.5">
      <h2 className="text-[15px] font-semibold text-gray-900">Photos</h2>
      <span className="text-[13px] text-gray-600">Tap a photo to enlarge</span>
    </div>
    <div className={layout === "row" ? "flex overflow-x-auto gap-2.5 -mx-4 px-4 pb-1 lg:-mx-5 lg:px-5" : "grid grid-cols-2 gap-2.5"}>
      {photos.map((photo, index) => (
        <button
          key={`${photo.src}-${index}`}
          type="button"
          onClick={() => onOpen(index)}
          aria-label={`Photo ${index + 1} of ${photos.length}, tap to enlarge`}
          className={`overflow-hidden flex-none rounded-[14px] bg-[#eef3ef] ${
            layout === "row" ? "w-[140px] h-[104px]" : "w-full h-32"
          }`}
        >
          <img src={photo.src} alt="" loading="lazy" className="object-cover w-full h-full" />
        </button>
      ))}
    </div>
  </div>
);

export const FilterChips = ({ value, counts, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {CHIPS.map(({ key, label }) => {
      const active = key === value;
      return (
        <button
          key={key}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(key)}
          className={`h-[34px] px-3.5 rounded-full text-[14px] font-semibold lg:h-11 lg:px-4 ${
            active ? "bg-[#2c7a4b] text-white" : "bg-[#eef3ef] text-gray-700"
          }`}
        >
          {label} · {counts[key]}
        </button>
      );
    })}
  </div>
);

const NUTRITION_PARTS = [
  { key: "kcal", unit: " kcal" },
  { key: "protein", unit: "g protein" },
  { key: "carbs", unit: "g carbs" },
  { key: "fat", unit: "g fat" },
];

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const TagPills = ({ tags, category, categoryColor }) => {
  const seen = new Set();
  const visible = (tags || [])
    .map((tag) => String(tag).trim())
    .filter((tag) => {
      const key = tag.toLowerCase();
      if (!tag || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  const label = typeof category === "string" ? category.trim() : "";
  if (visible.length === 0 && !label) return null;
  const tint = categoryColor && HEX_COLOR.test(categoryColor) ? categoryColor : null;
  const spoken = [label ? `Category: ${label}` : "", visible.length > 0 ? `Tags: ${visible.join(", ")}` : ""].filter(Boolean);
  return (
    <div className="flex flex-wrap gap-1 mt-1.5" aria-label={spoken.join(". ")}>
      {label ? (
        <span
          className="px-[7px] py-0.5 text-[11px] font-bold leading-4 text-gray-700 bg-gray-100 rounded-lg border border-gray-200"
          style={tint ? { color: tint, backgroundColor: `${tint}1A`, borderColor: `${tint}40` } : undefined}
        >
          {label}
        </span>
      ) : null}
      {visible.map((tag) => (
        <span
          key={tag}
          className="px-[7px] py-0.5 text-[11px] font-semibold leading-4 text-[#2c7a4b] rounded-lg border border-[#e3eae6] bg-[#eef3ef]"
        >
          {tag}
        </span>
      ))}
    </div>
  );
};

const NutritionPills = ({ nutrition }) => {
  const parts = NUTRITION_PARTS.flatMap(({ key, unit }) => {
    const value = Number(nutrition?.[key]);
    return Number.isFinite(value) && value > 0 ? [{ key, text: `${Math.round(value * 10) / 10}${unit}` }] : [];
  });
  if (parts.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1 mt-1.5" aria-label={`Nutrition: ${parts.map((part) => part.text).join(", ")}`}>
      {parts.map((part) => (
        <span
          key={part.key}
          className={`px-[7px] py-0.5 text-[11px] font-semibold leading-4 rounded-lg ${
            part.key === "kcal" ? "text-amber-800 bg-amber-50" : "text-gray-700 bg-gray-100"
          }`}
        >
          {part.text}
        </span>
      ))}
    </div>
  );
};

export const DishCard = ({ item, onOpenImage }) => {
  const description = item.description?.trim();
  const weight = item.weight?.trim();
  const imageUrl = item.imageUrl?.trim();

  return (
    <div className="flex gap-2.5 items-start p-3 bg-white rounded-2xl border border-[#e3eae6] lg:gap-3 lg:p-3.5">
      {imageUrl ? (
        <button
          type="button"
          onClick={() => onOpenImage?.(imageUrl)}
          aria-label={`Photo of ${item.name}, tap to enlarge`}
          className="overflow-hidden flex-none w-16 h-16 rounded-xl bg-[#eef3ef]"
        >
          <img src={imageUrl} alt="" loading="lazy" className="object-cover w-full h-full" />
        </button>
      ) : null}
      <VegNonVegIcon value={isNonVeg(item) ? "non-veg" : "veg"} className="pt-[3px]" />
      <div className="flex-1 min-w-0">
        <p className="text-[15px] font-semibold text-gray-900">{item.name}</p>
        {description ? <p className="mt-0.5 text-[14px] leading-5 text-gray-600">{description}</p> : null}
        <TagPills
          tags={[...(item.cuisines || []), ...(item.cookingStyles || []), ...(item.dishTypes || []), ...(item.tags || [])]}
          category={item.category}
          categoryColor={item.categoryColor}
        />
        <NutritionPills nutrition={item.nutrition} />
      </div>
      {weight ? (
        <span className="px-2.5 py-1 text-[12px] font-semibold text-[#2c7a4b] rounded-[10px] bg-[#eef3ef]">{weight}</span>
      ) : null}
    </div>
  );
};

export const SoftNotice = ({ title, children }) => (
  <div className="flex gap-3 p-4 rounded-2xl bg-[#f4f7f5]">
    <Info className="flex-none mt-px w-5 h-5 text-[#2c7a4b]" aria-hidden="true" />
    <div>
      <p className="text-[14px] font-semibold text-gray-900">{title}</p>
      <p className="mt-1 text-[14px] leading-5 text-gray-600">{children}</p>
    </div>
  </div>
);

export const EmptyDay = ({ dateLabel, selected, onPickDate }) => (
  <div className="flex flex-col items-center px-4 py-10 text-center">
    <div className="flex justify-center items-center w-[88px] h-[88px] rounded-full bg-[#eef3ef] text-[#2c7a4b]">
      <Utensils className="w-[38px] h-[38px]" aria-hidden="true" />
    </div>
    <h2 className="mt-5 text-[18px] font-bold leading-[26px] text-gray-900">Menu not published yet</h2>
    <p className="mt-2 mb-6 max-w-[280px] text-[14px] leading-[21px] text-gray-600">
      We haven't added the menu for {dateLabel}. Please check back soon.
    </p>
    <DatePicker
      value={selected}
      onChange={onPickDate}
      className="flex gap-2 justify-center items-center px-6 h-[50px] text-[15px] font-semibold bg-white rounded-[14px] border-[1.5px] border-[#2c7a4b] text-[#2c7a4b]"
    >
      <CalendarDays className="w-[18px] h-[18px]" aria-hidden="true" />
      Pick another date
    </DatePicker>
  </div>
);

export const LoadingState = () => (
  <div className="flex flex-col justify-center items-center py-14">
    <div className="w-10 h-10 rounded-full border-b-2 animate-spin border-theme-color-1" role="progressbar" />
    <p className="mt-3 text-[14px] text-gray-600">Loading menu...</p>
  </div>
);

export const ErrorState = ({ onRetry }) => (
  <div className="flex flex-col justify-center items-center py-14 text-center">
    <p className="text-[15px] font-semibold text-gray-900">We couldn't load the menu</p>
    <p className="mt-2 text-[14px] text-gray-600">Check your connection and try again.</p>
    <button
      type="button"
      onClick={onRetry}
      className="px-6 mt-5 h-[50px] text-[15px] font-semibold bg-white rounded-[14px] border-[1.5px] border-[#2c7a4b] text-[#2c7a4b]"
    >
      Try again
    </button>
  </div>
);
