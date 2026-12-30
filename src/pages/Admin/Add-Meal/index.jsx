import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { FileUpload } from "../../../components";
import { VegNonVegIcon } from "../../../components/common/VegNonVegIcon/VegNonVegIcon";
import { fetchDayMenu, useAddMeal, useMenuActions, useMenuPhotos, usePublishedMenus } from "./useAddMeal";
import { PublishedMenus } from "./PublishedMenus";
import { useMealLibrary } from "../Meal-Library/useMealLibrary";
import { MealItemForm, emptyMealItemForm } from "../Meal-Library/MealItemForm";
import { failureText, uploadAdminImage } from "../../../utils/imageUpload";
import { ArrowLeft, ArrowRight, ArrowLeftRight, Check, Copy, Search, Plus, X, BookOpen, Pencil } from "lucide-react";

const STEPS = [
  { key: 1, label: "Upload Menu" },
  { key: 2, label: "Add Items" },
  { key: 3, label: "Meal Details" },
  { key: 4, label: "Save to Library" },
  { key: 5, label: "Review & Publish" },
];

const SLOT_OPTIONS = [
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
  { value: "both", label: "Both" },
];

const SLOT_LABELS = { lunch: "Lunch", dinner: "Dinner", both: "Lunch & Dinner" };

const fieldClass = "w-full px-3 py-2 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1";

const getCurrentDate = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const shiftDate = (key, days) => {
  const [y, m, d] = key.split("-").map(Number);
  const next = new Date(y, m - 1, d + days);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
};

const slotFromLibrary = (libItem) => (libItem.mealType === "lunch" || libItem.mealType === "dinner" ? libItem.mealType : "both");

const swapSlot = (slot) => (slot === "lunch" ? "dinner" : slot === "dinner" ? "lunch" : slot);

const inLunch = (slot) => slot === "lunch" || slot === "both";
const inDinner = (slot) => slot === "dinner" || slot === "both";

const dishCount = (count) => `${count} ${count === 1 ? "dish" : "dishes"}`;

const formFromPublishedItem = (item) => ({
  ...emptyMealItemForm(),
  name: item.name || "",
  category: item.category || "",
  dietType: String(item.type || "").toLowerCase().includes("non") ? "non-veg" : "veg",
  servingSize: item.weight || "",
  description: item.description || "",
  imageUrl: item.imageUrl || "",
  nutrition: {
    kcal: item.nutrition?.kcal ?? "",
    protein: item.nutrition?.protein ?? "",
    carbs: item.nutrition?.carbs ?? "",
    fat: item.nutrition?.fat ?? "",
  },
  tags: item.tags || [],
  cuisines: item.cuisines || [],
  cookingStyles: item.cookingStyles || [],
  dishTypes: item.dishTypes || [],
});

const formatDisplayDate = (value) =>
  value ? new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";

const buildFormFromLibraryItem = (libItem) => ({
  name: libItem.name,
  category: libItem.category,
  dietType: libItem.dietType,
  mealType: libItem.mealType,
  price: libItem.price ?? "",
  prepTimeMinutes: libItem.prepTimeMinutes ?? "",
  servingSize: libItem.servingSize || "",
  description: libItem.description || "",
  imageUrl: libItem.imageUrl || "",
  nutrition: {
    kcal: libItem.nutrition?.kcal ?? "",
    protein: libItem.nutrition?.protein ?? "",
    carbs: libItem.nutrition?.carbs ?? "",
    fat: libItem.nutrition?.fat ?? "",
  },
  customization: {
    proteins: libItem.customization?.proteins || [],
    carbs: libItem.customization?.carbs || [],
    veggies: libItem.customization?.veggies || [],
  },
  addOns: libItem.addOns || [],
  tags: libItem.tags || [],
  cuisines: libItem.cuisines || [],
  cookingStyles: libItem.cookingStyles || [],
  dishTypes: libItem.dishTypes || [],
  status: libItem.status || "active",
});

