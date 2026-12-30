import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Gift, Settings, Share2, ShoppingBag, UserPlus, Users, WalletMinimal } from "lucide-react";
import DashboardLayoutComponent from "../../../components/common/Dashboard/Dashboard";
import { formatINR } from "../../../wallet";
import { BalancesCard } from "./BalancesCard";
import { PayoutsCard } from "./PayoutsCard";
import { api, authHeaders, fieldClass, formatDate } from "./referralsShared";

const STATUS_TABS = [
  { key: "", label: "All" },
  { key: "joined", label: "Waiting for first plan" },
  { key: "rewarded", label: "Rewarded" },
  { key: "reversed", label: "Reversed" },
];

const STATUS_STYLES = {
  joined: "bg-amber-50 text-amber-800",
  rewarded: "bg-green-100 text-green-800",
  reversed: "bg-red-50 text-red-700",
};

const STATUS_LABELS = { joined: "Waiting", rewarded: "Rewarded", reversed: "Reversed" };

const HowItWorks = ({ settings }) => {
  const steps = [
    { icon: Share2, title: "Share", body: "A customer shares their own code from Wallet & Referrals in the app or on the website." },
    { icon: UserPlus, title: "Join", body: "A friend who has never bought a plan signs up and enters that code." },
    { icon: ShoppingBag, title: "First plan", body: `The friend pays for a plan with ${settings.minMeals} or more meals. Signing up alone earns nothing.` },
    {
      icon: Gift,
      title: "Both get credit",
      body: `${formatINR(settings.referrerReward)} goes to the customer who invited, ${formatINR(settings.refereeReward)} to the friend, to spend on their next plans.`,
    },
  ];
  return (
    <div data-tour="ref-how" className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex flex-wrap gap-2 justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-900">How it works</h3>
        {!settings.enabled && (
          <span className="px-2.5 py-1 text-xs font-semibold text-amber-800 bg-amber-50 rounded-full">The programme is off, so nothing below happens yet</span>
        )}
      </div>
      <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title} className="flex gap-3 p-3 bg-green-50 rounded-xl border border-green-100">
            <span className="flex flex-shrink-0 justify-center items-center w-9 h-9 bg-white rounded-full text-theme-color-1">
              <step.icon className="w-4 h-4" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-gray-900">
                {index + 1}. {step.title}
              </span>
              <span className="block text-xs text-gray-600">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-gray-500">
        Wallet credit is not cash: it only pays for meal plans. If a customer would rather have money, contact them, pay them, and record it with Pay out below. Only admins can pay out, and customers never see payouts.
      </p>
    </div>
  );
};

const Tile = ({ label, value, hint }) => (
  <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
    <p className="text-xs text-gray-500">{label}</p>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    {hint && <p className="text-xs text-gray-400">{hint}</p>}
  </div>
);

