import { CalendarDays, Image as ImageIcon, Moon, Pencil, Sun, Trash2 } from "lucide-react";

const SLOTS = [
  { key: "lunch", label: "Lunch", Icon: Sun },
  { key: "dinner", label: "Dinner", Icon: Moon },
];

const dayLabel = (key) =>
  new Date(`${key}T00:00:00`).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

const SlotRow = ({ day, slot, busy, onDelete }) => {
  const menu = day[slot.key];
  return (
    <div className="flex flex-wrap gap-2 items-center py-1">
      <span className="flex gap-1.5 items-center w-20 text-xs font-semibold text-gray-600">
        <slot.Icon className="w-3.5 h-3.5" />
        {slot.label}
      </span>
      {menu ? (
        <>
          <span className="flex-1 min-w-0 text-sm text-gray-800 truncate" title={menu.items.map((item) => item.name).join(", ")}>
            <b>{menu.items.length}</b> {menu.items.length === 1 ? "dish" : "dishes"}: {menu.items.map((item) => item.name).join(", ")}
          </span>
          <button
            type="button"
            onClick={() => onDelete(day.date, slot.key)}
            disabled={busy}
            aria-label={`Delete the ${slot.label.toLowerCase()} menu`}
            className="flex gap-1 items-center px-2.5 py-1 text-xs font-semibold text-red-600 rounded-lg border border-red-200 hover:bg-red-50 disabled:opacity-50"
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
        </>
      ) : (
        <span className="flex-1 text-sm text-gray-400">Not published</span>
      )}
    </div>
  );
};

export const PublishedMenus = ({ menus, isLoading, editingDate, busy, onEditDay, onDelete }) => (
  <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <div className="flex flex-wrap gap-2 items-center mb-2">
      <CalendarDays className="w-5 h-5 text-theme-color-1" />
      <p className="text-base font-bold text-gray-900">Published menus</p>
      <span className="text-xs text-gray-400">Last 3 days and next 2 weeks</span>
    </div>
    {isLoading ? (
      <p className="text-sm text-gray-500">Loading published menus...</p>
    ) : menus.length === 0 ? (
      <p className="text-sm text-gray-500">No menus published for these dates yet.</p>
    ) : (
      <div className="divide-y divide-gray-100">
        {menus.map((day) => (
          <div key={day.date} className="py-2">
            <div className="flex flex-wrap gap-2 items-center">
              <p className="text-sm font-bold text-gray-900">{dayLabel(day.date)}</p>
              {day.photos.length > 0 && (
                <span className="flex gap-1 items-center text-xs text-gray-500">
                  <ImageIcon className="w-3.5 h-3.5" />
                  {day.photos.length} {day.photos.length === 1 ? "photo" : "photos"}
                </span>
              )}
              <span className="flex-1" />
              {editingDate === day.date ? (
                <span className="px-2 py-1 text-xs font-semibold text-amber-800 bg-amber-50 rounded-lg">Editing</span>
              ) : (
                (day.lunch || day.dinner) && (
                  <button
                    type="button"
                    onClick={() => onEditDay(day)}
                    disabled={busy}
                    className="flex gap-1 items-center px-2.5 py-1 text-xs font-semibold rounded-lg border text-theme-color-1 border-theme-color-1 hover:bg-green-50 disabled:opacity-50"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit day
                  </button>
                )
              )}
            </div>
            {SLOTS.map((slot) => (
              <SlotRow key={slot.key} day={day} slot={slot} busy={busy} onDelete={onDelete} />
            ))}
          </div>
        ))}
      </div>
    )}
  </div>
);

export default PublishedMenus;
