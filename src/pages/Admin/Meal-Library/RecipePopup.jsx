import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ChefHat, Copy, X } from "lucide-react";
import Popup from "../../../components/common/Popup/Popup";
import { ItemSelect } from "../Inventory/InventoryParts";
import { errorText, inputClass, inventoryApi, useInventoryQuery } from "../Inventory/inventoryShared";

const toText = (quantities = {}) => Object.fromEntries(Object.entries(quantities).map(([slug, value]) => [slug, String(value)]));

const RecipeEditor = ({ data, onClose, onSaved }) => {
  const navigate = useNavigate();
  const [lines, setLines] = useState(() => data.lines.map((line) => ({ itemId: String(line.itemId), quantities: toText(line.quantities) })));
  const [isSaving, setIsSaving] = useState(false);

  const itemMap = new Map(data.stockItems.map((item) => [String(item._id), item]));
  const usedSlugs = new Set(lines.flatMap((line) => Object.entries(line.quantities).filter(([, value]) => value !== "").map(([slug]) => slug)));
  const columns = data.carbTypes.filter((carbType) => carbType.isActive || usedSlugs.has(carbType.slug));
  const available = data.stockItems.filter((item) => item.isActive && !lines.some((line) => line.itemId === String(item._id)));
  const isVeg = data.dish.dietType !== "non-veg";

  const setQuantity = (index, slug, value) =>
    setLines((current) => current.map((line, i) => (i === index ? { ...line, quantities: { ...line.quantities, [slug]: value } } : line)));

  const fillRow = (index) =>
    setLines((current) =>
      current.map((line, i) => {
        if (i !== index) return line;
        const first = columns.map((column) => line.quantities[column.slug]).find((value) => value !== undefined && value !== "");
        if (first === undefined) return line;
        return { ...line, quantities: { ...line.quantities, ...Object.fromEntries(columns.map((column) => [column.slug, first])) } };
      })
    );

  const addLine = (itemId) => itemId && setLines((current) => [...current, { itemId, quantities: {} }]);
  const removeLine = (index) => setLines((current) => current.filter((_, i) => i !== index));

  const save = async () => {
    if (isSaving) return;
    try {
      setIsSaving(true);
      const result = await inventoryApi.put(`recipes/${data.dish._id}`, { lines });
      toast.success(result.lineCount ? `Recipe saved with ${result.lineCount} ingredient${result.lineCount === 1 ? "" : "s"}.` : "Recipe cleared.");
      onSaved();
    } catch (error) {
      toast.error(errorText(error, "Could not save the recipe."));
      setIsSaving(false);
    }
  };

  return (
    <Popup
      isOpen
      onClose={isSaving ? () => {} : onClose}
      title={`Recipe · ${data.dish.name}`}
      maxWidthClass="max-w-4xl"
      content={
        data.stockItems.length === 0 ? (
          <div className="flex flex-col gap-2 items-center py-8 text-center">
            <ChefHat className="w-9 h-9 text-gray-300" />
            <p className="font-semibold text-gray-700">Add stock items first</p>
            <p className="max-w-sm text-sm text-gray-500">Recipes are built from your stock items, such as paneer, capsicum and soy sauce.</p>
            <button type="button" onClick={() => navigate("/dashboard/inventory")} className="mt-2 text-sm font-semibold text-theme-color-1 hover:underline">
              Go to Inventory →
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Raw quantities for <b>one serving</b>, for each carb type. Leave a box empty if that carb type doesn't use the ingredient. Stock is taken out with
              these figures after every delivery.
            </p>
            <p className="text-xs text-gray-500">
              {isVeg
                ? "Veg dish: counted for veg customers, and for non-veg customers too when the meal has no non-veg dish in the same category."
                : "Non-veg dish: counted for non-veg customers only."}
            </p>

            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-semibold text-left text-gray-500">
                    <th className="px-3 py-2 min-w-[160px]">Ingredient</th>
                    {columns.map((column) => (
                      <th key={column.slug} className="px-2 py-2 min-w-[110px]">
                        <span className="inline-block px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: column.color || "#6b7280" }}>
                          {column.shortCode}
                        </span>
                        <span className="block mt-0.5 font-normal text-gray-400 truncate max-w-[130px]" title={column.name}>
                          {column.name}
                          {!column.isActive && " (archived)"}
                        </span>
                      </th>
                    ))}
                    <th className="px-2 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {lines.map((line, index) => {
                    const item = itemMap.get(line.itemId);
                    return (
                      <tr key={line.itemId}>
                        <td className="px-3 py-2">
                          <p className="font-semibold text-gray-900">{item ? item.name : "Deleted item"}</p>
                          <p className="text-xs text-gray-500">per serving, in {item ? item.recipeUnit : ""}</p>
                        </td>
                        {columns.map((column) => (
                          <td key={column.slug} className="px-2 py-2">
                            <div className="flex gap-1 items-center">
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={line.quantities[column.slug] ?? ""}
                                onChange={(e) => setQuantity(index, column.slug, e.target.value)}
                                className={`${inputClass} text-right`}
                                placeholder="—"
                              />
                              <span className="text-xs text-gray-400">{item ? item.recipeUnit : ""}</span>
                            </div>
                          </td>
                        ))}
                        <td className="px-2 py-2 whitespace-nowrap">
                          <button type="button" onClick={() => fillRow(index)} className="p-2 text-gray-500 rounded-lg hover:bg-gray-100" title="Use the first figure for every carb type">
                            <Copy className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => removeLine(index)} className="p-2 text-red-500 rounded-lg hover:bg-red-50" aria-label="Remove ingredient">
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {lines.length === 0 && (
                    <tr>
                      <td colSpan={columns.length + 2} className="px-3 py-6 text-center text-gray-500">
                        No ingredients yet. Add the first one below.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <div className="w-72">
                <ItemSelect items={available} value="" onChange={addLine} placeholder="+ Add ingredient" />
              </div>
              <p className="text-xs text-gray-400">The copy button fills every carb type with the first figure in that row.</p>
            </div>
          </div>
        )
      }
      buttons={
        data.stockItems.length === 0
          ? [{ label: "Close", onClick: onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" }]
          : [
              { label: "Cancel", onClick: isSaving ? () => {} : onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" },
              { label: isSaving ? "Saving..." : "Save recipe", onClick: save, className: "bg-theme-color-1 text-white hover:bg-black" },
            ]
      }
    />
  );
};

export const RecipePopup = ({ dish, onClose, onSaved }) => {
  const { data, isLoading, isError } = useInventoryQuery(`recipes/${dish._id}`, undefined, { staleTime: 0 });
  if (isLoading || isError || !data) {
    return (
      <Popup
        isOpen
        onClose={onClose}
        title={`Recipe · ${dish.name}`}
        maxWidthClass="max-w-md"
        content={<p className="py-6 text-center text-gray-500">{isError ? "Could not load the recipe." : "Loading recipe..."}</p>}
        buttons={[{ label: "Close", onClick: onClose, className: "bg-gray-100 text-gray-700 hover:bg-gray-200" }]}
      />
    );
  }
  return <RecipeEditor data={data} onClose={onClose} onSaved={onSaved} />;
};
