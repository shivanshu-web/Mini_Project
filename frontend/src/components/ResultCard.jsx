import { Link } from "react-router-dom";
import { ArrowRight, BrainCircuit, CheckCircle2 } from "lucide-react";
import { formatINR } from "../utils/format";

export default function ResultCard({ result }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-6 shadow-xl">
      <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">
        Estimated Market Valuation
      </p>

      {result ? (
        <div className="mt-4">
          <div className="text-4xl font-extrabold tracking-tight text-white">
            {formatINR(result.prediction.estimated_price_inr)}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            Predicted via Scikit-Learn + XGBRegressor Pipeline
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-800 pt-4 text-xs">
            <div>
              <span className="text-slate-400">Configuration</span>
              <p className="mt-0.5 font-medium text-slate-200">
                {result.specs.company} {result.specs.type_name}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Core Hardware</span>
              <p className="mt-0.5 font-medium text-slate-200">
                {result.specs.cpu_brand} • {result.specs.ram}GB
              </p>
            </div>
            <div>
              <span className="text-slate-400">Storage & GPU</span>
              <p className="mt-0.5 font-medium text-slate-200">
                {result.specs.ssd}GB SSD • {result.specs.gpu}
              </p>
            </div>
            <div>
              <span className="text-slate-400">Display Density</span>
              <p className="mt-0.5 font-medium text-slate-200">
                {result.specs.screen_size}" ({result.prediction.computed_features.PPI} PPI)
              </p>
            </div>
          </div>

          <Link
            to="/explain"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-5 py-3 text-sm font-semibold text-indigo-200 transition hover:border-indigo-400 hover:bg-indigo-500/20"
          >
            <BrainCircuit className="h-4 w-4" />
            Show XAI Explanation
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-4 py-8 text-center">
          <p className="text-sm text-slate-400">
            Select your desired hardware specifications and click{" "}
            <span className="font-medium text-slate-200">
              Predict Laptop Price
            </span>{" "}
            to generate an INR estimate.
          </p>
        </div>
      )}
    </div>
  );
}