const SlotToggle = ({ value, onChange }) => (
  <div className="flex overflow-hidden flex-shrink-0 rounded-lg border border-gray-300" role="group" aria-label="Serve at">
    {SLOT_OPTIONS.map((option) => (
      <button
        key={option.value}
        type="button"
        aria-pressed={value === option.value}
        onClick={() => onChange(option.value)}
        className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
          value === option.value ? "bg-theme-color-1 text-white" : "bg-white text-gray-600 hover:bg-gray-50"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

const AddMeal = () => {
  const navigate = useNavigate();
  const { publishMenu, isPublishing } = useAddMeal();
  const { items: libraryItems, categories, createItem, updateItem } = useMealLibrary();

  const [step, setStep] = useState(1);
  const [date, setDate] = useState(getCurrentDate());
  const [referenceImages, setReferenceImages] = useState([]);
  const [dayItems, setDayItems] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [newItemName, setNewItemName] = useState("");
  const [librarySearch, setLibrarySearch] = useState("");
  const [isSavingLibrary, setIsSavingLibrary] = useState(false);
  const [published, setPublished] = useState(null);
  const [editingDate, setEditingDate] = useState(null);
  const [isMenuBusy, setIsMenuBusy] = useState(false);
  const [copyFrom, setCopyFrom] = useState("");
  const [swapOnCopy, setSwapOnCopy] = useState(true);
  const [isCopying, setIsCopying] = useState(false);

  const today = getCurrentDate();
  const { data: publishedMenus = [], isLoading: isLoadingMenus } = usePublishedMenus(shiftDate(today, -3), shiftDate(today, 14));
  const { data: existingPhotos = [] } = useMenuPhotos(date);
  const { deleteMenu, deletePhoto, refresh: refreshMenus } = useMenuActions();
  const existingDay = publishedMenus.find((day) => day.date === date && (day.lunch || day.dinner)) || null;
  const isEditingCurrent = editingDate === date;

  const defaultCopySource =
    [...publishedMenus].reverse().find((day) => day.date < date && (day.lunch || day.dinner))?.date || shiftDate(date, -1);
  const copySource = copyFrom || defaultCopySource;

  const lunchItems = dayItems.filter((item) => inLunch(item.slot));
  const dinnerItems = dayItems.filter((item) => inDinner(item.slot));

  const dayItemFromPublished = (item) => {
    const name = String(item.name || "").trim().toLowerCase();
    const libItem = libraryItems.find((entry) => entry.name.trim().toLowerCase() === name);
    return libItem
      ? { libraryId: libItem._id, imageFile: null, form: buildFormFromLibraryItem(libItem) }
      : { libraryId: null, imageFile: null, form: formFromPublishedItem(item) };
  };

  const itemsFromDay = (day, swap) => {
    const merged = new Map();
    ["lunch", "dinner"].forEach((slot) => {
      (day[slot]?.items || []).forEach((item) => {
        const key = String(item.name || "").trim().toLowerCase();
        if (!key) return;
        const entry = merged.get(key);
        if (entry) {
          if (entry.slot !== slot) entry.slot = "both";
        } else {
          merged.set(key, { item, slot });
        }
      });
    });
    return [...merged.values()].map(({ item, slot }) => ({ ...dayItemFromPublished(item), slot: swap ? swapSlot(slot) : slot }));
  };

  const changeDate = (value) => {
    setDate(value);
    setEditingDate(null);
    setCopyFrom("");
  };

  const editDay = (day) => {
    setDate(day.date);
    setDayItems(itemsFromDay(day, false));
    setReferenceImages([]);
    setSelectedIndex(0);
    setPublished(null);
    setEditingDate(day.date);
    setCopyFrom("");
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const copyDay = async () => {
    if (!copySource || copySource >= date) {
      toast.error("Choose a day before the menu date.");
      return;
    }
    try {
      setIsCopying(true);
      const source = await fetchDayMenu(copySource);
      if (!source || (!source.lunch && !source.dinner)) {
        toast.error(`No menu was published on ${formatDisplayDate(copySource)}.`);
        return;
      }
      if (dayItems.length > 0 && !window.confirm("Replace the dishes you've added with the ones from that day?")) return;
      const copied = itemsFromDay(source, swapOnCopy);
      setDayItems(copied);
      setSelectedIndex(0);
      toast.success(
        `Copied ${dishCount(copied.length)} from ${formatDisplayDate(copySource)}${swapOnCopy ? ", with lunch and dinner swapped" : ""}.`
      );
    } catch (err) {
      toast.error(failureText(err, "Could not copy that day."));
    } finally {
      setIsCopying(false);
    }
  };

  const deletePublished = async (dateKey, slot) => {
    const confirmText = `Delete the ${slot} menu for ${formatDisplayDate(dateKey)}? Customers will stop seeing these dishes. The day's photos stay until you remove them.`;
    if (!window.confirm(confirmText)) return;
    try {
      setIsMenuBusy(true);
      await deleteMenu(dateKey, slot);
      toast.success(`${slot === "lunch" ? "Lunch" : "Dinner"} menu deleted.`);
    } catch (err) {
      toast.error(failureText(err, "Could not delete the menu."));
    } finally {
      setIsMenuBusy(false);
    }
  };

  const removeExistingPhoto = async (url) => {
    if (!window.confirm("Remove this photo from the menu? Customers will stop seeing it.")) return;
    try {
      setIsMenuBusy(true);
      await deletePhoto(date, url);
      toast.success("Photo removed.");
    } catch (err) {
      toast.error(failureText(err, "Could not remove the photo."));
    } finally {
      setIsMenuBusy(false);
    }
  };

  const librarySuggestions = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    return libraryItems.filter((it) => !q || it.name.toLowerCase().includes(q));
  }, [libraryItems, librarySearch]);

  const addFromLibrary = (libItem) => {
    if (dayItems.some((d) => d.libraryId === libItem._id)) {
      toast.error("Already added.");
      return;
    }
    setDayItems((prev) => [...prev, { libraryId: libItem._id, imageFile: null, form: buildFormFromLibraryItem(libItem), slot: slotFromLibrary(libItem) }]);
    setLibrarySearch("");
  };

  const addNewItem = () => {
    const name = newItemName.trim();
    if (!name) return;
    const form = { ...emptyMealItemForm(), name, category: categories[0]?.name || "" };
    setDayItems((prev) => {
      const next = [...prev, { libraryId: null, imageFile: null, form, slot: "both" }];
      setSelectedIndex(next.length - 1);
      return next;
    });
    setNewItemName("");
  };

  const removeDayItem = (idx) => setDayItems((prev) => prev.filter((_, i) => i !== idx));

  const setItemSlot = (idx, slot) => setDayItems((prev) => prev.map((d, i) => (i === idx ? { ...d, slot } : d)));

  const swapAll = () => setDayItems((prev) => prev.map((d) => ({ ...d, slot: swapSlot(d.slot) })));

  const selectedItem = dayItems[selectedIndex] || null;

  const updateSelectedForm = (updater) =>
    setDayItems((prev) =>
      prev.map((d, i) => (i === selectedIndex ? { ...d, form: typeof updater === "function" ? updater(d.form) : updater } : d))
    );

  const setSelectedImageFile = (file) =>
    setDayItems((prev) => prev.map((d, i) => (i === selectedIndex ? { ...d, imageFile: file } : d)));

  const handleSaveToLibrary = async () => {
    try {
      setIsSavingLibrary(true);
      const updated = await Promise.all(
        dayItems.map(async (d) => {
          let imageUrl = d.form.imageUrl;
          if (d.imageFile) {
            imageUrl = await uploadAdminImage(d.imageFile, "meal");
          }
          const payload = {
            ...d.form,
            imageUrl,
            price: Number(d.form.price) || 0,
            prepTimeMinutes: Number(d.form.prepTimeMinutes) || undefined,
            nutrition: {
              kcal: Number(d.form.nutrition.kcal) || 0,
              protein: Number(d.form.nutrition.protein) || 0,
              carbs: Number(d.form.nutrition.carbs) || 0,
              fat: Number(d.form.nutrition.fat) || 0,
            },
          };
          if (d.libraryId) {
            await updateItem(d.libraryId, payload);
            return { ...d, form: { ...d.form, imageUrl }, imageFile: null };
          }
          const created = await createItem(payload);
          return { ...d, libraryId: created._id, form: { ...d.form, imageUrl }, imageFile: null };
        })
      );
      setDayItems(updated);
      toast.success("Saved to Meal Library.");
      setStep(5);
    } catch (err) {
      console.error("Error saving to meal library:", err);
      toast.error(failureText(err, "Failed to save to Meal Library."));
    } finally {
      setIsSavingLibrary(false);
    }
  };

  const handlePublish = async () => {
    try {
      const prepared = await Promise.all(
        dayItems.map(async (d) => ({
          slot: d.slot,
          item: {
            name: d.form.name,
            weight: d.form.servingSize || "1 serving",
            type: d.form.dietType,
            description: d.form.description || "",
            imageUrl: d.imageFile ? await uploadAdminImage(d.imageFile, "meal") : d.form.imageUrl || "",
            nutrition: {
              kcal: Number(d.form.nutrition.kcal) || 0,
              protein: Number(d.form.nutrition.protein) || 0,
              carbs: Number(d.form.nutrition.carbs) || 0,
              fat: Number(d.form.nutrition.fat) || 0,
            },
            tags: d.form.tags || [],
            cuisines: d.form.cuisines || [],
            cookingStyles: d.form.cookingStyles || [],
            dishTypes: d.form.dishTypes || [],
            category: d.form.category || "",
            ...(d.libraryId ? { libraryItemId: d.libraryId } : {}),
          },
        }))
      );
      const lunch = prepared.filter((entry) => inLunch(entry.slot)).map((entry) => entry.item);
      const dinner = prepared.filter((entry) => inDinner(entry.slot)).map((entry) => entry.item);
      await publishMenu({ date, lunch, dinner, referenceImages });
      toast.success(`Menu ${existingDay ? "updated" : "published"}: ${dishCount(lunch.length)} for lunch, ${dishCount(dinner.length)} for dinner.`);
      setPublished({ lunch: lunch.length, dinner: dinner.length });
      setEditingDate(null);
      refreshMenus(date);
    } catch (err) {
      console.error("Error publishing menu:", err);
      toast.error(failureText(err, "Failed to publish menu."));
    }
  };

  const handleStartNew = () => {
    setStep(1);
    setEditingDate(null);
    setDayItems([]);
    setReferenceImages([]);
    setSelectedIndex(0);
    setPublished(null);
    setCopyFrom("");
  };

  const slotNotice = (slot, items) => {
    if (items.length > 0) return null;
    const label = slot === "lunch" ? "lunch" : "dinner";
    return existingDay?.[slot]
      ? `The published ${label} menu for this day will be removed.`
      : `No ${label} dishes. Customers will see no ${label} menu for this day.`;
  };

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-6 w-full">
          <div className="flex flex-wrap gap-3 justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Upload Menu</h2>
              <p className="text-sm text-gray-500">
                Upload the day's photo, add the day's dishes, choose lunch, dinner or both for each, and publish both meals at once.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/dashboard/meal-library")}
              className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50"
            >
              <BookOpen className="w-4 h-4" />
              Meal Library
            </button>
          </div>

          <PublishedMenus
            menus={publishedMenus}
            isLoading={isLoadingMenus}
            editingDate={editingDate}
            busy={isMenuBusy}
            onEditDay={editDay}
            onDelete={deletePublished}
          />

          {isEditingCurrent && (
            <div className="flex flex-wrap gap-3 justify-between items-center p-4 bg-amber-50 rounded-2xl border border-amber-200">
              <p className="flex gap-2 items-center text-sm text-amber-900">
                <Pencil className="w-4 h-4" />
                Editing the published menu for <b>{formatDisplayDate(date)}</b>. Publishing replaces lunch and dinner for customers.
              </p>
              <button
                type="button"
                onClick={handleStartNew}
                className="px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white rounded-lg border border-amber-300 hover:bg-amber-100"
              >
                Cancel editing
              </button>
            </div>
          )}

          <div className="flex overflow-x-auto gap-2 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
            {STEPS.map((s) => (
              <div key={s.key} className="flex flex-1 gap-2 items-center min-w-[140px]">
                <div
                  className={`flex flex-shrink-0 justify-center items-center w-7 h-7 rounded-full text-xs font-bold ${
                    step === s.key ? "bg-theme-color-1 text-white" : step > s.key ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {step > s.key ? <Check className="w-4 h-4" /> : s.key}
                </div>
                <span className={`text-xs font-semibold whitespace-nowrap ${step === s.key ? "text-gray-900" : "text-gray-400"}`}>{s.label}</span>
              </div>
            ))}
          </div>

          <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <label className="block mb-1 text-xs font-medium text-gray-500">Menu date</label>
            <input type="date" value={date} onChange={(e) => changeDate(e.target.value)} className={`${fieldClass} sm:max-w-xs`} />
          </div>

          <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  Upload a photo of the day's menu. It's shown for both lunch and dinner on the Food Menu page, together with the dishes you
                  add next.
                </p>
                {existingDay && !isEditingCurrent && (
                  <div className="flex flex-wrap gap-3 justify-between items-center p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <p className="text-sm text-amber-800">
                      A menu is already published for this date (lunch: {dishCount(existingDay.lunch?.items.length || 0)}, dinner:{" "}
                      {dishCount(existingDay.dinner?.items.length || 0)}). Publishing again replaces it.
                    </p>
                    <button
                      type="button"
                      onClick={() => editDay(existingDay)}
                      className="flex gap-1 items-center px-3 py-1.5 text-xs font-semibold text-amber-900 bg-white rounded-lg border border-amber-300 hover:bg-amber-100"
                    >
                      <Pencil className="w-3 h-3" />
                      Edit it instead
                    </button>
                  </div>
                )}
                {existingPhotos.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-medium text-gray-500">Photos already published for {formatDisplayDate(date)}</p>
                    <div className="flex flex-wrap gap-3">
                      {existingPhotos.map((url) => (
                        <div key={url} className="relative w-24 h-24">
                          <img src={url} alt="Published menu" className="object-cover w-24 h-24 rounded-lg border border-gray-200" />
                          <button
                            type="button"
                            onClick={() => removeExistingPhoto(url)}
                            disabled={isMenuBusy}
                            aria-label="Remove photo"
                            className="flex absolute -top-2 -right-2 justify-center items-center w-6 h-6 text-white bg-gray-800 rounded-full hover:bg-red-600 disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-xs text-gray-400">New photos you add below are added to these.</p>
                  </div>
                )}
                <FileUpload
                  onFileChange={(files) => setReferenceImages(Array.isArray(files) ? files : files ? [files] : [])}
                  multiple
                  maxFiles={5}
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black"
                  >
                    Next: Add Items
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="flex gap-2 items-center text-sm font-semibold text-gray-800">
                    <Copy className="w-4 h-4 text-theme-color-1" />
                    Copy a previous day
                  </p>
                  <div className="flex flex-wrap gap-3 items-center mt-2">
                    <input
                      type="date"
                      value={copySource}
                      max={shiftDate(date, -1)}
                      onChange={(e) => setCopyFrom(e.target.value)}
                      className="px-3 py-1.5 text-sm text-gray-700 bg-white rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-theme-color-1"
                    />
                    <label className="flex gap-2 items-center text-sm text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={swapOnCopy}
                        onChange={(e) => setSwapOnCopy(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
                      />
                      Swap lunch and dinner
                    </label>
                    <button
                      type="button"
                      onClick={copyDay}
                      disabled={isCopying}
                      className="flex gap-1.5 items-center px-3 py-1.5 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black disabled:opacity-60"
                    >
                      {isCopying ? "Copying..." : "Copy dishes"}
                    </button>
                  </div>
                  <p className="mt-1.5 text-xs text-gray-500">
                    Loads that day's dishes with their lunch and dinner choices. Photos aren't copied. You can still change anything before
                    publishing.
                  </p>
                </div>

                <div>
                  <label className="block mb-1 text-xs font-medium text-gray-500">Add from Meal Library</label>
                  <div className="relative">
                    <div className="flex gap-2 items-center px-3 py-2 bg-white rounded-lg border border-gray-300">
                      <Search className="w-4 h-4 text-gray-400" />
                      <input
                        value={librarySearch}
                        onChange={(e) => setLibrarySearch(e.target.value)}
                        placeholder="Search Meal Library..."
                        className="w-full text-sm focus:outline-none"
                      />
                    </div>
                    {librarySearch && (
                      <div className="overflow-y-auto absolute z-20 mt-1 w-full max-h-56 bg-white rounded-lg border border-gray-200 shadow-lg">
                        {librarySuggestions.length === 0 ? (
                          <p className="px-3 py-2 text-sm text-gray-500">No matching items. Add a new one below.</p>
                        ) : (
                          librarySuggestions.map((it) => (
                            <button
                              key={it._id}
                              type="button"
                              onClick={() => addFromLibrary(it)}
                              className="flex gap-2 justify-between items-center px-3 py-2 w-full text-left hover:bg-gray-50"
                            >
                              <span className="text-sm text-gray-900">{it.name}</span>
                              <span className="text-xs text-gray-400">
                                {it.category} · {SLOT_LABELS[slotFromLibrary(it)]}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addNewItem()}
                    placeholder="Or type a brand-new item name..."
                    className={fieldClass}
                  />
                  <button
                    type="button"
                    onClick={addNewItem}
                    className="flex flex-shrink-0 gap-2 items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>

                <div>
                  <div className="flex flex-wrap gap-2 justify-between items-center mb-2">
                    <p className="text-sm font-semibold text-gray-700">
                      Day's dishes ({dayItems.length}) · Lunch: {lunchItems.length} · Dinner: {dinnerItems.length}
                    </p>
                    {dayItems.length > 0 && (
                      <button
                        type="button"
                        onClick={swapAll}
                        className="flex gap-1.5 items-center px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50"
                      >
                        <ArrowLeftRight className="w-3.5 h-3.5" />
                        Swap lunch ↔ dinner
                      </button>
                    )}
                  </div>
                  {dayItems.length === 0 ? (
                    <p className="py-6 text-sm text-center text-gray-400">No dishes added yet.</p>
                  ) : (
                    <div className="space-y-1">
                      {dayItems.map((d, idx) => (
                        <div key={idx} className="flex flex-wrap gap-2 justify-between items-center px-3 py-2 bg-gray-50 rounded-lg">
                          <div className="flex flex-wrap flex-1 gap-2 items-center min-w-0">
                            <VegNonVegIcon value={d.form.dietType} />
                            <span className="text-sm text-gray-900">{d.form.name}</span>
                            <span className="text-xs text-gray-400">{d.form.category || "No category"}</span>
                            {d.libraryId && (
                              <span className="px-2 py-0.5 text-[10px] font-semibold text-green-700 bg-green-100 rounded-full">From Library</span>
                            )}
                          </div>
                          <div className="flex gap-2 items-center">
                            <SlotToggle value={d.slot} onChange={(slot) => setItemSlot(idx, slot)} />
                            <button
                              type="button"
                              onClick={() => removeDayItem(idx)}
                              aria-label={`Remove ${d.form.name}`}
                              className="p-1 text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={dayItems.length === 0}
                    onClick={() => {
                      setSelectedIndex(0);
                      setStep(3);
                    }}
                    className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black disabled:opacity-50"
                  >
                    Next: Meal Details
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
                  <div className="space-y-1 lg:col-span-1">
                    {dayItems.map((d, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedIndex(idx)}
                        className={`block w-full text-left px-3 py-2 rounded-lg text-sm truncate ${
                          idx === selectedIndex ? "bg-green-50 text-theme-color-1 font-semibold" : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {d.form.name || "Untitled"}
                      </button>
                    ))}
                  </div>
                  <div className="lg:col-span-3">
                    {selectedItem ? (
                      <MealItemForm
                        form={selectedItem.form}
                        setForm={updateSelectedForm}
                        categories={categories}
                        imageFile={selectedItem.imageFile}
                        setImageFile={setSelectedImageFile}
                      />
                    ) : (
                      <p className="text-sm text-gray-500">Select an item to edit its details.</p>
                    )}
                  </div>
                </div>
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black"
                  >
                    Next: Save to Library
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-500">
                  Review the items below, then save them to your Meal Library so they can be reused on future days.
                </p>
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <table className="w-full text-sm divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {["Name", "Category", "Served at", "Status"].map((h) => (
                          <th key={h} className="px-3 py-2 text-xs font-semibold tracking-wide text-left text-gray-500 uppercase">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {dayItems.map((d, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2 text-gray-900">{d.form.name}</td>
                          <td className="px-3 py-2 text-gray-700">{d.form.category || "—"}</td>
                          <td className="px-3 py-2 text-gray-700">{SLOT_LABELS[d.slot]}</td>
                          <td className="px-3 py-2">
                            <span
                              className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                d.libraryId ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {d.libraryId ? "In Library" : "New"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveToLibrary}
                    disabled={isSavingLibrary}
                    className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black disabled:opacity-60"
                  >
                    {isSavingLibrary ? "Saving..." : "Save to Library"}
                  </button>
                </div>
              </div>
            )}

            {step === 5 &&
              (published ? (
                <div className="p-6 text-center bg-green-50 rounded-xl border border-green-100">
                  <p className="text-lg font-bold text-gray-900">Your menu is ready!</p>
                  <p className="mt-1 text-sm text-gray-600">
                    {formatDisplayDate(date)}: {dishCount(published.lunch)} for lunch, {dishCount(published.dinner)} for dinner.
                  </p>
                  <div className="flex gap-3 justify-center mt-4">
                    <button
                      type="button"
                      onClick={handleStartNew}
                      className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50"
                    >
                      Start New Menu
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/dashboard/meal-library")}
                      className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black"
                    >
                      View Meal Library
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500">Date</p>
                      <p className="font-semibold text-gray-900">{formatDisplayDate(date)}</p>
                    </div>
                    {[
                      { slot: "lunch", label: "Lunch", items: lunchItems },
                      { slot: "dinner", label: "Dinner", items: dinnerItems },
                    ].map(({ slot, label, items }) => (
                      <div key={slot} className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500">
                          {label} ({items.length})
                        </p>
                        <p className="text-sm font-semibold text-gray-900">
                          {items.length > 0 ? items.map((d) => d.form.name).join(", ") : "No dishes"}
                        </p>
                        {slotNotice(slot, items) && <p className="mt-1 text-xs text-amber-700">{slotNotice(slot, items)}</p>}
                      </div>
                    ))}
                  </div>
                  <p className="p-3 text-xs text-amber-700 bg-amber-50 rounded-lg border border-amber-100">
                    Publishing uploads your reference photo(s) and shows these dishes to customers on the Food Menu page under Lunch and
                    Dinner: name, category, veg or non-veg, serving size, description, nutrition, cuisine, cooking style, dish type and tags.
                    Item-level prices and customization stay private.
                  </p>
                  <div className="flex justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(4)}
                      className="flex gap-2 items-center px-5 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={isPublishing || (lunchItems.length === 0 && dinnerItems.length === 0)}
                      className="px-5 py-2 text-sm font-semibold text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-60"
                    >
                      {isPublishing ? "Publishing..." : "Publish Lunch & Dinner"}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default AddMeal;
