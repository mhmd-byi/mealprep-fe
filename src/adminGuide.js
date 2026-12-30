export const GUIDE_INTRO =
  "Everything under the Admin heading in the menu is explained here: what each module is for, what you can do in it and what to watch out for.";

export const ROUTINE = [
  "Open the Dashboard. Check who is ending soon, any cancellations, and the red numbers in the menu (new À la carte orders and Contact Messages).",
  "Open the Meal Delivery List and load the day's lunch and dinner. Print the packing sheet and the meal labels.",
  "Open the Dietary Stock Report to see how many veg and non-veg meals to buy for.",
  "In Inventory, record the stock that arrived under Purchases and check the low-stock warnings. After dinner, look at Meal usage for any dish served without a recipe.",
  "Work through À la carte orders: Placed, Confirmed, Out for delivery, Delivered.",
  "Reply to Contact Messages and write anything the team must remember in Notes & Tasks.",
  "Call or WhatsApp customers whose plans are ending soon so they can renew.",
];

export const GOOD_TO_KNOW = [
  {
    title: "Cut-off times",
    body: "Lunch locks at 10:30 AM and dinner at 4:00 PM. Until then a customer can still cancel or change a meal. Meals an admin adds after the cut-off are held as next-day meals and move across automatically.",
  },
  {
    title: "Today and Upcoming meals",
    body: "A customer's meal balance can show Today and Upcoming separately. Both belong to them, and the total is the two added together.",
  },
  {
    title: "Red numbers in the menu",
    body: "A red number beside À la carte counts paid orders waiting for you. A red number beside Contact Messages counts new messages. They clear as you deal with them.",
  },
  {
    title: "When revenue is counted",
    body: "A plan's revenue lands in the month it was bought. If you change the meals on an older plan and say it affects revenue, the change is booked against the month the plan was bought, not the month you made it.",
  },
  {
    title: "Test and admin accounts",
    body: "Admin accounts and the test customer are left out of revenue and Recent Activity, so practice orders never distort the numbers. They still appear in lists like À la carte Orders.",
  },
  {
    title: "Stock goes out on its own",
    body: "After the 10:45 AM lunch and 4:45 PM dinner deliveries, Inventory takes out each dish's ingredients using its recipe for every customer's carb type. A dish with no recipe takes nothing out and is flagged under Meal usage.",
  },
  {
    title: "Nothing is silently changed",
    body: "Changes to a customer's subscription go to the Audit Log, and changes to plans, products, categories, delivery slots and carb types go to the Catalogue Log. Neither log can be edited.",
  },
];

