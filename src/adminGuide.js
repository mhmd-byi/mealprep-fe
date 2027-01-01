export const GUIDE_INTRO =
  "Everything under the Admin heading in the menu is explained here: what each module is for, what you can do in it and what to watch out for.";

export const ROUTINE = [
  "Open the Dashboard. Check who is ending soon, any cancellations, and the red numbers in the menu (new À la carte orders and Contact Messages).",
  "Open the Meal Delivery List and load the day's lunch and dinner, and print the packing sheet. After each cut-off, print the box stickers from Labels.",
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
    title: "Wallet credit is not cash",
    body: "Credit in a customer's wallet can only pay for meal plans. If someone would rather have money, for example a person who invites many friends but never orders, contact them, pay them, and record it with Pay out in Referrals & Wallet. Only admins can do this and only admins see it: the customer isn't notified and only sees a lower balance. Every payout is saved in the Audit Log.",
  },
  {
    title: "Nothing is silently changed",
    body: "Changes to a customer's subscription or wallet, wallet payouts and account deletions go to the Audit Log, and changes to plans, products, categories, delivery slots and carb types go to the Catalogue Log. Neither log can be edited.",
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
          "Export a CSV, print a packing sheet, or print all the meal labels in the design set under Labels.",
          "Use the Delivered tab to see what actually went out on a day and whose plan ended.",
        ],
      },
      {
        path: "/dashboard/labels",
        summary: "The sticker for every lunch or dinner box, shown exactly as it will print. Edit any label first if needed, then print straight to the label printer or export to Excel for OpenLabel+.",
        howItWorks: [
          {
            title: "What's on a label",
            points: [
              "On the left, the delivery address. On the right, in big letters, the customer's name.",
              "Below them, the delivery date and the customer's mobile number.",
              "The macros line (protein, carbs, fat and calories) comes from the customer's carb type, as set in Manage Carb Types. If a carb type has no nutrition filled in, the line is left out and the label shows a warning here.",
              "The black bar shows Veg or Non Veg and the carb type's short code, for example VEG and LCHP. In the middle it can show NEW for a customer's first plan, and (L), (D) or (LD) for lunch only, dinner only or both.",
              "At the bottom, your website.",
              "A long name or address shrinks by itself so it always fits on the label.",
            ],
          },
          {
            title: "Changing what a label says",
            points: [
              "Press Edit on a label to change any line: the name, address, date, mobile, macros, Veg or Non Veg wording, carb type code or tag. The preview updates as you type.",
              "Just this print: the change is kept for that date and that meal, so a reprint looks the same. Other days aren't affected. The label shows an 'Edited for this print' badge.",
              "Every future label: save a shorter label name or address for a customer, for example 'H-2/11 Bungalow Col.' instead of their full address. All their labels use it until you clear it, and the label shows a 'Saved label name or address' badge.",
              "Neither one changes the customer's own profile or what they see in the app.",
              "Back to profile, in the edit window, removes both. Press Save afterwards.",
              "Print All Labels on the Meal Delivery List prints the same edits.",
            ],
          },
          {
            title: "Printing for the first time",
            steps: [
              "Press Test print. In the print window, choose the label printer.",
              "Under More settings, set the paper size to your label size (60 × 30 mm), margins to None and scale to 100%. Leave headers and footers off.",
              "If the label comes out slightly off-centre, open Label design, change Nudge right or Nudge down a little, and test again.",
              "Chrome remembers these choices for the printer, so next time you just press Print.",
            ],
          },
        ],
        can: [
          "Pick a date and Lunch or Dinner to see every label for that meal, exactly as it will print.",
          "Search by name, mobile or address, filter by diet or carb type, and sort by diet and carb type so boxes for the same meal print together.",
          "See how many labels there are, split by veg, non-veg and carb type.",
          "Print all the labels, only the ones you tick, or one label at a time.",
          "Edit a label before printing, for that day only or for all of that customer's future labels, without touching their profile.",
          "Export Excel: the same details in a spreadsheet (name, address, date, mobile, macros, diet, carb code and more), if you'd rather print from OpenLabel+ or another label program.",
          "Label design: change the label size, the position, the text sizes, which lines show, the Veg and Non Veg wording, which side of the bar the carb type goes, and the website. Test print a design before you save it. Saving changes it for every admin.",
        ],
        note: "Labels lists everyone due that meal, the same list as the Meal Delivery List. Print after the cut-off (10:30 AM for lunch, 4:00 PM for dinner) so last-minute cancellations are left out, or press Refresh before printing. Print All Labels on the Meal Delivery List uses the same design.",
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
        howItWorks: [
          {
            title: "Sorting and filtering",
            points: [
              "Click a column heading to sort the list by it. Words go A to Z and quantities start with the highest. Click the same heading again to reverse the order. An arrow shows which column is sorted, and empty values always go to the bottom.",
              "Use the search box and the filters above each list to narrow it down. 'Showing X of Y' tells you how many are hidden, and Clear filters shows everything again.",
              "Stock: filter by category, or by status: low stock, below zero, used or bought in these dates, no movement in these dates, active or archived. Export (Excel) saves exactly what's on screen, in the same order.",
              "Purchases: search by item, supplier, note or who recorded it, and filter by category, supplier or payment method (or 'Not in Expenses'). Total spent follows your filters.",
              "Wastage: search, and filter by category or reason.",
              "Meal usage: show lunch or dinner only, search by dish, show only meals with missing recipes, and sort by newest, oldest, meals served, stock items used or missing recipes.",
              "Items & opening: filter by category, or find archived items, low stock, items without an opening balance, and items that are or aren't in any recipe.",
              "Stock count: show only items not counted yet, counted, counted with a difference, or below zero, and sort by category, name, system quantity or biggest difference.",
            ],
          },
        ],
        can: [
          "Stock: opening, purchased, used, wasted, corrections and closing for any dates, with stock value, low-stock warnings and an Excel export. Click an item to see every entry.",
          "Purchases: record stock as it arrives, with the price and supplier. Each purchase is also added to Expenses under Raw Material, unless you untick it.",
          "Wastage: record stock that was thrown away, with a reason.",
          "Stock count: enter what is on the shelf. Any difference is saved as a correction, so the balance matches what you counted.",
          "Meal usage: see what each lunch and dinner took out and which dishes had no recipe. Recalculate a day after fixing a recipe or a menu.",
          "Items & opening: add stock items and categories, set low-stock levels, and enter the opening balances on the day you start.",
          "Sort and filter every list to find things quickly (see Sorting and filtering above).",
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
          "In a customer's popup, see their wallet balance, referral code and wallet history. Add or remove credit with a reason, or pay out their credit as money.",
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
      {
        path: "/dashboard/referrals",
        summary:
          "Customers invite friends with their own code. When a friend pays for their first plan, both get wallet credit to spend on plans. You set the rewards, and you can pay credit out as money to people who would rather have cash.",
        howItWorks: [
          {
            title: "The wallet, in plain words",
            points: [
              "Every customer has a wallet, under Wallet & Referrals in the app and on the website.",
              "It holds credit, not cash. Think of it as a Mealprep gift card: it can only pay for meal plans.",
              "Credit comes in three ways: rewards for inviting friends, a refund of a plan that was paid partly with credit, and credit you add by hand.",
              "At checkout the customer switches on Use wallet balance, and the credit comes off the price. Any coupon is taken off first, and they always pay at least ₹1.",
              "Credit never expires. The customer can see every rupee that came in or went out in their wallet history.",
            ],
          },
          {
            title: "How a referral works: an example",
            steps: [
              "Priya already eats with Mealprep. Her Wallet & Referrals page shows her own code, for example PRIYAK7M, with buttons to copy or share it on WhatsApp.",
              "Her friend Rahul signs up and types PRIYAK7M in the Referral code box. If he forgets, he can still add it on his own Wallet & Referrals page, as long as he hasn't bought a plan yet.",
              "Nothing is given yet. Rahul first has to buy and pay for a plan with at least the minimum number of meals you set (6 to begin with, so the Trial plan doesn't count).",
              "The moment Rahul's payment goes through, Priya gets ₹300 and Rahul gets ₹200 in their wallets (or whatever amounts you set). Both see it straight away.",
              "The next time either of them buys or renews a plan, the credit comes off the price.",
            ],
          },
          {
            title: "Rules that protect you",
            points: [
              "A code only works for a brand-new customer who has never bought a plan. Each customer can use one code, and nobody can use their own.",
              "Signing up alone earns nothing. Credit is only given after a real, paid plan.",
              "If the friend's first plan is refunded, both credits are taken back automatically.",
              "The monthly limit caps how many rewards one person can earn in a calendar month. Once they reach it, their friends still get the welcome credit, but the inviter gets nothing for those friends.",
              "Switching the programme off stops new codes and new rewards straight away. Credit customers already have stays in their wallet and can still be spent.",
            ],
          },
          {
            title: "Customers who invite friends but don't order",
            points: [
              "Some people recommend you to lots of friends but don't eat with you themselves, so their credit just sits in the wallet. You can pay it to them as money instead.",
              "This is entirely in your hands. Customers can't ask for a payout in the app, there is no Pay out button on their side, and they aren't notified when you pay them.",
            ],
            steps: [
              "Find them under Customers with wallet credit on this page, biggest balance first. The No active plan and Never used credit filters show exactly these people.",
              "Call or WhatsApp them and agree the amount.",
              "Send them the money by UPI, bank transfer or cash.",
              "Press Pay out next to their name. Enter the amount (all of it or part), how you paid, the date, the UPI or bank reference and a reason, then press Record payout.",
              "The amount comes off their wallet, so it can't also be spent on a plan, and the payment is added to Expenses under Referral Payouts. The customer only sees a lower balance: the payout itself never shows in their wallet history.",
            ],
          },
          {
            title: "Everything is logged",
            points: [
              "Every payout is saved in the Audit Log with who recorded it, the reason, the amount, how it was paid, the reference, and the wallet balance before and after.",
              "Undoing a payout needs a reason too, and is logged the same way. The payout stays in Recent payouts, marked Undone, so nothing disappears.",
              "Adding or removing credit by hand is logged as well.",
              "Payout records stay in the Audit Log even if the customer later deletes their account, because they are a record of money the business paid.",
            ],
          },
        ],
        can: [
          "See five numbers at a glance: credit customers haven't spent yet, credit given and used this month, credit paid out as money this month, and how many referrals were rewarded.",
          "Switch the programme on or off, and set the reward for the inviter, the welcome credit for the friend, the minimum meals in the friend's first plan, and the monthly limit.",
          "See every customer who has credit: their balance, how much they earned by inviting, what they used and were paid out, when they last used credit, and whether they have an active plan.",
          "Pay out all or part of a customer's credit, with a reason. You can't pay out more than they have, and whatever you don't pay out stays in the wallet. Only admins can do this and only admins see it.",
          "Undo a payout recorded by mistake under Recent payouts, with a reason. The credit goes back into the wallet, the matching expense is deleted, and the payout stays in the list marked Undone.",
          "Follow every referral. Waiting means the friend hasn't paid for a qualifying plan yet, Rewarded means both got their credit, and Reversed means the friend's plan was refunded so the credit was taken back.",
          "Add or remove credit for one customer, for example as a goodwill gesture after a late delivery, from their popup in All Registered Users. You must give a reason: the customer sees it, and the change is saved in the Audit Log.",
        ],
        note: "Use Pay out only when you really hand over money, and Remove credit only to fix a mistake, so your Expenses stay right. If you pay out a reward and the friend's first plan is refunded later, the reward is still taken back, so that customer's balance drops below zero and their next credit fills the gap first. To be safe, wait until the friend has had a few meals before paying out.",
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
        note: "Stock purchases recorded in Inventory appear here under Raw Material, and wallet payouts under Referral Payouts. Change those in Inventory or in Referrals & Wallet, so the stock or the customer's wallet stays in step with the expense.",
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
        summary: "Every admin change to a customer's subscription or wallet, every wallet payout, and every account deletion, for a chosen period.",
        can: [
          "Pick a month and year.",
          "Filter by Create, Update, Cancel, Account deleted, Wallet payout, Payout undone or Wallet credit changed.",
          "See who made each change and the reason given.",
          "Account deletions show whether an admin or the customer did it, their contact details, and the meals and wallet balance that were lost.",
          "Wallet entries show the amount, how a payout was paid and its reference, whether it went to Expenses, and the wallet balance before and after.",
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
