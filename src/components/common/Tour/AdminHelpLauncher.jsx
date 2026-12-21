import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Compass, HelpCircle, Play, X } from "lucide-react";
import { TOURS, hasSeenTour, markTourSeen, tourForPath } from "../../../adminTours";
import { startTour } from "./tourRunner";

const AUTO_START_DELAY_MS = 900;

const MenuItem = ({ icon: Icon, label, hint, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex gap-3 items-start px-4 py-3 w-full text-left hover:bg-gray-50"
  >
    <Icon className="flex-shrink-0 mt-0.5 w-4 h-4 text-theme-color-1" />
    <span className="min-w-0">
      <span className="block text-sm font-semibold text-gray-900">{label}</span>
      {hint && <span className="block text-xs text-gray-500">{hint}</span>}
    </span>
  </button>
);

export const AdminHelpLauncher = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [, refreshSeen] = useState(0);
  const containerRef = useRef(null);
  const stopTourRef = useRef(null);

  const pageTour = tourForPath(location.pathname);
  const pageTourUnseen = Boolean(pageTour) && !hasSeenTour(pageTour.id);
  const requestedTourId = location.state?.startTour;

  const launch = useCallback((tour) => {
    setMenuOpen(false);
    if (stopTourRef.current) stopTourRef.current();
    markTourSeen(tour.id);
    refreshSeen((count) => count + 1);
    const stop = startTour(tour, () => {
      if (stopTourRef.current === stop) stopTourRef.current = null;
    });
    stopTourRef.current = stop;
  }, []);

  useEffect(
    () => () => {
      if (stopTourRef.current) stopTourRef.current();
    },
    []
  );

  useEffect(() => {
    const requested = requestedTourId ? TOURS[requestedTourId] : null;
    if (!requested || requested.path !== location.pathname) return undefined;
    const timer = setTimeout(() => {
      launch(requested);
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }, AUTO_START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [requestedTourId, location.pathname, location.search, navigate, launch]);

  useEffect(() => {
    if (!pageTour || !pageTour.autoStart || requestedTourId || hasSeenTour(pageTour.id)) return undefined;
    const timer = setTimeout(() => {
      if (!stopTourRef.current) launch(pageTour);
    }, AUTO_START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [pageTour, requestedTourId, launch]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  const goTo = (path, state) => {
    setMenuOpen(false);
    navigate(path, state ? { state } : undefined);
  };

  const showWelcome = pageTour?.id !== "welcome";

  return createPortal(
    <div ref={containerRef} className="fixed right-4 bottom-20 z-[90] lg:right-6 lg:bottom-6 print:hidden">
      {menuOpen && (
        <div className="overflow-hidden absolute right-0 bottom-14 w-72 bg-white rounded-xl border border-gray-200 shadow-xl">
          <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100">
            <p className="text-xs font-semibold tracking-wider text-gray-500 uppercase">Help for admins</p>
          </div>
          {pageTour && (
            <MenuItem icon={Play} label={pageTour.name} hint={pageTour.description} onClick={() => launch(pageTour)} />
          )}
          {showWelcome && (
            <MenuItem
              icon={Compass}
              label={TOURS.welcome.name}
              hint="A walk through the dashboard and the menu."
              onClick={() => goTo(TOURS.welcome.path, { startTour: TOURS.welcome.id })}
            />
          )}
          <MenuItem
            icon={BookOpen}
            label="Admin Guide"
            hint="What every module does."
            onClick={() => goTo("/dashboard/admin-guide")}
          />
        </div>
      )}
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? "Close help menu" : "Open help menu"}
        aria-expanded={menuOpen}
        className="flex relative justify-center items-center w-12 h-12 text-white rounded-full shadow-lg bg-theme-color-1 hover:bg-black"
      >
        {menuOpen ? <X className="w-5 h-5" /> : <HelpCircle className="w-6 h-6" />}
        {!menuOpen && pageTourUnseen && (
          <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white" />
        )}
      </button>
    </div>,
    document.body
  );
};
