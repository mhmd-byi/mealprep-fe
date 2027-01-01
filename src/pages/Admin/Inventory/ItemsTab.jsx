import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Archive, ArchiveRestore, Package, Pencil, Plus, Tags, Trash2, Warehouse } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import { EmptyState, Field, FilterSelect, ResultCount, SearchBox, SortTh, useSort } from "./InventoryParts";
import {
  cardClass,
  errorText,
  formatDate,
  formatINR,
  formatQty,
  inputClass,
  inventoryApi,
  itemsByCategory,
  matchesSearch,
  outlineButton,
  primaryButton,
  sortRows,
  todayKey,
  useInventoryQuery,
  useInventoryRefresh,
} from "./inventoryShared";

const UNIT_LABELS = {
  kg: "kg (recipes in grams)",
  g: "g",
  L: "litre (recipes in ml)",
  ml: "ml",
  pcs: "pieces",
  packet: "packet",
  bunch: "bunch",
  dozen: "dozen",
  bottle: "bottle",
  box: "box",
};

const ItemFormPopup = ({ item, units, categories, onClose, onSaved }) => {
  const locked = Boolean(item && (item.entryCount > 0 || item.recipeCount > 0));
  const [form, setForm] = useState({
    name: item?.name || "",
    unit: item?.unit || "kg",
    categoryId: item?.categoryId ? String(item.categoryId) : categories[0]?._id || "",
    reorderLevel: item ? String(item.reorderLevel || "") : "",
    isActive: item ? item.isActive : true,
  });
  const [isSaving, setIsSaving] = useState(false);
  const set = (key) => (value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    if (isSaving) return;
    if (!form.name.trim()) return toast.error("Enter the item name.");
    try {
      setIsSaving(true);
      const body = { name: form.name, categoryId: form.categoryId || null, reorderLevel: form.reorderLevel === "" ? 0 : Number(form.reorderLevel), isActive: form.isActive };
      if (!locked) body.unit = form.unit;
      if (item) await inventoryApi.put(`items/${item._id}`, body);
      else await inventoryApi.post("items", body);
      toast.success(item ? "Item updated." : "Item added.");
      onSaved();
    } catch (error) {
      toast.error(errorText(error, "Could not save this item."));
      setIsSaving(false);
    }
  };

  return (
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title={item ? "Edit stock item" : "Add stock item"}
      maxWidthClass="max-w-lg"
      content={
        <div className="space-y-4">
          <Field label="Name">
            <input className={inputClass} maxLength={60} value={form.name} onChange={(e) => set("name")(e.target.value)} placeholder="e.g. Paneer" />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Category">
              <select className={inputClass} value={form.categoryId} onChange={(e) => set("categoryId")(e.target.value)}>
                <option value="">Other</option>
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Unit" hint={locked ? "Can't change once the item has entries or recipes." : "The unit you buy and count it in."}>
              <select className={inputClass} value={form.unit} disabled={locked} onChange={(e) => set("unit")(e.target.value)}>
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {UNIT_LABELS[unit] || unit}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label={`Low-stock level (${form.unit})`} hint="Shows a low-stock warning when the balance is at or below this. Leave empty for no warning.">
            <input type="number" min="0" step="any" className={inputClass} value={form.reorderLevel} onChange={(e) => set("reorderLevel")(e.target.value)} placeholder="e.g. 5" />
          </Field>
          {item && (
            <label className="flex gap-2 items-center text-sm text-gray-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => set("isActive")(e.target.checked)} className="rounded text-theme-color-1 focus:ring-theme-color-1" />
              Active (untick to archive it)
            </label>
          )}
        </div>
      }
      buttons={[
        { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isSaving ? "Saving..." : "Save", onClick: save, className: "bg-theme-color-1 text-white hover:bg-black" },
      ]}
    />
  );
};

