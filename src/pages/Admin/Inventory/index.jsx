import { useState } from "react";
import { Boxes, ClipboardCheck, Package, ShoppingCart, Trash2, UtensilsCrossed } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { EntriesTab } from "./EntriesTab";
import { ItemsTab } from "./ItemsTab";
import { StockCountTab } from "./StockCountTab";
import { StockTab } from "./StockTab";
import { UsageTab } from "./UsageTab";
import { useInventoryQuery } from "./inventoryShared";

const TABS = [
  { key: "stock", label: "Stock", icon: Boxes },
  { key: "purchases", label: "Purchases", icon: ShoppingCart },
  { key: "wastage", label: "Wastage", icon: Trash2 },
  { key: "count", label: "Stock count", icon: ClipboardCheck },
  { key: "usage", label: "Meal usage", icon: UtensilsCrossed },
  { key: "items", label: "Items & opening", icon: Package },
];

export const Inventory = () => {
  const [tab, setTab] = useState("stock");
  const { data: itemsData } = useInventoryQuery("items");
  const items = itemsData?.items || [];

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-5 w-full">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Inventory</h2>
            <p className="text-sm text-gray-500">
              Stock comes in through purchases and goes out automatically after each lunch and dinner delivery, using each dish's recipe for the customer's carb
              type. Recipes are set on each dish in the Meal Library.
            </p>
          </div>

          <div data-tour="inv-tabs" className="flex flex-wrap gap-2">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex gap-2 items-center px-4 py-2 text-sm font-semibold rounded-lg ${
                  tab === key ? "bg-theme-color-1 text-white" : "bg-white text-gray-700 border border-gray-200 hover:border-theme-color-1"
                }`}
              >
                <Icon className="flex-shrink-0 w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {tab === "stock" && <StockTab onGoTo={setTab} />}
          {tab === "purchases" && <EntriesTab key="purchase" kind="purchase" items={items} />}
          {tab === "wastage" && <EntriesTab key="wastage" kind="wastage" items={items} />}
          {tab === "count" && <StockCountTab />}
          {tab === "usage" && <UsageTab />}
          {tab === "items" && <ItemsTab itemsData={itemsData} />}
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default Inventory;
