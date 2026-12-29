import { useCarbLookup } from "../../../carbTypes";

export const CarbTypeBadge = ({ carbType, prefix }) => {
  const carbs = useCarbLookup();
  const color = carbs.color(carbType);
  return (
    <span
      className="inline-block px-2.5 py-1 text-xs font-semibold whitespace-nowrap rounded-full"
      style={{ backgroundColor: `${color}1a`, color }}
    >
      {prefix ? `${prefix} · ` : ""}
      {carbs.label(carbType)}
    </span>
  );
};

export const SubscriptionCarbBadges = ({ subscription }) => {
  if (!subscription?.dinnerCarbType || subscription.dinnerCarbType === subscription.carbType) {
    return <CarbTypeBadge carbType={subscription?.carbType} />;
  }
  return (
    <span className="inline-flex flex-wrap gap-1">
      <CarbTypeBadge carbType={subscription.carbType} prefix="Lunch" />
      <CarbTypeBadge carbType={subscription.dinnerCarbType} prefix="Dinner" />
    </span>
  );
};

export default CarbTypeBadge;
