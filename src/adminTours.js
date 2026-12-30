const STORAGE_PREFIX = "mealprep.tours.seen.";

const storageKey = () => `${STORAGE_PREFIX}${sessionStorage.getItem("userId") || "anonymous"}`;

const readSeen = () => {
  try {
    return JSON.parse(localStorage.getItem(storageKey())) || {};
  } catch {
    return {};
  }
};

export const hasSeenTour = (id) => Boolean(readSeen()[id]);

export const markTourSeen = (id) => {
  try {
    localStorage.setItem(storageKey(), JSON.stringify({ ...readSeen(), [id]: true }));
  } catch {
    return;
  }
};

export const resetSeenTours = () => {
  try {
    localStorage.removeItem(storageKey());
  } catch {
    return;
  }
};

const tour = (id, name, path, description, steps, { autoStart = false, waitFor = null } = {}) => ({
  id,
  name,
  path,
  description,
  steps,
  autoStart,
  waitFor,
});

export const TOURS = {
  welcome: tour(
    "welcome",
    "Welcome tour",
    "/dashboard",
    "The layout of the admin panel and what the Dashboard shows.",
    [
      {
        title: "Welcome to the Mealprep admin",
        body: "This short tour shows you around and takes about a minute. Leave any time with Esc or the × button. You can replay it later from the ? button at the bottom right.",
      },
      {
        target: '[data-tour="sidebar"]',
        title: "Your menu",
        side: "right",
        align: "start",
        body: "Every module lives in this menu, and everything under the Admin heading is for running the business.",
        points: [
          "A red number means something is waiting for you: new À la carte orders and new Contact Messages.",
          "On a phone, open the menu with the ☰ button at the top right.",
        ],
      },
      {
        target: '[data-tour="dash-stats"]',
        title: "Today's stats",
        body: "A live summary of customers, deliveries, customisation requests, cancellations, active subscriptions by plan and plans ending soon. Click any tile to open the list behind it. The small arrows compare with last week (last month for registered users).",
      },
      {
        target: '[data-tour="dash-ending-soon"]',
        title: "Ending soon",
        body: "Customers whose plan runs out in the next 3 days, with the meals they have left. Open it to call or WhatsApp them about renewing.",
      },
      {
        target: '[data-tour="dash-activity"]',
        title: "Recent activity",
        body: "Everything that happened on the platform in the last 24 hours, grouped by category: new accounts, plan changes, diet changes, À la carte orders and more. Click a category to expand it.",
      },
      {
        target: '[data-tour="dash-business"]',
        title: "Business overview",
        body: "Revenue, expenses and profit for the last 6 months, plus revenue by plan. Click through for the full Monetary Dashboard.",
      },
      {
        target: '[data-nav-path="/dashboard/admin-guide"]',
        title: "The Admin Guide",
        side: "right",
        align: "center",
        body: "Stuck, or want to know what a module is for? The Admin Guide explains every module: what it does, what you can do there and what to watch out for.",
      },
      {
        title: "You're all set",
        body: "Many pages have their own short tour. Use the ? button at the bottom right of any admin page to start it, or open the Admin Guide.",
      },
    ],
    { autoStart: true, waitFor: '[data-nav-path="/dashboard/admin-guide"]' }
  ),
  mealDeliveryList: tour(
    "mealDeliveryList",
    "Meal Delivery List tour",
    "/dashboard/meal-delivery-list",
    "Loading a day's list, packing and printing labels.",
    [
      {
        target: '[data-tour="mdl-tabs"]',
        title: "Scheduled and Delivered",
        body: "Scheduled is the plan for a date: who should get a meal. Delivered is the record of what actually went out on a day, including whose plan ended.",
      },
      {
        target: '[data-tour="mdl-filters"]',
        title: "Choose a day and a meal",
        body: "Pick the delivery date and Lunch or Dinner, then press Load List. Do this once for lunch and once for dinner.",
      },
      {
        target: '[data-tour="mdl-summary"]',
        title: "Quick counts",
        body: "Once a list is loaded, these tiles show total customers, Veg, Non-Veg and customers with zero meals left.",
      },
      {
        target: '[data-tour="mdl-exports"]',
        title: "Export and print",
        body: "Export CSV opens in a spreadsheet, Export (Print / PDF) gives a packing sheet, and Print All Labels prints the meal labels. These appear once a list is loaded.",
      },
      {
        target: '[data-tour="mdl-table"]',
        title: "Who gets what",
        body: "One row per customer: address, meal and carb type, taste, Allergies / Note, plan and meals left.",
        points: [
          "An allergy or note shows in red so it is not missed while packing.",
          "Tap a mobile number to call, or use WhatsApp, Copy and Share.",
          "Click a name for the customer's full details.",
        ],
      },
    ]
  ),
  allRegisteredUsers: tour(
    "allRegisteredUsers",
    "All Registered Users tour",
    "/dashboard/all-registered-users",
    "Finding customers, filtering and contacting them.",
    [
      {
        target: '[data-tour="aru-add"]',
        title: "Add a new customer",
        body: "For someone who signs up by phone or in person. It opens Manage Subscriptions with the new-user form ready, where you can then give them a plan.",
      },
      {
        target: '[data-tour="aru-cards"]',
        title: "Status cards",
        body: "Customer counts by status. Click a card to filter the list to just those customers.",
      },
      {
        target: '[data-tour="aru-controls"]',
        title: "Find the right customers",
        body: "Switch the status tabs, search by name or email, and filter by plan, diet, allergies / note, meals left or plan end date. Reset clears everything. Export CSV and Print / PDF use what is on screen.",
      },
      {
        target: '[data-tour="aru-table"]',
        title: "The customer list",
        body: "Click a name for full details. The Contact column lets you tap to call, or use WhatsApp, Copy and Share. Meals left and the estimated end date show who needs a renewal call soon.",
      },
    ]
  ),
  manageSubscriptions: tour(
    "manageSubscriptions",
    "Manage Subscriptions tour",
    "/dashboard/manage-subscriptions",
    "Creating accounts and changing a customer's plan safely.",
    [
      {
        target: '[data-tour="ms-search"]',
        title: "Find a customer",
        body: "Search by name or email and click the customer. + New User creates a new account.",
      },
      {
        target: '[data-tour="ms-user"]',
        title: "Their subscriptions",
        body: "Once a customer is picked you can add a subscription, change meal counts or details of an existing one, end a plan, open the Audit Log tab or close the account. Every change is recorded in the Audit Log with who made it and why.",
      },
      {
        title: "Mind the revenue box",
        body: "When you add or remove meals you can say whether the change affects revenue. Tick it only when money really changed hands, such as a paid top-up or a refund. Revenue changes are counted in the month the plan was bought, not the month you made the edit.",
      },
      {
        title: "Cut-off times",
        body: "Lunch meals added after 10:30 AM, or dinner meals added after 4:00 PM, are held as next-day meals and move across automatically. That is why Meal Balance by Day can show Today and Upcoming separately.",
      },
    ]
  ),
  alacarte: tour(
    "alacarte",
    "À la carte tour",
    "/dashboard/alacarte",
    "Handling À la carte orders and managing the products.",
    [
      {
        target: '[data-tour="alacarte-tabs"]',
        title: "Six tabs",
        body: "Orders are what customers placed. Sales shows how À la carte is selling. Products and Categories are what customers can order. Delivery settings holds the delivery slots and the fee. History logs every change.",
      },
      {
        target: '[data-tour="alacarte-status"]',
        title: "Order status filters",
        body: "Each pill shows how many orders are in that status. Placed orders (shown in red) are paid and waiting for you. Move each one along as it progresses: Placed, Confirmed, Out for delivery, Delivered. Unpaid orders expire on their own after 20 minutes.",
      },
      {
        title: "Good to know",
        body: "Customers cannot cancel À la carte orders and there is no refund flow. An order with an amber border needs your attention, for example a paid order where stock ran short. Sort those out by hand.",
      },
    ]
  ),
  financeDashboard: tour(
    "financeDashboard",
    "Monetary Dashboard tour",
    "/dashboard/finance-dashboard",
    "Reading revenue, expenses and profit.",
    [
      {
        target: '[data-tour="fin-range"]',
        title: "Choose the period",
        body: "Use a preset range or Custom for your own dates. Refresh reloads the figures.",
      },
      {
        target: '[data-tour="fin-export"]',
        title: "Export",
        body: "Download the figures as CSV, or print the report or save it as a PDF.",
      },
      {
        title: "Revenue and Actual Sale",
        body: "Revenue (Collected) counts a plan in the month it was bought. Actual Sale (Delivered) counts meals as they are delivered. Profit and Actual Profit set each of them against Expenses. Admin and test accounts are left out, and À la carte is shown as its own line.",
      },
    ]
  ),
  inventory: tour(
    "inventory",
    "Inventory tour",
    "/dashboard/inventory",
    "Recording stock, reading opening and closing balances, and how meals take stock out.",
    [
      {
        title: "Inventory",
        body: "Inventory keeps track of every stock item: what came in, what the meals used, what was wasted and what is left. Stock goes out on its own after each delivery, using the recipes you set in the Meal Library.",
      },
      {
        target: '[data-tour="inv-tabs"]',
        title: "Six tabs",
        body: "Each tab is one job.",
        points: [
          "Stock: the opening and closing balance of every item.",
          "Purchases and Wastage: stock coming in and stock thrown away.",
          "Stock count: correct the balance to what is really on the shelf.",
          "Meal usage: what each lunch and dinner took out.",
          "Items & opening: your stock items and their opening balances.",
        ],
      },
      {
        target: '[data-tour="inv-setup"]',
        title: "Getting started",
        body: "Add your stock items and enter their opening balances in Items & opening. Then add a recipe to each dish in the Meal Library and record purchases as stock arrives.",
      },
      {
        target: '[data-tour="inv-range"]',
        title: "Choose the dates",
        body: "The summary covers the dates you pick. Export (Excel) downloads it as a spreadsheet.",
      },
      {
        target: '[data-tour="inv-tiles"]',
        title: "At a glance",
        body: "The value of the stock at average cost, what was spent on purchases, items at or under their low-stock level, and the meals counted for stock usage.",
      },
      {
        target: '[data-tour="inv-table"]',
        title: "Opening to closing",
        body: "Each row runs from the opening balance to the closing balance: closing = opening + purchased − used − wasted ± count corrections.",
        points: ["Amber means low stock and red means below zero.", "Click an item to see every entry with a running balance."],
      },
      {
        title: "How meals take stock out",
        body: "After the 10:45 AM lunch and 4:45 PM dinner deliveries, every dish on the menu takes out its recipe for each customer's carb type.",
        points: [
          "Veg dishes count for veg customers, non-veg dishes for non-veg customers, and shared dishes like rice and salad for everyone.",
          "A dish without a recipe takes nothing out and is flagged in Meal usage. Fix the recipe, then recalculate that day.",
          "Count your stock every week or month so the balance stays true.",
        ],
      },
    ],
    { waitFor: '[data-tour="inv-tabs"]' }
  ),
  notifications: tour(
    "notifications",
    "Notifications tour",
    "/dashboard/notifications",
    "Sending messages and setting up reminders.",
    [
      {
        target: '[data-tour="notif-tabs"]',
        title: "Four tabs",
        body: "Send writes a message to customers' phones and app inbox, now or scheduled. History shows what went out. Templates keeps messages you reuse. Automatic reminders are set up once and then send themselves.",
      },
      {
        title: "Before you send",
        body: "Check the audience before you press send, because a message can reach every customer. Save anything you send often as a template.",
      },
    ]
  ),
};

export const TOUR_LIST = Object.values(TOURS);

export const tourForPath = (pathname) => TOUR_LIST.find((item) => item.path === pathname) || null;
