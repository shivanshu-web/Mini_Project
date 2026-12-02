import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { formatSignedINR } from "../utils/format";

/**
 * One row of the diverging bar chart. Bars grow to the right (green) for
 * features that raise the price and to the left (red) for features that lower it.
 * `maxAbs` is the largest absolute impact, so the biggest bar fills its half.
 */
export default function ImpactBar({ item, maxAbs }) {
  const { label, value, impact_inr: impact, direction } = item;
  const halfWidth =
    direction === "neutral" ? 0 : Math.max((Math.abs(impact) / maxAbs) * 50, 1.5);

  const tone =
    direction === "increase"
      ? "text-emerald-400"
      : direction === "decrease"
      ? "text-rose-400"
      : "text-slate-400";
  const Icon =
    direction === "increase"
      ? TrendingUp
      : direction === "decrease"
      ? TrendingDown
      : Minus;

  return (
    <div className="grid grid-cols-12 items-center gap-x-3 gap-y-1.5">
      <div className="col-span-12 sm:col-span-3">
        <p className="text-sm font-medium text-slate-100">{label}</p>
        <p className="truncate text-xs text-slate-400" title={value}>
          {value}
        </p>
      </div>

      <div
        className="relative col-span-8 h-8 sm:col-span-7"
        role="img"
        aria-label={`${label}: ${formatSignedINR(impact)}`}
      >
        <div className="absolute inset-y-0 left-0 right-0 rounded-md bg-slate-950/50" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-slate-600" />
        {direction === "increase" && (
          <div
            className="animate-grow absolute inset-y-1 left-1/2 origin-left rounded-r-md bg-gradient-to-r from-emerald-600 to-emerald-400"
            style={{ width: `${halfWidth}%` }}
          />
        )}
        {direction === "decrease" && (
          <div
            className="animate-grow absolute inset-y-1 right-1/2 origin-right rounded-l-md bg-gradient-to-l from-rose-600 to-rose-400"
            style={{ width: `${halfWidth}%` }}
          />
        )}
      </div>

      <div
        className={`col-span-4 flex items-center justify-end gap-1.5 text-sm font-semibold sm:col-span-2 ${tone}`}
      >
        <Icon className="h-4 w-4" />
        {formatSignedINR(impact)}
      </div>
    </div>
  );
}
