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
        points: [
          "Labels print in the design set on the Labels page.",
          "The Labels page also lets you preview every label, print by diet or carb type, and export them to Excel for OpenLabel+.",
        ],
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
  labels: tour(
    "labels",
    "Labels tour",
    "/dashboard/labels",
    "Printing the box stickers for a lunch or dinner, and changing the label design.",
    [
      {
        title: "Labels",
        body: "Every lunch and dinner box gets a sticker with the address, the customer's name, the date, their mobile, the macros, Veg or Non Veg and the carb type. This page shows each one exactly as it will print.",
      },
      {
        target: '[data-tour="lbl-controls"]',
        title: "Choose the meal",
        body: "Pick the date and Lunch or Dinner. The list is the same as the Meal Delivery List.",
        points: [
          "Search by name, mobile or address, or filter by diet or carb type.",
          "Sort by diet, then carb type, so boxes for the same meal print together.",
          "Press Refresh just before printing to leave out last-minute cancellations.",
        ],
      },
      {
        target: '[data-tour="lbl-summary"]',
        title: "How many",
        body: "The number of labels, split by veg, non-veg and carb type code, so you can check them against the kitchen count.",
      },
      {
        target: '[data-tour="lbl-actions"]',
        title: "Print or export",
        body: "Print all prints every label shown. Tick some labels first to print only those.",
        points: [
          "Test print prints one sample label. Use it to set up the printer.",
          "Export Excel downloads the same details as a spreadsheet, if you'd rather print from OpenLabel+.",
        ],
      },
      {
        target: '[data-tour="lbl-grid"]',
        title: "Every label",
        body: "Each card is one box. Tick it to include it in Print ticked, or press Print on the card to print just that one. A long name or address shrinks by itself to fit.",
      },
      {
        target: '[data-tour="lbl-edit"]',
        title: "Editing a label",
        body: "Press Edit on a card to change what that label says. The customer's own profile never changes.",
        points: [
          "Just this print: change any line for this date and meal only. A reprint keeps the change, and other days are not affected.",
          "Every future label: save a shorter name or address for that customer, used on all their labels until you clear it.",
          "Badges on the card show which labels are edited, and Back to profile undoes everything.",
        ],
      },
      {
        title: "Setting up the printer",
        body: "Do this once, the first time you print.",
        points: [
          "Press Test print and choose the label printer.",
          "Under More settings, set the paper size to the label size (60 × 30 mm), margins to None and scale to 100%.",
          "If it prints off-centre, use Nudge right and Nudge down in Label design, then test again. Chrome remembers the rest.",
        ],
      },
      {
        target: '[data-tour="lbl-design"]',
        title: "Label design",
        body: "Change the label size, position, text sizes, which lines show, the Veg and Non Veg wording, the order of the black bar and the website. Test print a design before saving it. Saving changes it for every admin, and Print All Labels on the Meal Delivery List uses it too.",
      },
    ],
    { waitFor: '[data-tour="lbl-controls"]' }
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
        target: '[data-tour="inv-filters"]',
        title: "Find items fast",
        body: "When the list gets long, narrow it down.",
        points: [
          "Search by item name.",
          "Pick a category, or a status: low stock, below zero, used or bought in these dates, no movement, active or archived.",
          "'Showing X of Y' tells you how many are hidden. Clear filters shows everything again.",
          "Export (Excel) saves exactly what's on screen, in the same order.",
        ],
      },
      {
        target: '[data-tour="inv-sort"]',
        title: "Sort any column",
        body: "Click a column heading to sort by it. Words go A to Z and quantities start with the highest. Click the same heading again to reverse it. The arrow shows which column is sorted, and empty values always go to the bottom.",
      },
      {
        target: '[data-tour="inv-table"]',
        title: "Opening to closing",
        body: "Each row runs from the opening balance to the closing balance: closing = opening + purchased − used − wasted ± count corrections.",
        points: ["Amber means low stock and red means below zero.", "Click an item to see every entry with a running balance."],
      },
      {
        title: "Sorting and filters on every tab",
        body: "The other tabs work the same way.",
        points: [
          "Purchases: filter by category, supplier or payment method (or 'Not in Expenses'), and sort by date, item, quantity or price. Total spent follows your filters.",
          "Wastage: filter by category or reason, and sort by date, item or quantity.",
          "Meal usage: show lunch or dinner only, search by dish, show only meals with missing recipes, and sort by date or meals served.",
          "Items & opening: find archived items, low stock, items without an opening balance, or items not in any recipe.",
          "Stock count: show only items not counted yet or counted with a difference, and sort by name, system quantity or biggest difference.",
        ],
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
  referrals: tour(
    "referrals",
    "Referrals & Wallet tour",
    "/dashboard/referrals",
    "How customers earn and spend wallet credit, setting the rewards, and paying credit out as money.",
    [
      {
        title: "Referrals & Wallet",
        body: "Your customers can invite friends with their own code. When a friend pays for their first plan, both of them get credit in their wallet. Credit is not cash: it can only pay for meal plans, like a Mealprep gift card.",
      },
      {
        target: '[data-tour="ref-how"]',
        title: "How a referral works",
        body: "Four steps, using the amounts you set.",
        points: [
          "Priya shares her code, for example PRIYAK7M, from Wallet & Referrals.",
          "Her friend Rahul, who has never bought a plan, signs up and enters it.",
          "Rahul pays for a plan with enough meals. Signing up alone earns nothing.",
          "Priya gets the inviter's reward and Rahul the welcome credit. They use it on their next plans by switching on Use wallet balance at checkout.",
        ],
      },
      {
        target: '[data-tour="ref-tiles"]',
        title: "The numbers",
        body: "A quick health check of the programme.",
        points: [
          "Unused credit: what all customers could still spend. Think of it as gift cards you have given out.",
          "Given, used and paid out this month: credit that came in, credit spent on plans, and credit you paid as money.",
          "Referrals: friends who earned a reward, still waiting, or reversed after a refund.",
        ],
      },
      {
        target: '[data-tour="ref-switch"]',
        title: "Switch it on",
        body: "Nothing works until this is on: codes can't be used and nobody earns credit. Switching it off later stops new rewards straight away, but customers keep the credit they already have and can still spend it.",
      },
      {
        target: '[data-tour="ref-settings"]',
        title: "Your rules",
        body: "Change any number, then press Save settings. New rules apply to rewards given from then on.",
        points: [
          "Reward for the person who invites: the thank-you for the existing customer.",
          "Welcome credit for the friend: a gift for the new customer.",
          "Minimum meals: the friend's first plan must have at least this many meals. 6 or more leaves out the Trial plan.",
          "Rewards per customer each month: stops one person earning too much. 0 means no limit.",
        ],
      },
      {
        target: '[data-tour="ref-balances"]',
        title: "Customers with wallet credit",
        body: "Everyone holding credit they haven't spent, biggest balance first, with what they earned by inviting, what they used and when they last used it.",
        points: [
          "No active plan and Never used credit show the people who invite friends but don't order themselves.",
          "Press Pay out next to a name to pay their credit as money.",
        ],
      },
      {
        title: "Paying credit out as money",
        body: "For customers who would rather have cash than credit.",
        points: [
          "Only admins can pay out. Customers can't ask for it in the app and never see a Pay out button.",
          "Call or WhatsApp the customer and agree the amount, then send the money by UPI, bank transfer or cash.",
          "Press Pay out and enter the amount (all or part), how you paid, the reference and a reason. Then press Record payout.",
          "Their wallet goes down and the payment is added to Expenses under Referral Payouts. The customer isn't notified and only sees a lower balance.",
          "You can't pay out more than they have. Anything you don't pay out stays in the wallet.",
        ],
      },
      {
        target: '[data-tour="ref-payouts"]',
        title: "Recent payouts",
        body: "Every payout with its date, amount, method, reference, reason and who recorded it. Only admins see this. If one was recorded by mistake, press Undo and give a reason: the credit goes back, the expense is deleted, and the payout stays here marked Undone.",
      },
      {
        target: '[data-tour="ref-table"]',
        title: "Every referral",
        body: "Who invited whom, with the code used.",
        points: [
          "Waiting: the friend hasn't paid for a qualifying plan yet.",
          "Rewarded: both got their credit.",
          "Reversed: the friend's first plan was refunded, so both credits were taken back automatically.",
        ],
      },
      {
        title: "Good to know",
        body: "A few things that come up.",
        points: [
          "To add or remove credit for one customer, for example after a late delivery, open their popup in All Registered Users. The customer sees the reason you give, and the change is saved in the Audit Log.",
          "Every payout and undo is saved in the Audit Log with who did it, why, and the wallet balance before and after.",
          "Use Pay out only when you really hand over money, so Expenses stay right.",
          "If you pay out a reward and the friend's plan is refunded later, the customer's balance drops below zero and their next credit fills the gap. To be safe, wait until the friend has had a few meals.",
        ],
      },
    ],
    { waitFor: '[data-tour="ref-settings"]' }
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