export const GUIDE_GROUPS = [
  {
    id: "daily",
    title: "Daily operations",
    blurb: "What you open every day to run deliveries and orders.",
    modules: [
      {
        path: "/dashboard",
        summary: "Your starting point: live stats for the day, who is ending soon, recent activity and a business overview.",
        can: [
          "Click any stat tile to open the list behind it: users, deliveries, customisation requests, cancellations.",
          "Open Ending Soon (3 Days) to see who needs a renewal call, with tap-to-call and WhatsApp.",
          "Read Recent Activity for the last 24 hours, grouped by category.",
          "Press Refresh to reload the numbers.",
        ],
      },
      {
        path: "/dashboard/meal-delivery-list",
        summary: "Who gets a delivery on a chosen day and meal, and what to pack.",
        can: [
          "Pick a date and Lunch or Dinner, then press Load List.",
          "Search, and filter by meal type, plan or meals left.",
          "See the Veg, Non-Veg and zero-meals counts.",
          "Spot allergies and notes while packing: they show in red.",
          "Call or WhatsApp a customer straight from their row.",
          "Export a CSV, print a packing sheet, or print all the meal labels.",
          "Use the Delivered tab to see what actually went out on a day and whose plan ended.",
        ],
      },
      {
        path: "/dashboard/user-cancel-request-list",
        summary: "The meals customers have cancelled for a date, so the kitchen does not prepare them.",
        can: ["View and manage the cancelled meal requests for a chosen date."],
        note: "A customer can cancel until that day's cut-off: 10:30 AM for lunch and 4:00 PM for dinner.",
      },
      {
        path: "/dashboard/get-list-of-customisation-request",
        summary: "Customers' requests to customise their meals on a given day.",
        can: ["See the customisation requests for a date.", "Download them as a CSV for the kitchen."],
      },
      {
        path: "/dashboard/alacarte",
        summary: "The products customers can order on their own, and the orders they place.",
        can: [
          "Orders: work through new orders by status and see how many are in each.",
          "Sales: see how À la carte is selling.",
          "Products and Categories: manage what customers can order.",
          "Delivery settings: the delivery slots and the fee for the midday slot.",
          "History: the log of every change made here.",
        ],
        note: "Customers cannot cancel an À la carte order and there is no refund flow. An order with an amber border needs your attention, for example a paid order where stock ran short, so sort it out by hand. Unpaid orders expire on their own after 20 minutes.",
      },
      {
        path: "/dashboard/dietary-stock-report",
        summary: "Veg and non-veg meal counts over the coming delivery days, to plan raw material purchases.",
        can: [
          "Choose 3, 7, 14 or 30 days.",
          "Confirmed means that day's cut-off has passed, so it is safe to buy against.",
          "Projected means a customer could still cancel or change their diet.",
          "The report refreshes by itself every minute.",
        ],
        note: "Treat Projected numbers as an estimate, not a purchase order.",
      },
      {
        path: "/dashboard/inventory",
        summary: "Stock on hand: what came in, what the meals used, what was wasted, and the opening and closing balance of every item.",
        can: [
          "Stock: opening, purchased, used, wasted, corrections and closing for any dates, with stock value, low-stock warnings and an Excel export. Click an item to see every entry.",
          "Purchases: record stock as it arrives, with the price and supplier. Each purchase is also added to Expenses under Raw Material, unless you untick it.",
          "Wastage: record stock that was thrown away, with a reason.",
          "Stock count: enter what is on the shelf. Any difference is saved as a correction, so the balance matches what you counted.",
          "Meal usage: see what each lunch and dinner took out and which dishes had no recipe. Recalculate a day after fixing a recipe or a menu.",
          "Items & opening: add stock items and categories, set low-stock levels, and enter the opening balances on the day you start.",
        ],
        note: "Usage comes from delivered meals. Veg dishes count for veg customers, non-veg dishes for non-veg customers, and shared dishes like rice and salad for everyone. Recipes are set per carb type on each dish in the Meal Library. An item's unit can't change once it has entries, so add a new item instead.",
      },
      {
        path: "/dashboard/add-holiday",
        summary: "Mark non-operational days. Those dates are blocked for meal deliveries and subscriptions.",
        can: ["Add a day the kitchen is closed.", "Customers' estimated plan end dates skip holidays."],
      },
      {
        path: "/dashboard/all-holiday",
        summary: "Every holiday that has been added.",
        can: ["Review the holidays on the calendar.", "Download them, or delete one that was added by mistake."],
      },
    ],
  },
  {
    id: "customers",
    title: "Customers and subscriptions",
    blurb: "Finding customers, looking after their plans and following what they did.",
    modules: [
      {
        path: "/dashboard/all-registered-users",
        summary: "Every customer, their plan, meals left and status in one list.",
        can: [
          "Click a status card or tab to see only Active, Queued, Inactive or Completed customers, or those new this month.",
          "Search by name or email, and filter by plan, diet, allergies / note, meals left or plan end date.",
          "Click a name for full details, and call, WhatsApp, copy or share their number.",
          "Export a CSV or print what is on screen.",
          "Use + Add New User to create an account for someone who signs up by phone or in person.",
        ],
      },
      {
        path: "/dashboard/manage-subscriptions",
        summary: "Create accounts and change a customer's plan, meals and details.",
        can: [
          "Search for a customer by name or email, or create one with + New User.",
          "Add a subscription, change meal counts or details, or end a plan.",
          "Open the Audit Log tab to see every change made to that customer.",
          "Close Account ends the account. It does not change revenue.",
        ],
        note: "When you add or remove meals you are asked whether the change affects revenue. Tick it only when money really changed hands, such as a paid top-up or a refund. Every change needs a reason and is saved in the Audit Log.",
      },
      {
        path: "/dashboard/user-meal-tracking",
        summary: "One customer's history: deliveries, cancellations, holidays and subscription activity.",
        can: ["Find a customer and follow what happened to each of their meals.", "Use it to answer 'why did my meals go down?' questions."],
      },
    ],
  },
  {
    id: "catalogue",
    title: "Menu and catalogue",
    blurb: "What customers can choose and buy. Changes show in the web app, the mobile app and the website.",
    modules: [
      {
        path: "/dashboard/add-menu",
        summary: "Publish a day's menu: a reference photo plus the items being served.",
        can: [
          "Upload a reference photo.",
          "Add items from the Meal Library, or create new ones on the spot.",
          "Publish so customers see it in Food Menu.",
          "Dishes picked from the Meal Library stay linked to their recipe, so Inventory knows what they use.",
        ],
      },
      {
        path: "/dashboard/meal-library",
        summary: "Reusable meal items with pricing, nutrition and customisation, built once and reused on any day's menu.",
        can: [
          "Add, edit and organise items.",
          "Set price, nutrition and customisation options once.",
          "Set each dish's recipe with the chef's hat button: the raw ingredients for one serving, for every carb type. Inventory uses it after each delivery.",
        ],
      },
      {
        path: "/dashboard/meal-categories",
        summary: "Categories like Protein, Carbs and Salad that organise the Meal Library.",
        can: ["Add, rename and remove categories."],
      },
      {
        path: "/dashboard/manage-plans",
        summary: "The subscription plans customers can buy, with their meals and prices.",
        can: [
          "Create a plan with any name, number of meals and price.",
          "Archive a plan instead of deleting it once anyone has subscribed.",
          "Add an optional website title, validity text and image.",
        ],
        note: "Each subscription keeps the price it was bought at, so changing a price never rewrites past revenue. Renaming a plan updates existing subscriptions.",
      },
      {
        path: "/dashboard/manage-carb-types",
        summary: "The meal styles customers choose when they subscribe, such as low carb high protein.",
        can: [
          "Set the name, the short code printed on delivery labels, colour and sort order.",
          "Set nutrition per meal, as a single number or a range.",
          "Switch a type on or off, and choose whether it shows on the website.",
        ],
        note: "The internal key is made from the name when the type is created and never changes, so renaming only changes what people see. A type in use is archived, not deleted.",
      },
      {
        path: "/dashboard/taste-preferences",
        summary: "The taste choices customers see when they buy a plan or edit it in My Plans.",
        can: ["Add, rename and remove options."],
        note: "Renaming an option also updates every plan that already uses it.",
      },
      {
        path: "/dashboard/professions",
        summary: "The profession choices on the signup form and the Profile page.",
        can: ["Add, rename and remove professions."],
        note: "Renaming one also updates every customer who already chose it.",
      },
      {
        path: "/dashboard/coupons",
        summary: "Discount codes customers enter at checkout for meal plans and À la carte orders.",
        can: [
          "Give a percentage (with an optional maximum) or a flat rupee discount, with an optional minimum order.",
          "Limit a code to certain plans, to À la carte, or both.",
          "Choose who can use it: everyone, new customers, renewing customers or selected customers.",
          "Limit total uses and uses per customer.",
        ],
        note: "One coupon per order, and the customer always pays at least ₹1. On À la carte only the items are discounted, never the delivery fee. A code that has been used cannot be renamed or deleted, so duplicate it or pause it instead.",
      },
    ],
  },
  {
    id: "money",
    title: "Money",
    blurb: "Revenue, expenses and profit.",
    modules: [
      {
        path: "/dashboard/finance-dashboard",
        summary: "Revenue, expenses, subscriptions and growth in one place.",
        can: [
          "Choose a preset range or custom dates.",
          "Compare Revenue (Collected) with Actual Sale (Delivered), then expenses and profit.",
          "See new versus recurring subscriptions, and revenue by plan.",
          "Open the Revenue Changes report to see admin edits that moved revenue.",
          "Export a CSV, or print the report or save it as a PDF.",
        ],
        note: "Revenue counts a plan in the month it was bought. Admin and test accounts are left out, and À la carte is shown as its own line, never mixed into subscription revenue.",
      },
      {
        path: "/dashboard/expenses",
        summary: "Record and review what the business spends.",
        can: [
          "Add, edit and delete expenses, each with a category.",
          "Filter by month or dates and see the totals in a chart.",
          "Print the list or save it as a PDF.",
        ],
        note: "Stock purchases recorded in Inventory appear here under Raw Material. Edit or delete those in Inventory, so the stock and the expense stay in step.",
      },
    ],
  },
  {
    id: "communication",
    title: "Communication and team",
    blurb: "Talking to customers and keeping the team in step.",
    modules: [
      {
        path: "/dashboard/contact-messages",
        summary: "Messages sent from the Contact Us form on the website. New ones appear here, so there are no emails or texts to check.",
        can: [
          "Call, email or WhatsApp the sender straight from their message.",
          "Add a private note, such as 'called back, will order Monday'.",
          "Mark a message as handled, reopen it, or delete it.",
        ],
        note: "The red number in the menu counts messages that are still new.",
      },
      {
        path: "/dashboard/notifications",
        summary: "Messages to customers' phones and app inbox, sent now or scheduled, plus automatic reminders.",
        can: [
          "Send: write a message and choose who receives it.",
          "History: see what went out.",
          "Templates: keep messages you send often.",
          "Automatic reminders: set up once, then they send themselves.",
        ],
        note: "A message can reach every customer, so check the audience before you press send.",
      },
      {
        path: "/dashboard/notes",
        summary: "Notes and tasks for the team: important notes, daily tasks and admin updates.",
        can: ["Create notes with formatting and sort them into categories.", "Search notes."],
      },
    ],
  },
  {
    id: "records",
    title: "Records and logs",
    blurb: "A permanent record of who changed what. Entries cannot be edited or deleted.",
    modules: [
      {
        path: "/dashboard/audit-log",
        summary: "Every admin change to a customer's subscription, and every account deletion, for a chosen period.",
        can: [
          "Pick a month and year.",
          "Filter by Create, Update, Cancel or Account deleted.",
          "See who made each change and the reason given.",
          "Account deletions show whether an admin or the customer did it, their contact details, and the meals and wallet balance that were lost.",
        ],
      },
      {
        path: "/dashboard/catalog-log",
        summary: "Every change to plans, À la carte products, categories, delivery slots and carb types.",
        can: ["See what changed, the old and new values, who did it and when."],
      },
    ],
  },
];
