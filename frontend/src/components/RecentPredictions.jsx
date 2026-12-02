import { History } from "lucide-react";
import { formatINR } from "../utils/format";

export default function RecentPredictions({ history }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="mb-4 flex items-center gap-2">
        <History className="h-4 w-4 text-indigo-400" />
        <h3 className="text-sm font-semibold text-white">Recent Predictions</h3>
      </div>

      {history.length === 0 ? (
        <p className="text-xs text-slate-500">
          No predictions yet in this session.
        </p>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/50 px-3.5 py-2.5 text-xs"
            >
              <div>
                <p className="font-medium text-slate-200">
                  {item.specs.company} {item.specs.type_name}
                </p>
                <p className="text-slate-400">
                  {item.specs.cpu_brand} • {item.specs.ram}GB •{" "}
                  {item.specs.ssd}GB SSD
                </p>
              </div>
              <span className="font-semibold text-indigo-300">
                {formatINR(item.prediction.estimated_price_inr)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
