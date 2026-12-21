import { useState } from "react";
import { History, Package, ReceiptText, Tags, TrendingUp, Truck } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { CatalogLogList } from "../CatalogLog/CatalogLogList";
import { ALACARTE_MODULES } from "../CatalogLog/catalogLogDisplay";
import { CategoriesTab } from "./CategoriesTab";
import { OrdersTab } from "./OrdersTab";
import { ProductsTab } from "./ProductsTab";
import { SalesTab } from "./SalesTab";
import { SettingsTab } from "./SettingsTab";

const TABS = [
  { key: "orders", label: "Orders", icon: ReceiptText },
  { key: "sales", label: "Sales", icon: TrendingUp },
  { key: "products", label: "Products", icon: Package },
  { key: "categories", label: "Categories", icon: Tags },
  { key: "settings", label: "Delivery settings", icon: Truck },
  { key: "history", label: "History", icon: History },
];

export const Alacarte = () => {
  const [tab, setTab] = useState("orders");

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-6 w-full">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">À la carte</h2>
            <p className="text-sm text-gray-500">Manage the products customers can order on their own, and the orders they place.</p>
          </div>

          <div data-tour="alacarte-tabs" className="flex flex-wrap gap-1.5">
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

          {tab === "orders" && <OrdersTab />}
          {tab === "sales" && <SalesTab />}
          {tab === "products" && <ProductsTab />}
          {tab === "categories" && <CategoriesTab />}
          {tab === "settings" && <SettingsTab />}
          {tab === "history" && <CatalogLogList modules={ALACARTE_MODULES} />}
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default Alacarte;
