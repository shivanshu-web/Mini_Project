import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Info,
  Loader2,
  TrendingDown,
  TrendingUp,
  Lightbulb,
} from "lucide-react";
import { explainPrice } from "../api/laptopApi";
import { usePrediction } from "../hooks/usePrediction";
import ImpactBar from "../components/ImpactBar";
import { formatINR, formatSignedINR } from "../utils/format";
import { buildInsights } from "../utils/insights";

const toneStyles = {
  up: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  down: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  info: "border-indigo-500/30 bg-indigo-500/10 text-indigo-300",
};
const toneIcons = { up: TrendingUp, down: TrendingDown, info: Lightbulb };

export default function ExplanationPage() {
  const { result, explanation, setExplanation } = usePrediction();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const resultId = result?.id;
  const specs = result?.specs;
  const cached = explanation && explanation.forId === resultId ? explanation.data : null;

  // Fetch the SHAP explanation once per prediction (cached in context)
  useEffect(() => {
    if (!specs || cached) return;
    let cancelled = false;

    explainPrice(specs)
      .then((res) => {
        if (!cancelled) setExplanation({ forId: resultId, data: res.explanation });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.data?.error ||
              "Could not load the explanation. Please try again."
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [specs, resultId, cached, attempt, setExplanation]);

  // Nothing to explain yet (e.g. page opened directly or refreshed)
  if (!result) return <Navigate to="/predict" replace />;

  const retry = () => {
    setError("");
    setAttempt((n) => n + 1);
  };

  const backLink = (
    <Link
      to="/predict"
      className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-slate-200"
    >
      <ArrowLeft className="h-4 w-4" />
      Back to prediction
    </Link>
  );

  if (error) {
    return (
      <div className="space-y-6">
        {backLink}
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <p>{error}</p>
            <button
              onClick={retry}
              className="mt-2 font-semibold text-rose-100 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!cached) {
    return (
      <div className="space-y-6">
        {backLink}
        <div className="flex h-72 items-center justify-center text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-400" />
          Calculating SHAP values...
        </div>
      </div>
    );
  }

  const exp = cached;
  const maxAbs = Math.max(...exp.contributions.map((c) => Math.abs(c.impact_inr)), 1);
  const insights = buildInsights(exp);

  return (
    <div className="space-y-8">
      {backLink}

      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">
          XAI Explanation
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Why the model predicted {formatINR(exp.estimated_price_inr)}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {specs.company} {specs.type_name} • {specs.cpu_brand} • {specs.ram}GB RAM •{" "}
          {specs.ssd}GB SSD • {specs.gpu} graphics • {specs.resolution}
        </p>
      </div>

      {/* Price build-up: baseline + up - down = estimate */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs text-slate-400">Typical laptop (baseline)</p>
          <p className="mt-2 text-2xl font-bold text-white">{formatINR(exp.base_price_inr)}</p>
          <p className="mt-1 text-xs text-slate-500">Model&apos;s average prediction</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
          <p className="text-xs text-emerald-300">Pushed the price up</p>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            {formatSignedINR(exp.total_positive_inr)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sum of green bars</p>
        </div>
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-5">
          <p className="text-xs text-rose-300">Pulled the price down</p>
          <p className="mt-2 text-2xl font-bold text-rose-400">
            {formatSignedINR(exp.total_negative_inr)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sum of red bars</p>
        </div>
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-slate-900 to-indigo-950/50 p-5">
          <p className="text-xs text-indigo-300">Predicted price</p>
          <p className="mt-2 text-2xl font-bold text-white">{formatINR(exp.estimated_price_inr)}</p>
          <p className="mt-1 text-xs text-slate-500">Baseline + up − down</p>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Impact bars */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-white">
              Impact of each feature on the price
            </h3>
            <div className="flex items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Lowers price
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Raises price
              </span>
            </div>
          </div>

          <div className="space-y-5">
            {exp.contributions.map((item) => (
              <ImpactBar key={item.feature} item={item} maxAbs={maxAbs} />
            ))}
          </div>

          <p className="mt-6 flex items-start gap-2 border-t border-slate-800 pt-4 text-xs leading-relaxed text-slate-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Features are sorted by influence. Each bar shows how many rupees that
            feature added to, or removed from, the typical laptop price.
          </p>
        </section>

        {/* Insights */}
        <aside className="space-y-4 lg:col-span-4">
          <h3 className="text-base font-semibold text-white">Key insights</h3>
          {insights.map((insight) => {
            const Icon = toneIcons[insight.tone];
            return (
              <div
                key={insight.title}
                className={`rounded-2xl border p-4 ${toneStyles[insight.tone]}`}
              >
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Icon className="h-4 w-4 shrink-0" />
                  {insight.title}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {insight.text}
                </p>
              </div>
            );
          })}
        </aside>
      </div>

      <p className="text-xs leading-relaxed text-slate-500">
        Explanations are computed with SHAP (TreeExplainer) on the XGBoost model.
        The model predicts log-price, so SHAP contributions are converted to rupees
        proportionally; the rupee figures are an approximate attribution, not exact
        price tags for individual components.
      </p>
    </div>
  );
}
