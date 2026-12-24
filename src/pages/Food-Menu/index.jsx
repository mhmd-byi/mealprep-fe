import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { todayKey } from "../../coupons";
import { MenuHero, STRIP_DAYS } from "./MenuHero";
import {
  DishCard,
  EmptyDay,
  ErrorState,
  FilterChips,
  LoadingState,
  PhotoSection,
  SlotTabs,
  SoftNotice,
} from "./MenuSections";
import { addDaysToKey, isNonVeg, parseDateKey, useDayMenu, useMenuImages } from "./useFoodMenu";

const formatDate = (dateKey) =>
  parseDateKey(dateKey).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

const FoodMenu = () => {
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [weekStart, setWeekStart] = useState(todayKey);
  const [slotChoice, setSlotChoice] = useState(null);
  const [diet, setDiet] = useState("all");
  const [viewerIndex, setViewerIndex] = useState(-1);
  const [dishPhoto, setDishPhoto] = useState(null);

  const images = useMenuImages(selectedDate);
  const menu = useDayMenu(selectedDate);

  const pickDate = (dateKey) => {
    setSelectedDate(dateKey);
    if (dateKey < weekStart || dateKey > addDaysToKey(weekStart, STRIP_DAYS - 1)) setWeekStart(dateKey);
  };

  const photos = images.data || [];
  const lunch = menu.data?.lunch || [];
  const dinner = menu.data?.dinner || [];
  const hasItems = lunch.length + dinner.length > 0;

  const slot = slotChoice || (lunch.length === 0 && dinner.length > 0 ? "dinner" : "lunch");
  const items = slot === "lunch" ? lunch : dinner;
  const vegCount = items.filter((item) => !isNonVeg(item)).length;
  const nonVegCount = items.length - vegCount;
  const showChips = vegCount > 0 && nonVegCount > 0;
  const activeDiet = showChips ? diet : "all";
  const shown = items.filter((item) => activeDiet === "all" || isNonVeg(item) === (activeDiet === "non-veg"));

  const loading = images.isLoading || menu.isLoading;
  const failed = images.isError && menu.isError;
  const retry = () => {
    images.refetch();
    menu.refetch();
  };

  const renderBody = () => {
    if (loading) return <LoadingState />;
    if (failed) return <ErrorState onRetry={retry} />;
    if (!hasItems && photos.length === 0) {
      return <EmptyDay dateLabel={formatDate(selectedDate)} selected={selectedDate} onPickDate={pickDate} />;
    }
    if (!hasItems) {
      return (
        <>
          <PhotoSection photos={photos} layout="grid" onOpen={setViewerIndex} />
          <SoftNotice title="Item details aren't added for this day yet">
            The photos above are all we have so far. Names and serving sizes will show here once they're added.
          </SoftNotice>
        </>
      );
    }
    return (
      <>
        <SlotTabs value={slot} counts={{ lunch: lunch.length, dinner: dinner.length }} onChange={setSlotChoice} />
        {photos.length > 0 ? <PhotoSection photos={photos} layout="row" onOpen={setViewerIndex} /> : null}
        <h2 className="text-[15px] font-semibold text-gray-900">On the menu · {formatDate(selectedDate)}</h2>
        {showChips ? (
          <FilterChips
            value={activeDiet}
            counts={{ all: items.length, veg: vegCount, "non-veg": nonVegCount }}
            onChange={setDiet}
          />
        ) : null}
        {items.length === 0 ? (
          <SoftNotice title={`${slot === "lunch" ? "Lunch" : "Dinner"} isn't added for this day yet`}>
            Check the other meal, or come back a little later.
          </SoftNotice>
        ) : (
          <div className="space-y-2.5">
            {shown.map((item) => (
              <DishCard key={item._id || item.name} item={item} onOpenImage={setDishPhoto} />
            ))}
          </div>
        )}
      </>
    );
  };

  return (
    <DashboardLayoutComponent>
      <div className="text-left">
        <MenuHero selected={selectedDate} weekStart={weekStart} onSelect={setSelectedDate} onPickDate={pickDate} />
        <div className="relative px-4 pt-3.5 pb-36 lg:px-5 lg:pt-6 lg:pb-8 -mt-7 -mb-28 lg:mb-0 bg-white rounded-t-[28px] shadow-[0_-8px_30px_rgba(0,0,0,0.14)] min-h-[55vh]">
          <div className="mx-auto space-y-3 max-w-3xl lg:space-y-[18px]">{renderBody()}</div>
        </div>
      </div>
      <Lightbox
        slides={photos.map(({ src }) => ({ src }))}
        open={viewerIndex >= 0}
        index={viewerIndex}
        close={() => setViewerIndex(-1)}
      />
      <Lightbox slides={dishPhoto ? [{ src: dishPhoto }] : []} open={Boolean(dishPhoto)} close={() => setDishPhoto(null)} />
    </DashboardLayoutComponent>
  );
};

export default FoodMenu;
