import { useState } from "react";
import { Helmet } from "react-helmet";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { CircleMinus, Copy, Gift, MessageCircle, RotateCcw, ShieldCheck, ShoppingBag, Sparkles, Ticket, Users, WalletMinimal } from "lucide-react";
import DashboardLayoutComponent from "../../components/common/Dashboard/Dashboard";
import { applyReferralCode, formatINR, useWallet, WALLET_KEY } from "../../wallet";

const WEBSITE_URL = "https://mealprep.co.in";

const KIND_ICONS = {
  referral_reward: Gift,
  referral_bonus: Sparkles,
  purchase: ShoppingBag,
  refund: RotateCcw,
  admin_adjust: ShieldCheck,
  reversal: CircleMinus,
};

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const SectionTitle = ({ icon: Icon, title }) => (
  <div className="flex gap-2.5 items-center">
    <span className="flex flex-shrink-0 justify-center items-center w-8 h-8 rounded-full bg-green-50 text-theme-color-1">
      <Icon className="w-4 h-4" />
    </span>
    <h3 className="text-base font-bold text-gray-900">{title}</h3>
  </div>
);

const Card = ({ children }) => <div className="p-3.5 space-y-2.5 bg-white rounded-2xl border border-gray-100 shadow-sm sm:p-5">{children}</div>;

const ReferralStatus = ({ item }) => {
  if (item.status === "rewarded") {
    return item.reward > 0 ? (
      <span className="px-2 py-0.5 text-[11px] font-semibold text-green-800 bg-green-100 rounded-full">Earned {formatINR(item.reward)}</span>
    ) : (
      <span className="px-2 py-0.5 text-[11px] font-semibold text-gray-600 bg-gray-100 rounded-full">{item.note || "No reward"}</span>
    );
  }
  if (item.status === "reversed") {
    return <span className="px-2 py-0.5 text-[11px] font-semibold text-red-700 bg-red-50 rounded-full">Refunded</span>;
  }
  return <span className="px-2 py-0.5 text-[11px] font-semibold text-amber-800 bg-amber-50 rounded-full">Waiting for first plan</span>;
};

