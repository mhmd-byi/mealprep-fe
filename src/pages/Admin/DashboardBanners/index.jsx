import { useState } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { BANNER_HEIGHT, BANNER_WIDTH, DEFAULT_BANNERS, linkLabel } from "../../../dashboardBanners";
import { BannerFormPopup } from "./BannerFormPopup";
import { errorText, useAdminBanners, useBannerActions } from "./useBannersAdmin";

const primaryButton = "px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black disabled:opacity-50 whitespace-nowrap";
const outlineButton =
  "px-3 py-2 text-sm font-semibold bg-white rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white disabled:opacity-50 whitespace-nowrap";
const iconButton =
  "flex justify-center items-center w-9 h-9 bg-white rounded-lg border-2 border-gray-200 text-gray-600 hover:border-theme-color-1 hover:text-theme-color-1 disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-600";

export const ManageDashboardBanners = () => {
  const { data, isLoading } = useAdminBanners();
  const { saveBanner, setupStandardBanners, setBannerActive, deleteBanner, reorderBanners } = useBannerActions();
  const [form, setForm] = useState(null);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [busyId, setBusyId] = useState("");

  const banners = data?.banners || [];
  const maxBanners = data?.maxBanners || 8;
  const isEmpty = !isLoading && banners.length === 0;
  const isFull = banners.length >= maxBanners;
  const shownCount = banners.filter((banner) => banner.isActive).length;

  const runFor = async (id, action, failure) => {
    try {
      setBusyId(id);
      await action();
    } catch (error) {
      toast.error(errorText(error, failure));
    } finally {
      setBusyId("");
    }
  };

  const handleSetup = async () => {
    try {
      setIsSettingUp(true);
      await setupStandardBanners(DEFAULT_BANNERS);
      toast.success("The standard banners are saved. You can edit them now.");
    } catch (error) {
      toast.error(errorText(error, "Could not save the standard banners."));
    } finally {
      setIsSettingUp(false);
    }
  };

  const handleSave = async (payload) => {
    await saveBanner(form.banner?._id, payload);
    toast.success(form.banner ? "Banner updated." : "Banner added.");
    setForm(null);
  };

  const handleMove = (index, step) => {
    const ids = banners.map((banner) => banner._id);
    const target = index + step;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    runFor(banners[index]._id, () => reorderBanners(ids), "Could not change the order.");
  };

  const handleToggle = (banner) =>
    runFor(
      banner._id,
      async () => {
        await setBannerActive(banner._id, !banner.isActive);
        toast.success(banner.isActive ? "Banner hidden from customers." : "Banner is showing again.");
      },
      "Could not change this banner."
    );

  const handleDelete = (banner, index) => {
    const lastOne = banners.length === 1;
    const message = lastOne
      ? `Delete banner ${index + 1}? It's your last banner, so customers will see the 3 standard banners again. To show no banners, hide it instead.`
      : `Delete banner ${index + 1}? This cannot be undone.`;
    if (!window.confirm(message)) return;
    runFor(
      banner._id,
      async () => {
        await deleteBanner(banner._id);
        toast.success("Banner deleted.");
      },
      "Could not delete this banner."
    );
  };

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-6 w-full">
          <div className="flex flex-wrap gap-3 justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Dashboard Banners</h2>
              <p className="text-sm text-gray-500">
                The slider at the top of the customer dashboard, in the mobile app and on the web. Use wide images, {BANNER_WIDTH} × {BANNER_HEIGHT} px. Up to{" "}
                {maxBanners} banners.
              </p>
            </div>
            {!isLoading && (
              <button
                type="button"
                className={`${primaryButton} flex gap-2 items-center`}
                disabled={isFull || isSettingUp}
                title={isFull ? `You can have up to ${maxBanners} banners` : undefined}
                onClick={() => setForm({ banner: null })}
              >
                <Plus className="w-4 h-4" />
                Add banner
              </button>
            )}
          </div>

          {isEmpty && (
            <div className="p-5 space-y-4 bg-amber-50 rounded-2xl border border-amber-200">
              <div>
                <p className="font-bold text-amber-900">Customers see the 3 standard banners right now</p>
                <p className="text-sm text-amber-800">
                  Save them here to replace their images, change their buttons, reorder or hide them. If you add a new banner instead, the standard ones stop showing.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {DEFAULT_BANNERS.map((banner) => (
                  <img key={banner._id} src={banner.imageUrl} alt="" className="object-cover w-full rounded-lg border border-amber-200 aspect-[16/5]" />
                ))}
              </div>
              <button type="button" className={primaryButton} disabled={isSettingUp} onClick={handleSetup}>
                {isSettingUp ? "Saving..." : "Edit the standard banners"}
              </button>
            </div>
          )}

          {isLoading ? (
            <p className="py-10 text-center text-gray-500">Loading banners...</p>
          ) : (
            banners.length > 0 && (
              <>
                {shownCount === 0 && (
                  <p className="p-3 text-sm text-amber-800 bg-amber-50 rounded-xl border border-amber-200">
                    Every banner is hidden, so customers don't see a slider at all.
                  </p>
                )}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  {banners.map((banner, index) => {
                    const busy = busyId === banner._id;
                    return (
                      <div key={banner._id} className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
                        <div className="relative">
                          <img src={banner.imageUrl} alt="" className={`object-cover w-full aspect-[16/5] ${banner.isActive ? "" : "opacity-50 grayscale"}`} />
                          <span className="absolute top-2 left-2 px-2 py-0.5 text-xs font-bold text-white rounded-full bg-theme-color-1">{index + 1}</span>
                          {!banner.isActive && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 text-xs font-semibold text-gray-700 bg-white rounded-full">Hidden</span>
                          )}
                        </div>
                        <div className="p-4 space-y-3">
                          <p className="text-sm text-gray-600">
                            {banner.buttonLink ? (
                              <>
                                Button <b className="text-gray-900">"{banner.buttonText}"</b> opens <b className="text-gray-900">{linkLabel(banner.buttonLink)}</b>
                              </>
                            ) : (
                              "No button"
                            )}
                          </p>
                          <div className="flex flex-wrap gap-2 items-center">
                            <button type="button" className={iconButton} disabled={busy || index === 0} onClick={() => handleMove(index, -1)} aria-label="Move up">
                              <ArrowUp className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              className={iconButton}
                              disabled={busy || index === banners.length - 1}
                              onClick={() => handleMove(index, 1)}
                              aria-label="Move down"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>
                            <button type="button" className={`${outlineButton} flex gap-1.5 items-center`} disabled={busy} onClick={() => setForm({ banner })}>
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button type="button" className={`${outlineButton} flex gap-1.5 items-center`} disabled={busy} onClick={() => handleToggle(banner)}>
                              {banner.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              {banner.isActive ? "Hide" : "Show"}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              className="flex gap-1.5 items-center px-3 py-2 text-sm font-semibold text-red-600 rounded-lg border-2 border-red-200 hover:bg-red-50 disabled:opacity-50"
                              onClick={() => handleDelete(banner, index)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500">
                  Banners show in this order and change every 5 seconds. Hidden banners stay here, but customers don't see them.
                </p>
              </>
            )
          )}
        </div>
      </div>

      {form && <BannerFormPopup key={form.banner?._id || "new"} banner={form.banner} onClose={() => setForm(null)} onSave={handleSave} />}
    </DashboardLayoutComponent>
  );
};

export default ManageDashboardBanners;