const CategoriesPopup = ({ categories, onClose, onChanged }) => {
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState({});

  const run = async (action, success) => {
    try {
      await action();
      toast.success(success);
      onChanged();
      return true;
    } catch (error) {
      toast.error(errorText(error, "Could not save the category."));
      return false;
    }
  };

  return (
    <Popup
      isOpen
      onClose={onClose}
      title="Stock categories"
      maxWidthClass="max-w-lg"
      content={
        <div className="space-y-3">
          <div className="flex gap-2">
            <input className={inputClass} maxLength={40} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="New category, e.g. Frozen" />
            <button
              type="button"
              className={primaryButton}
              disabled={!newName.trim()}
              onClick={() => run(() => inventoryApi.post("categories", { name: newName }), "Category added.").then((ok) => ok && setNewName(""))}
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          <div className="rounded-xl border border-gray-100 divide-y divide-gray-100">
            {categories.map((category) => (
              <div key={category._id} className="flex gap-2 items-center px-3 py-2">
                {editing[category._id] !== undefined ? (
                  <>
                    <input
                      className={inputClass}
                      maxLength={40}
                      value={editing[category._id]}
                      onChange={(e) => setEditing({ ...editing, [category._id]: e.target.value })}
                    />
                    <button
                      type="button"
                      className={outlineButton}
                      onClick={() =>
                        run(() => inventoryApi.put(`categories/${category._id}`, { name: editing[category._id] }), "Category renamed.").then(
                          (ok) => ok && setEditing(({ [category._id]: _removed, ...rest }) => rest)
                        )
                      }
                    >
                      Save
                    </button>
                  </>
                ) : (
                  <>
                    <p className="flex-1 text-sm font-semibold text-gray-900">{category.name}</p>
                    <span className="text-xs text-gray-400">
                      {category.itemCount} item{category.itemCount === 1 ? "" : "s"}
                    </span>
                    <button type="button" className="p-2 text-gray-500 rounded-lg hover:bg-gray-100" onClick={() => setEditing({ ...editing, [category._id]: category.name })} aria-label="Rename">
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className="p-2 text-red-500 rounded-lg hover:bg-red-50 disabled:opacity-30"
                      disabled={category.itemCount > 0}
                      title={category.itemCount > 0 ? "Move its items to another category first" : undefined}
                      onClick={() => window.confirm(`Delete the "${category.name}" category?`) && run(() => inventoryApi.remove(`categories/${category._id}`), "Category deleted.")}
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      }
      buttons={[{ label: "Done", onClick: onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" }]}
    />
  );
};

const OpeningPopup = ({ items, onClose, onSaved }) => {
  const existingDate = items.find((item) => item.opening)?.opening.date;
  const [date, setDate] = useState(existingDate || todayKey());
  const [rows, setRows] = useState(() =>
    Object.fromEntries(
      items.map((item) => [item._id, { quantity: item.opening ? String(item.opening.quantity) : "", unitCost: item.opening ? String(item.opening.unitCost || "") : "" }])
    )
  );
  const [isSaving, setIsSaving] = useState(false);
  const setRow = (id, key, value) => setRows((current) => ({ ...current, [id]: { ...current[id], [key]: value } }));
  const total = items.reduce((sum, item) => sum + (Number(rows[item._id]?.quantity) || 0) * (Number(rows[item._id]?.unitCost) || 0), 0);

  const save = async () => {
    if (isSaving) return;
    try {
      setIsSaving(true);
      const result = await inventoryApi.put("opening", {
        date,
        entries: items.map((item) => ({ itemId: item._id, quantity: rows[item._id].quantity, unitCost: rows[item._id].unitCost })),
      });
      toast.success(`Opening balances saved for ${result.saved} item${result.saved === 1 ? "" : "s"}.`);
      onSaved();
    } catch (error) {
      toast.error(errorText(error, "Could not save the opening balances."));
      setIsSaving(false);
    }
  };

  return (
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title="Opening balances"
      maxWidthClass="max-w-3xl"
      content={
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[200px_1fr] sm:items-end">
            <Field label="Opening date">
              <input type="date" className={inputClass} value={date} max={todayKey()} onChange={(e) => e.target.value && setDate(e.target.value)} />
            </Field>
            <p className="text-xs text-gray-500">
              What's on the shelf on the day you start using inventory. Every later day's opening is the previous day's closing, worked out automatically. Leave
              an item empty to skip it.
            </p>
          </div>
          <div className="space-y-4">
            {itemsByCategory(items).map(([category, group]) => (
              <div key={category}>
                <p className="mb-1 text-xs font-bold tracking-wide text-gray-500 uppercase">{category}</p>
                <div className="rounded-xl border border-gray-100 divide-y divide-gray-100">
                  {group.map((item) => (
                    <div key={item._id} className="grid grid-cols-1 gap-2 items-center px-3 py-2 sm:grid-cols-[1fr_150px_150px_100px]">
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <div className="flex gap-1.5 items-center">
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={`${inputClass} text-right`}
                          value={rows[item._id].quantity}
                          onChange={(e) => setRow(item._id, "quantity", e.target.value)}
                          placeholder="Quantity"
                        />
                        <span className="w-10 text-xs text-gray-500">{item.unit}</span>
                      </div>
                      <div className="flex gap-1.5 items-center">
                        <span className="text-xs text-gray-500">₹</span>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className={`${inputClass} text-right`}
                          value={rows[item._id].unitCost}
                          onChange={(e) => setRow(item._id, "unitCost", e.target.value)}
                          placeholder={`per ${item.unit}`}
                        />
                      </div>
                      <p className="text-sm text-right text-gray-600">
                        {formatINR((Number(rows[item._id].quantity) || 0) * (Number(rows[item._id].unitCost) || 0))}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-right text-gray-700">
            Opening stock value: <b>{formatINR(total)}</b>
          </p>
        </div>
      }
      buttons={[
        { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
        { label: isSaving ? "Saving..." : "Save opening balances", onClick: save, className: "bg-theme-color-1 text-white hover:bg-black" },
      ]}
    />
  );
};

const STATUS_OPTIONS = [
  { value: "", label: "All items" },
  { value: "active", label: "Active items only" },
  { value: "archived", label: "Archived items only" },
  { value: "low", label: "Low stock or below zero" },
  { value: "no-opening", label: "Opening balance not set" },
  { value: "no-recipe", label: "Not in any recipe" },
  { value: "in-recipe", label: "Used in recipes" },
];

const keepStatus = (status) => (item) => {
  if (status === "active") return item.isActive;
  if (status === "archived") return !item.isActive;
  if (status === "low") return item.isLow || item.balance < 0;
  if (status === "no-opening") return !item.opening;
  if (status === "no-recipe") return !item.recipeCount;
  if (status === "in-recipe") return item.recipeCount > 0;
  return true;
};

const SORT_VALUE = {
  name: (item) => item.name,
  unit: (item) => item.unit,
  balance: (item) => item.balance,
  reorderLevel: (item) => item.reorderLevel || null,
  opening: (item) => (item.opening ? item.opening.quantity : null),
  recipes: (item) => item.recipeCount || 0,
};

export const ItemsTab = ({ itemsData }) => {
  const refresh = useInventoryRefresh();
  const [form, setForm] = useState(null);
  const [showCategories, setShowCategories] = useState(false);
  const [showOpening, setShowOpening] = useState(false);
  const items = useMemo(() => itemsData?.items || [], [itemsData]);
  const activeItems = items.filter((item) => item.isActive);
  const { data: categoryRows = [] } = useInventoryQuery("categories");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, onSort] = useSort({ key: "name", dir: "asc" });
  const categories = useMemo(() => [...new Set(items.map((item) => item.categoryName || "Other"))].sort(), [items]);
  const visible = useMemo(
    () =>
      sortRows(
        items
          .filter((item) => matchesSearch(search, [item.name, item.categoryName]) && (!category || (item.categoryName || "Other") === category))
          .filter(keepStatus(status)),
        SORT_VALUE[sort.key],
        sort.dir
      ),
    [items, search, category, status, sort]
  );
  const filtered = Boolean(search || category || status);
  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setStatus("");
  };

  const toggle = async (item) => {
    try {
      await inventoryApi.put(`items/${item._id}`, { isActive: !item.isActive });
      toast.success(item.isActive ? `${item.name} archived.` : `${item.name} is active again.`);
      refresh();
    } catch (error) {
      toast.error(errorText(error, "Could not change this item."));
    }
  };

  const remove = async (item) => {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return;
    try {
      await inventoryApi.remove(`items/${item._id}`);
      toast.success("Item deleted.");
      refresh();
    } catch (error) {
      toast.error(errorText(error, "Could not delete this item."));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 justify-end">
        <button type="button" className={outlineButton} onClick={() => setShowCategories(true)}>
          <Tags className="w-4 h-4" />
          Categories
        </button>
        <button type="button" className={outlineButton} disabled={activeItems.length === 0} onClick={() => setShowOpening(true)}>
          <Warehouse className="w-4 h-4" />
          Opening balances
        </button>
        <button type="button" className={primaryButton} onClick={() => setForm({ item: null })}>
          <Plus className="w-4 h-4" />
          Add item
        </button>
      </div>

      <div className={cardClass}>
        {items.length === 0 ? (
          <EmptyState icon={Package} title="No stock items yet">
            Add everything your recipes use: paneer, chicken, vegetables, sauces, spices, oil, packaging. Then enter their opening balances.
          </EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <div className="mb-3 space-y-2">
              <div className="flex flex-wrap gap-2 items-center">
                <SearchBox value={search} onChange={setSearch} placeholder="Search items..." />
                <FilterSelect label="Category" value={category} onChange={setCategory} options={[{ value: "", label: "All categories" }, ...categories.map((name) => ({ value: name, label: name }))]} />
                <FilterSelect label="Status" value={status} onChange={setStatus} options={STATUS_OPTIONS} />
              </div>
              <ResultCount shown={visible.length} total={items.length} noun="items" filtered={filtered} onClear={clearFilters} />
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-100">
                  <SortTh label="Item" column="name" sort={sort} onSort={onSort} />
                  <SortTh label="Unit" column="unit" sort={sort} onSort={onSort} />
                  <SortTh label="In stock now" column="balance" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Low-stock level" column="reorderLevel" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Opening" column="opening" sort={sort} onSort={onSort} numeric />
                  <SortTh label="Recipes" column="recipes" sort={sort} onSort={onSort} numeric />
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((item) => (
                  <tr key={item._id} className={item.isActive ? "" : "opacity-60"}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">
                        {item.categoryName || "Other"}
                        {!item.isActive && " · Archived"}
                      </p>
                    </td>
                    <td className="py-2.5 pr-3 text-gray-600">{item.unit}</td>
                    <td className={`py-2.5 pr-3 text-right font-semibold whitespace-nowrap ${item.balance < 0 ? "text-red-600" : item.isLow ? "text-amber-600" : "text-gray-900"}`}>
                      {formatQty(item.balance, item.unit)}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-gray-600 whitespace-nowrap">{item.reorderLevel ? formatQty(item.reorderLevel, item.unit) : "—"}</td>
                    <td className="py-2.5 pr-3 text-xs text-right text-gray-600 whitespace-nowrap">
                      {item.opening ? `${formatQty(item.opening.quantity, item.unit)} on ${formatDate(item.opening.date)}` : <span className="text-amber-600">Not set</span>}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-right text-gray-600">{item.recipeCount ? `${item.recipeCount} dish${item.recipeCount === 1 ? "" : "es"}` : "—"}</td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button type="button" onClick={() => setForm({ item })} className="p-2 text-gray-500 rounded-lg hover:bg-gray-100" aria-label="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => toggle(item)} className="p-2 text-gray-500 rounded-lg hover:bg-gray-100" aria-label={item.isActive ? "Archive" : "Restore"}>
                        {item.isActive ? <Archive className="w-4 h-4" /> : <ArchiveRestore className="w-4 h-4" />}
                      </button>
                      {item.entryCount === 0 && item.recipeCount === 0 && (
                        <button type="button" onClick={() => remove(item)} className="p-2 text-red-500 rounded-lg hover:bg-red-50" aria-label="Delete">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visible.length === 0 && <p className="py-6 text-sm text-center text-gray-500">No items match.</p>}
          </div>
        )}
      </div>

      {form && (
        <ItemFormPopup
          key={form.item?._id || "new"}
          item={form.item}
          units={itemsData?.units || []}
          categories={categoryRows}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            refresh();
          }}
        />
      )}
      {showCategories && <CategoriesPopup categories={categoryRows} onClose={() => setShowCategories(false)} onChanged={refresh} />}
      {showOpening && (
        <OpeningPopup
          items={activeItems}
          onClose={() => setShowOpening(false)}
          onSaved={() => {
            setShowOpening(false);
            refresh();
          }}
        />
      )}
    </div>
  );
};