const Wallet = () => {
  const queryClient = useQueryClient();
  const { data, isLoading, isError, refetch } = useWallet();
  const [code, setCode] = useState("");
  const [isApplying, setIsApplying] = useState(false);

  const header = (
    <div>
      <p className="text-xs text-gray-500 sm:text-sm">Dashboard &rsaquo; Wallet</p>
      <h2 className="text-[22px] leading-7 font-bold text-gray-900 sm:text-2xl">Wallet &amp; Referrals</h2>
      <p className="text-sm text-gray-500">Earn credit by inviting friends and use it on your next plan.</p>
    </div>
  );

  const body = () => {
    if (isLoading) return <p className="py-10 text-sm text-center text-gray-500">Loading your wallet...</p>;
    if (isError || !data) {
      return (
        <Card>
          <p className="text-sm text-center text-gray-600">We couldn't load your wallet.</p>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => refetch()}
              className="px-4 py-2 text-sm font-semibold rounded-lg border-[1.5px] text-theme-color-1 border-theme-color-1 hover:bg-green-50"
            >
              Try again
            </button>
          </div>
        </Card>
      );
    }

    const { balance, referral, referrals, transactions } = data;
    const shareText = `Use my code ${referral.code} on Mealprep and get ${formatINR(referral.refereeReward)} in your wallet after your first meal plan. Sign up at ${WEBSITE_URL}`;

    const copyCode = async () => {
      try {
        await navigator.clipboard.writeText(referral.code);
        toast.success("Code copied.");
      } catch {
        toast.error("Could not copy. Select the code and copy it instead.");
      }
    };

    const applyCode = async (event) => {
      event.preventDefault();
      const trimmed = code.trim();
      if (!trimmed || isApplying) return;
      setIsApplying(true);
      try {
        const result = await applyReferralCode(trimmed);
        toast.success(result.message);
        setCode("");
        queryClient.invalidateQueries({ queryKey: WALLET_KEY });
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not apply that code.");
      } finally {
        setIsApplying(false);
      }
    };

    return (
      <>
        <div className="p-4 space-y-1 text-white bg-gradient-to-br rounded-2xl shadow-[0_6px_14px_rgba(44,122,75,0.3)] from-[#3C9B62] via-theme-color-1 to-[#1F5E39] sm:p-6">
          <div className="flex gap-2.5 items-center mb-1">
            <span className="flex justify-center items-center w-9 h-9 rounded-full bg-white/20">
              <WalletMinimal className="w-[22px] h-[22px]" />
            </span>
            <span className="text-sm font-semibold text-green-100">Wallet balance</span>
          </div>
          <p className="text-[28px] leading-9 font-bold">{formatINR(balance)}</p>
          <p className="text-xs text-green-100">Use it at checkout when you buy or renew a plan.</p>
          {referral.earned > 0 && (
            <span className="inline-flex gap-1.5 items-center px-2.5 py-1 mt-2 text-[11px] font-semibold rounded-full bg-white/20">
              <Gift className="w-3 h-3" />
              {formatINR(referral.earned)} earned from referrals
            </span>
          )}
        </div>

        <Card>
          {referral.enabled ? (
            <>
              <SectionTitle icon={Gift} title={`Invite friends, earn ${formatINR(referral.referrerReward)}`} />
              <p className="text-sm text-gray-600">
                Your friend gets {formatINR(referral.refereeReward)} in their wallet after their first plan of {referral.minMeals}+ meals.
                You get {formatINR(referral.referrerReward)} when they buy it.
              </p>
              <div className="flex flex-wrap gap-3 items-center p-3 bg-green-50 rounded-xl border-[1.5px] border-dashed border-green-200">
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold tracking-wide text-gray-500">YOUR CODE</p>
                  <p className="text-[22px] leading-7 font-bold tracking-[0.15em] text-gray-900 select-all">{referral.code}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={copyCode}
                    className="flex gap-1.5 items-center px-3 py-2 text-sm font-semibold bg-white rounded-lg border-[1.5px] text-theme-color-1 border-theme-color-1 hover:bg-green-50"
                  >
                    <Copy className="w-4 h-4" />
                    Copy
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex gap-1.5 items-center px-3 py-2 text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:opacity-90"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Share
                  </a>
                </div>
              </div>
              <ol className="space-y-1.5">
                {["Share your code with a friend", "They sign up and buy their first plan", "You both get wallet credit"].map((step, index) => (
                  <li key={step} className="flex gap-2 items-center text-xs text-gray-700">
                    <span className="flex flex-shrink-0 justify-center items-center w-5 h-5 text-[11px] font-bold text-white rounded-full bg-theme-color-1">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <SectionTitle icon={Gift} title="Refer & Earn" />
              <p className="text-sm text-gray-600">Referrals are paused right now. You can still use your wallet balance when you buy or renew a plan.</p>
            </>
          )}
        </Card>

        {referral.canApplyCode ? (
          <Card>
            <SectionTitle icon={Ticket} title="Have a referral code?" />
            <p className="text-xs text-gray-500">
              Enter a friend's code before your first plan. You'll get {formatINR(referral.refereeReward)} after you buy it.
            </p>
            <form onSubmit={applyCode} className="flex gap-2">
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                maxLength={20}
                placeholder="e.g. AARAV7K2"
                aria-label="Referral code"
                className="block flex-1 min-w-0 h-[42px] rounded-lg border-0 px-3.5 text-base tracking-wider text-gray-900 bg-white shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-theme-color-1 sm:text-sm"
              />
              <button
                type="submit"
                disabled={isApplying || !code.trim()}
                className="px-4 h-[42px] text-sm font-semibold text-white rounded-lg bg-theme-color-1 hover:opacity-90 disabled:opacity-60"
              >
                {isApplying ? "Applying..." : "Apply"}
              </button>
            </form>
          </Card>
        ) : (
          referral.usedCode && <p className="px-1 text-xs text-gray-500">You joined with code {referral.usedCode}.</p>
        )}

        <Card>
          <SectionTitle icon={Users} title="Your referrals" />
          {referrals.length === 0 ? (
            <p className="text-sm text-gray-500">No referrals yet. Share your code to get started.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {referrals.map((item) => (
                <li key={item._id} className="flex gap-3 justify-between items-center py-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                    <p className="text-[11px] text-gray-500">Joined {formatDate(item.joinedAt)}</p>
                  </div>
                  <ReferralStatus item={item} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <SectionTitle icon={WalletMinimal} title="Wallet history" />
          {transactions.length === 0 ? (
            <p className="text-sm text-gray-500">No wallet activity yet.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {transactions.map((tx) => {
                const Icon = KIND_ICONS[tx.kind] || WalletMinimal;
                const credit = tx.amount > 0;
                return (
                  <li key={tx._id} className="flex gap-3 items-center py-2">
                    <span
                      className={`flex flex-shrink-0 justify-center items-center w-8 h-8 rounded-full ${
                        credit ? "bg-green-50 text-theme-color-1" : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      <Icon className="w-[15px] h-[15px]" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{tx.note || (credit ? "Credit" : "Debit")}</p>
                      <p className="text-[11px] text-gray-500">{formatDate(tx.createdAt)}</p>
                    </div>
                    <span className={`text-sm font-bold ${credit ? "text-green-700" : "text-gray-900"}`}>
                      {credit ? "+" : "−"}
                      {formatINR(Math.abs(tx.amount))}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </>
    );
  };

  return (
    <DashboardLayoutComponent>
      <Helmet>
        <title>Wallet &amp; Referrals | Mealprep</title>
      </Helmet>
      <div className="px-4 pt-3 pb-4 w-full text-left sm:p-6 md:p-8">
        <div className="mx-auto space-y-3 max-w-3xl sm:space-y-5">
          {header}
          {body()}
        </div>
      </div>
    </DashboardLayoutComponent>
  );
};

export default Wallet;
