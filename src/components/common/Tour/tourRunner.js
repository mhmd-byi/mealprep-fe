import "driver.js/dist/driver.css";

const POPOVER_CLASS = "mealprep-tour";
const POLL_MS = 150;
const DEFAULT_WAIT_MS = 3000;

const isShown = (selector) => {
  const element = document.querySelector(selector);
  if (!element) return false;
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.height > 0 && box.right > 0 && box.left < window.innerWidth;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const describe = (step) => {
  const points = step.points ? `<ul>${step.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>` : "";
  return `<p>${escapeHtml(step.body)}</p>${points}`;
};

const toDriverStep = (step) => ({
  element: step.target,
  popover: { title: step.title, description: describe(step), side: step.side, align: step.align },
});

export const startTour = (tour, onFinished) => {
  let cancelled = false;
  let instance = null;

  const run = async () => {
    const { driver } = await import("driver.js");
    const deadline = Date.now() + DEFAULT_WAIT_MS;
    while (tour.waitFor && !isShown(tour.waitFor) && Date.now() < deadline && !cancelled) {
      await sleep(POLL_MS);
    }
    if (cancelled) return;

    const steps = tour.steps.filter((step) => !step.target || isShown(step.target)).map(toDriverStep);
    if (steps.length === 0) {
      onFinished();
      return;
    }

    instance = driver({
      steps,
      popoverClass: POPOVER_CLASS,
      showProgress: true,
      progressText: "{{current}} of {{total}}",
      nextBtnText: "Next",
      prevBtnText: "Back",
      doneBtnText: "Done",
      overlayOpacity: 0.55,
      stagePadding: 6,
      stageRadius: 10,
      disableActiveInteraction: true,
      onDestroyed: onFinished,
    });
    instance.drive();
  };

  run();

  return () => {
    cancelled = true;
    if (instance && instance.isActive()) instance.destroy();
  };
};