const SettingsForm = ({ settings }) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => setForm(settings), [settings]);

  const set = (key) => (event) => setForm((previous) => ({ ...previous, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    try {
      setIsSaving(true);
      await axios.put(
        api("admin/referral-settings"),
        {
          enabled: form.enabled,
          referrerReward: Number(form.referrerReward),
          refereeReward: Number(form.refereeReward),
          minMeals: Number(form.minMeals),
          monthlyCap: Number(form.monthlyCap),
        },
        authHeaders()
      );
      toast.success("Referral settings saved.");
      queryClient.invalidateQueries({ queryKey: ["referral-settings"] });
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save the settings.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={save} data-tour="ref-settings" className="p-5 space-y-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex gap-2.5 items-center">
        <span className="flex justify-center items-center w-8 h-8 rounded-full bg-green-50 text-theme-color-1">
          <Settings className="w-4 h-4" />
        </span>
        <h3 className="text-lg font-bold text-gray-900">Programme settings</h3>
      </div>
      <label data-tour="ref-switch" className="flex gap-3 items-center p-3 bg-green-50 rounded-xl border border-green-100 cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(form.enabled)}
          onChange={set("enabled")}
          className="w-5 h-5 rounded border-gray-300 text-theme-color-1 focus:ring-theme-color-1"
        />
        <span>
          <span className="block text-sm font-semibold text-gray-900">Referral programme is {form.enabled ? "on" : "off"}</span>
          <span className="block text-xs text-gray-500">When off, codes can't be used and no new rewards are given. Wallet balances can still be spent.</span>
        </span>
      </label>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="block mb-1 text-sm font-medium text-gray-700">Reward for the person who invites (₹)</span>
          <input type="number" min="0" step="1" value={form.referrerReward} onChange={set("referrerReward")} className={fieldClass} />
          <span className="block mt-1 text-xs text-gray-400">The thank-you for the existing customer who shared their code.</span>
        </label>
        <label className="block">
          <span className="block mb-1 text-sm font-medium text-gray-700">Welcome credit for the friend (₹)</span>
          <input type="number" min="0" step="1" value={form.refereeReward} onChange={set("refereeReward")} className={fieldClass} />
          <span className="block mt-1 text-xs text-gray-400">A welcome gift for the new customer who joined with the code.</span>
        </label>
        <label className="block">
          <span className="block mb-1 text-sm font-medium text-gray-700">Minimum meals in the friend's first plan</span>
          <input type="number" min="1" step="1" value={form.minMeals} onChange={set("minMeals")} className={fieldClass} />
          <span className="block mt-1 text-xs text-gray-400">Set to 6 or more to leave out the Trial plan.</span>
        </label>
        <label className="block">
          <span className="block mb-1 text-sm font-medium text-gray-700">Rewards per customer each month</span>
          <input type="number" min="0" step="1" value={form.monthlyCap} onChange={set("monthlyCap")} className={fieldClass} />
          <span className="block mt-1 text-xs text-gray-400">0 means no limit. The friend still gets their credit when the limit is reached.</span>
        </label>
      </div>
      <p className="text-xs text-gray-500">
        Credit is given when the friend's first qualifying plan is paid. If that plan is refunded, both credits are taken back. Wallet credit can
        pay for a plan except the last ₹1, and is used after any coupon.
      </p>
      <div className="flex justify-end">
        <button type="submit" disabled={isSaving} className="px-5 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:opacity-90 disabled:opacity-60">
          {isSaving ? "Saving..." : "Save settings"}
        </button>
      </div>
    </form>
  );
};

const ManageReferrals = () => {
  const [status, setStatus] = useState("");
  const settingsQuery = useQuery({
    queryKey: ["referral-settings"],
    queryFn: async () => (await axios.get(api("admin/referral-settings"), authHeaders())).data,
  });
  const summaryQuery = useQuery({
    queryKey: ["wallet-summary"],
    queryFn: async () => (await axios.get(api("admin/wallet-summary"), authHeaders())).data,
  });
  const referralsQuery = useQuery({
    queryKey: ["admin-referrals", status],
    queryFn: async () => (await axios.get(api("admin/referrals"), { ...authHeaders(), params: status ? { status } : {} })).data.referrals,
  });

  const summary = summaryQuery.data;
  const referrals = referralsQuery.data || [];

  return (
    <DashboardLayoutComponent>
      <div className="p-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-6 w-full max-w-6xl">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Referrals &amp; Wallet</h2>
            <p className="text-sm text-gray-500">
              Customers invite friends with their own code, and both earn wallet credit to spend on plans. Here you set the rewards, see who
              holds credit, and pay credit out as money. To add or remove credit for one customer, open their popup in All Registered Users.
            </p>
          </div>

          {settingsQuery.data && <HowItWorks settings={settingsQuery.data} />}

          <div data-tour="ref-tiles" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Tile label="Unused credit with customers" value={summary ? formatINR(summary.outstanding) : "—"} hint="What customers can still spend" />
            <Tile label="Credit given this month" value={summary ? formatINR(summary.issuedThisMonth) : "—"} hint="Referrals and manual credit" />
            <Tile label="Credit used this month" value={summary ? formatINR(summary.usedThisMonth) : "—"} hint="Taken off plan payments" />
            <Tile label="Paid out this month" value={summary ? formatINR(summary.paidOutThisMonth) : "—"} hint="Credit paid to customers as money" />
            <Tile
              label="Referrals"
              value={summary ? summary.referrals.rewarded : "—"}
              hint={summary ? `rewarded · ${summary.referrals.joined} waiting · ${summary.referrals.reversed} reversed` : ""}
            />
          </div>

          {settingsQuery.data ? <SettingsForm settings={settingsQuery.data} /> : <p className="text-sm text-gray-500">Loading settings...</p>}

          <BalancesCard />

          <PayoutsCard />

          <div data-tour="ref-table" className="p-5 space-y-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex flex-wrap gap-3 justify-between items-start">
              <div className="flex flex-1 gap-2.5 items-start min-w-[260px]">
                <span className="flex flex-shrink-0 justify-center items-center w-8 h-8 rounded-full bg-green-50 text-theme-color-1">
                  <Users className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Referrals</h3>
                  <p className="text-xs text-gray-500">
                    Waiting: the friend hasn't paid for a qualifying plan yet. Rewarded: both got their credit. Reversed: the friend's first plan
                    was refunded, so the credit was taken back.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {STATUS_TABS.map((tab) => (
                  <button
                    key={tab.key || "all"}
                    type="button"
                    onClick={() => setStatus(tab.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors ${
                      status === tab.key ? "bg-theme-color-1 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            {referralsQuery.isLoading ? (
              <p className="text-sm text-gray-500">Loading referrals...</p>
            ) : referrals.length === 0 ? (
              <div className="flex flex-col gap-2 items-center py-8 text-center">
                <Gift className="w-8 h-8 text-gray-300" />
                <p className="text-sm text-gray-500">No referrals here yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs font-semibold tracking-wide text-left text-gray-500 uppercase border-b border-gray-100">
                      <th className="py-2 pr-4">Joined</th>
                      <th className="py-2 pr-4">Invited by</th>
                      <th className="py-2 pr-4">Friend</th>
                      <th className="py-2 pr-4">Code</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4 text-right">Credit given (inviter + friend)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {referrals.map((item) => (
                      <tr key={item._id}>
                        <td className="py-2.5 pr-4 text-gray-600 whitespace-nowrap">{formatDate(item.joinedAt)}</td>
                        <td className="py-2.5 pr-4">
                          <p className="font-semibold text-gray-900">{item.referrer?.name || "Deleted account"}</p>
                          <p className="text-xs text-gray-500">{item.referrer?.mobile}</p>
                        </td>
                        <td className="py-2.5 pr-4">
                          <p className="font-semibold text-gray-900">{item.referee?.name || "Deleted account"}</p>
                          <p className="text-xs text-gray-500">{item.referee?.mobile}</p>
                        </td>
                        <td className="py-2.5 pr-4 font-mono text-xs tracking-wider text-gray-700">{item.code}</td>
                        <td className="py-2.5 pr-4">
                          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${STATUS_STYLES[item.status] || "bg-gray-100 text-gray-600"}`}>
                            {STATUS_LABELS[item.status] || item.status}
                          </span>
                          {item.note && <p className="mt-1 text-xs text-gray-400">{item.note}</p>}
                        </td>
                        <td className="py-2.5 pr-4 text-right whitespace-nowrap">
                          {item.status === "joined" ? (
                            <span className="text-gray-400">—</span>
                          ) : (
                            <span className="text-gray-700">
                              <WalletMinimal className="inline mr-1 w-3.5 h-3.5 text-gray-400" />
                              {formatINR(item.referrerReward)} + {formatINR(item.refereeReward)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default ManageReferrals;
