import { CalendarDays } from "lucide-react";
import authBg from "../../assets/images/auth-bg.png";
import { DatePicker } from "./MenuSections";
import { addDaysToKey, parseDateKey } from "./useFoodMenu";

export const STRIP_DAYS = 7;

const weekdayShort = (dateKey) => parseDateKey(dateKey).toLocaleDateString(undefined, { weekday: "short" });

const fullLabel = (dateKey) =>
  parseDateKey(dateKey).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

export const MenuHero = ({ selected, weekStart, onSelect, onPickDate }) => {
  const days = Array.from({ length: STRIP_DAYS }, (_, offset) => addDaysToKey(weekStart, offset));

  return (
    <div
      className="overflow-hidden relative px-4 pt-3 pb-10 text-left bg-center bg-cover lg:px-5 lg:pt-5 lg:pb-12 bg-theme-color-1"
      style={{ backgroundImage: `url(${authBg})` }}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#0e4626]/55 to-[#0e4626]/20" />
      <div className="relative mx-auto max-w-3xl">
        <div className="flex gap-3 justify-between items-center lg:items-start">
          <div>
            <h1 className="text-[20px] leading-[28px] lg:text-[28px] lg:leading-[34px] font-bold text-white">Food menu</h1>
            <p className="text-[12px] leading-4 lg:text-[14px] lg:leading-5 text-white">See what's cooking, day by day.</p>
          </div>
          <DatePicker
            value={selected}
            onChange={onPickDate}
            ariaLabel="Pick a date"
            className="flex justify-center items-center w-9 h-9 text-white rounded-full lg:w-11 lg:h-11 bg-white/20"
          >
            <CalendarDays className="w-[18px] h-[18px] lg:w-5 lg:h-5" aria-hidden="true" />
          </DatePicker>
        </div>

        <div className="grid grid-cols-7 gap-1.5 mt-3 lg:mt-5">
          {days.map((dateKey) => {
            const active = dateKey === selected;
            return (
              <button
                key={dateKey}
                type="button"
                aria-pressed={active}
                aria-label={fullLabel(dateKey)}
                onClick={() => onSelect(dateKey)}
                className={`flex flex-col justify-center items-center h-[44px] rounded-[12px] lg:gap-0.5 lg:h-[60px] lg:rounded-[14px] ${
                  active ? "bg-white text-[#2c7a4b]" : "bg-white/20 text-white"
                }`}
              >
                <span className="text-[11px] font-medium leading-[13px] lg:text-[12px] lg:leading-4">{weekdayShort(dateKey)}</span>
                <span className={`text-[14px] leading-5 lg:text-[17px] lg:leading-[22px] ${active ? "font-bold" : "font-semibold"}`}>
                  {parseDateKey(dateKey).getDate()}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
