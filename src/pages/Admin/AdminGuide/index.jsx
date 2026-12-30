import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import * as LucideIcons from "lucide-react";
import { ChevronDown, Compass, Lightbulb, ListChecks, Play, RotateCcw, Sparkles } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import SearchBar from "../../../components/common/SearchBar/SearchBar";
import sidebarData from "../../../components/common/Sidebar/data.json";
import { GOOD_TO_KNOW, GUIDE_GROUPS, GUIDE_INTRO, ROUTINE } from "../../../adminGuide";
import { TOUR_LIST, TOURS, resetSeenTours, tourForPath } from "../../../adminTours";
import { navTone } from "../../../navTones";

const withDetails = (module) => {
  const item = sidebarData.find((entry) => entry.path === module.path);
  return { ...module, name: item?.name || module.path, icon: item?.icon, tour: tourForPath(module.path) };
};

const explainerText = (sections = []) => sections.flatMap((section) => [section.title, ...(section.points || []), ...(section.steps || [])]);

const matches = (module, query) => {
  if (!query) return true;
  const haystack = [module.name, module.summary, module.note || "", ...module.can, ...explainerText(module.howItWorks)].join(" ").toLowerCase();
  return haystack.includes(query);
};

const HowItWorks = ({ sections }) => (
  <div className="space-y-2.5">
    <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">How it works</p>
    {sections.map((section) => (
      <div key={section.title} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
        <p className="text-sm font-bold text-gray-900">{section.title}</p>
        {section.points && (
          <ul className="pl-5 mt-1.5 space-y-1 text-sm text-gray-700 list-disc">
            {section.points.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {section.steps && (
          <ol className="pl-5 mt-1.5 space-y-1 text-sm text-gray-700 list-decimal">
            {section.steps.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ol>
        )}
      </div>
    ))}
  </div>
);

const primaryButton =
  "flex gap-2 items-center px-4 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:bg-black";
const outlineButton =
  "flex gap-2 items-center px-4 py-2 text-sm font-semibold bg-white rounded-lg border-2 text-theme-color-1 border-theme-color-1 hover:bg-theme-color-1 hover:text-white";

const ModuleCard = ({ module, open, onToggle, onOpenPage, onStartTour }) => {
  const Icon = LucideIcons[module.icon];
  return (
    <div className="overflow-hidden bg-white rounded-2xl border border-gray-100 shadow-sm">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex gap-3 items-center p-4 w-full text-left hover:bg-gray-50"
      >
        <span className={`flex flex-shrink-0 justify-center items-center w-10 h-10 rounded-xl ${navTone(module.path)}`}>
          {Icon && <Icon className="w-5 h-5" />}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block font-semibold text-gray-900">{module.name}</span>
          <span className="block text-sm text-gray-500">{module.summary}</span>
        </span>
        <ChevronDown className={`flex-shrink-0 w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="p-4 space-y-3 border-t border-gray-100">
          {module.howItWorks && <HowItWorks sections={module.howItWorks} />}
          <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase">What you can do</p>
          <ul className="pl-5 space-y-1.5 text-sm text-gray-700 list-disc">
            {module.can.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          {module.note && (
            <div className="flex gap-2 p-3 text-sm text-amber-900 bg-amber-50 rounded-lg">
              <Lightbulb className="flex-shrink-0 mt-0.5 w-4 h-4" />
              <p>{module.note}</p>
            </div>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={onOpenPage} className={primaryButton}>
              Open {module.name}
            </button>
            {module.tour && (
              <button type="button" onClick={onStartTour} className={outlineButton}>
                <Play className="w-4 h-4" />
                Take the tour
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminGuide = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [openPaths, setOpenPaths] = useState(() => new Set());

  const query = searchQuery.trim().toLowerCase();

  const groups = useMemo(
    () =>
      GUIDE_GROUPS.map((group) => ({ ...group, modules: group.modules.map(withDetails) })).map((group) => ({
        ...group,
        modules: group.modules.filter((module) => matches(module, query)),
      })),
    [query]
  );

  const visibleGroups = groups.filter((group) => group.modules.length > 0);
  const allPaths = GUIDE_GROUPS.flatMap((group) => group.modules.map((module) => module.path));

  const toggle = (path) =>
    setOpenPaths((current) => {
      const next = new Set(current);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });

  const startTour = (tour) => navigate(tour.path, { state: { startTour: tour.id } });

  const resetTours = () => {
    resetSeenTours();
    toast.success("Tour progress reset. The welcome tour will show again on the Dashboard.");
  };

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-6 w-full">
          <div>
            <p className="text-sm text-gray-500">Dashboard &rsaquo; Admin Guide</p>
            <h2 className="text-2xl font-bold text-gray-900">Admin Guide</h2>
            <p className="text-sm text-gray-500">{GUIDE_INTRO}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex justify-center items-center mb-3 w-11 h-11 bg-green-50 rounded-xl text-theme-color-1">
                <Compass className="w-5 h-5" />
              </div>
              <p className="text-base font-bold text-gray-900">New here?</p>
              <p className="mt-1 mb-4 text-sm text-gray-500">
                Take the one-minute welcome tour to see how the menu and the Dashboard work. Many pages also have their
                own tour: look for the ? button at the bottom right.
              </p>
              <button type="button" onClick={() => startTour(TOURS.welcome)} className={primaryButton}>
                <Play className="w-4 h-4" />
                Start the welcome tour
              </button>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm lg:col-span-2">
              <div className="flex gap-3 items-center mb-3">
                <div className="flex justify-center items-center w-11 h-11 bg-blue-50 text-blue-600 rounded-xl">
                  <ListChecks className="w-5 h-5" />
                </div>
                <p className="text-base font-bold text-gray-900">A typical day</p>
              </div>
              <ol className="pl-5 space-y-1.5 text-sm text-gray-700 list-decimal">
                {ROUTINE.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          <div>
            <div className="flex gap-2 items-center mb-3">
              <Sparkles className="w-4 h-4 text-theme-color-1" />
              <p className="text-base font-bold text-gray-900">Good to know</p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {GOOD_TO_KNOW.map((item) => (
                <div key={item.title} className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <p className="text-sm font-bold text-gray-900">{item.title}</p>
                  <p className="mt-1 text-sm text-gray-600">{item.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search the guide, e.g. coupon, refund, referral, payout..."
                maxWidthClass="max-w-none"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setOpenPaths(new Set(allPaths))} className={outlineButton}>
                Expand all
              </button>
              <button type="button" onClick={() => setOpenPaths(new Set())} className={outlineButton}>
                Collapse all
              </button>
            </div>
          </div>

          {visibleGroups.length === 0 && (
            <p className="py-10 text-sm text-center text-gray-500">Nothing in the guide matches "{searchQuery.trim()}".</p>
          )}

          {visibleGroups.map((group) => (
            <section key={group.id} className="space-y-3">
              <div>
                <p className="text-lg font-bold text-gray-900">{group.title}</p>
                <p className="text-sm text-gray-500">{group.blurb}</p>
              </div>
              <div className="grid grid-cols-1 gap-3 items-start xl:grid-cols-2">
                {group.modules.map((module) => (
                  <ModuleCard
                    key={module.path}
                    module={module}
                    open={Boolean(query) || openPaths.has(module.path)}
                    onToggle={() => toggle(module.path)}
                    onOpenPage={() => navigate(module.path)}
                    onStartTour={() => startTour(module.tour)}
                  />
                ))}
              </div>
            </section>
          ))}

          <section className="space-y-3">
            <div>
              <p className="text-lg font-bold text-gray-900">Page tours</p>
              <p className="text-sm text-gray-500">Short guided walkthroughs. Start one here, or from the ? button on its page.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {TOUR_LIST.map((tour) => (
                <div key={tour.id} className="flex flex-col gap-3 justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{tour.name}</p>
                    <p className="mt-1 text-sm text-gray-500">{tour.description}</p>
                  </div>
                  <button type="button" onClick={() => startTour(tour)} className={`${outlineButton} self-start`}>
                    <Play className="w-4 h-4" />
                    Start
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={resetTours}
              className="flex gap-2 items-center px-4 py-2 text-sm font-semibold text-gray-600 bg-white rounded-lg border border-gray-300 hover:bg-gray-100"
            >
              <RotateCcw className="w-4 h-4" />
              Reset tour progress
            </button>
          </section>
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default AdminGuide;
