import { formatINR } from "./format";

/**
 * Turns the SHAP explanation returned by the API into short, plain-English
 * insights. Each insight is { tone: "up" | "down" | "info", title, text }.
 */
export function buildInsights(explanation) {
  const {
    contributions,
    base_price_inr: base,
    estimated_price_inr: price,
    total_positive_inr: totalUp,
    total_negative_inr: totalDown,
  } = explanation;

  const ups = contributions.filter((c) => c.direction === "increase");
  const downs = contributions.filter((c) => c.direction === "decrease");
  const neutral = contributions.filter((c) => c.direction === "neutral");
  const insights = [];

  if (ups[0]) {
    const top = ups[0];
    insights.push({
      tone: "up",
      title: `${top.label} raises the price the most`,
      text: `${top.label} (${top.value}) adds about ${formatINR(
        top.impact_inr
      )}, making it the strongest upward factor (${top.share_pct}% of the total influence).`,
    });
  }

  if (downs[0]) {
    const top = downs[0];
    insights.push({
      tone: "down",
      title: `${top.label} pulls the price down the most`,
      text: `${top.label} (${top.value}) lowers the estimate by about ${formatINR(
        top.impact_inr
      )} compared to a typical laptop (${top.share_pct}% of the total influence).`,
    });
  }

  const diff = price - base;
  insights.push({
    tone: "info",
    title: "Net effect on the estimate",
    text: `Starting from the model's typical price of ${formatINR(base)}, the upward factors add ${formatINR(
      totalUp
    )} and the downward factors remove ${formatINR(totalDown)}. The final estimate is ${formatINR(
      diff
    )} ${diff >= 0 ? "above" : "below"} that baseline.`,
  });

  if (neutral.length > 0) {
    insights.push({
      tone: "info",
      title: "Little to no influence",
      text: `${neutral.map((c) => c.label).join(", ")} ${
        neutral.length === 1 ? "has" : "have"
      } almost no effect on this particular price.`,
    });
  }

  return insights;
}
