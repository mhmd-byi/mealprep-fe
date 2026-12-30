import { itemsByCategory, inputClass } from "./inventoryShared";

export const RangePicker = ({ start, end, onChange }) => (
  <div className="flex flex-wrap gap-2 items-center text-sm text-gray-600">
    <input type="date" value={start} max={end} onChange={(e) => e.target.value && onChange({ start: e.target.value, end })} className={`${inputClass} w-auto`} />
    <span>to</span>
    <input type="date" value={end} min={start} onChange={(e) => e.target.value && onChange({ start, end: e.target.value })} className={`${inputClass} w-auto`} />
  </div>
);

export const Tile = ({ label, value, hint, tone = "" }) => (
  <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <p className="text-xs font-semibold tracking-wide text-gray-500 uppercase">{label}</p>
    <p className={`mt-1 text-2xl font-bold ${tone || "text-gray-900"}`}>{value}</p>
    {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
  </div>
);

export const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="block mb-1 text-sm font-medium text-gray-700">{label}</span>
    {children}
    {hint && <span className="block mt-1 text-xs text-gray-400">{hint}</span>}
  </label>
);

export const ItemSelect = ({ items, value, onChange, placeholder = "Choose an item", disabled = false }) => (
  <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
    <option value="">{placeholder}</option>
    {itemsByCategory(items).map(([category, group]) => (
      <optgroup key={category} label={category}>
        {group.map((item) => (
          <option key={item._id} value={item._id}>
            {item.name} ({item.unit})
          </option>
        ))}
      </optgroup>
    ))}
  </select>
);

export const EmptyState = ({ icon: Icon, title, children }) => (
  <div className="flex flex-col gap-2 items-center px-4 py-10 text-center">
    {Icon && <Icon className="w-9 h-9 text-gray-300" />}
    <p className="font-semibold text-gray-700">{title}</p>
    {children && <div className="max-w-md text-sm text-gray-500">{children}</div>}
  </div>
);
