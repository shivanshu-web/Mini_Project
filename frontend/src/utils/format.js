const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** 125000.4 -> "₹1,25,000" */
export const formatINR = (value) => `₹${inr.format(Math.round(Math.abs(value)))}`;

/** 1500 -> "+₹1,500", -1500 -> "−₹1,500" */
export const formatSignedINR = (value) => {
  const rounded = Math.round(value);
  if (rounded === 0) return "₹0";
  return `${rounded > 0 ? "+" : "−"}${formatINR(rounded)}`;
};
