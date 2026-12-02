import { Link } from "react-router-dom";
import {
  ArrowRight,
  BrainCircuit,
  Cpu,
  Sparkles,
  Zap,
  SlidersHorizontal,
  Lightbulb,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Instant INR estimate",
    text: "An XGBoost model trained on real laptop listings returns a price in rupees in under a second.",
  },
  {
    icon: BrainCircuit,
    title: "Explainable by design",
    text: "SHAP shows how much each spec pushed the price up or down, so the number is never a black box.",
  },
  {
    icon: Cpu,
    title: "9 specs that matter",
    text: "Brand, type, processor, graphics, RAM, SSD, OS, screen sharpness and 4K are all taken into account.",
  },
];

const steps = [
  { icon: SlidersHorizontal, title: "Configure", text: "Pick the laptop specifications." },
  { icon: Sparkles, title: "Predict", text: "Get the estimated market price in ₹." },
  { icon: Lightbulb, title: "Understand", text: "See why the model chose that price." },
];

// Purely illustrative preview of the explanation page
const sample = [
  { label: "RAM", pct: 80, up: true },
  { label: "Brand", pct: 55, up: true },
  { label: "Graphics", pct: 30, up: false },
  { label: "Screen PPI", pct: 18, up: false },
];

export default function LandingPage() {
  return (
    <div className="space-y-20 py-6">
      {/* Hero */}
      <section className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <BrainCircuit className="h-3.5 w-3.5" />
            Machine Learning + Explainable AI
          </span>
          <h2 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Know what a laptop is worth,{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-emerald-300 bg-clip-text text-transparent">
              and why.
            </span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400">
            SpecPrice AI estimates a laptop&apos;s market price in Indian rupees
            from its specifications, then opens the model up so you can see which
            features raised the price and which lowered it.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/predict"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500"
            >
              Predict Price
              <ArrowRight className="h-4 w-4" />
            </Link>
            <span className="text-xs text-slate-500">
              No sign-up. Takes about 30 seconds.
            </span>
          </div>
        </div>

        {/* Illustrative preview */}
        <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 p-6 shadow-xl">
          <div className="mb-5 flex items-center justify-between text-xs">
            <span className="font-medium uppercase tracking-wider text-indigo-400">
              Example explanation
            </span>
            <span className="rounded-md bg-slate-800 px-2 py-1 text-slate-400">
              Illustrative
            </span>
          </div>
          <div className="space-y-4">
            {sample.map((row) => (
              <div key={row.label} className="grid grid-cols-5 items-center gap-3">
                <span className="col-span-1 text-xs text-slate-300">{row.label}</span>
                <div className="relative col-span-4 h-5">
                  <div className="absolute inset-0 rounded bg-slate-950/50" />
                  <div className="absolute inset-y-0 left-1/2 w-px bg-slate-600" />
                  <div
                    className={`absolute inset-y-1 ${
                      row.up
                        ? "left-1/2 rounded-r bg-emerald-500"
                        : "right-1/2 rounded-l bg-rose-500"
                    }`}
                    style={{ width: `${row.pct / 2}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-slate-800 pt-4 text-xs text-slate-400">
            Green bars raise the predicted price, red bars lower it.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="grid gap-5 md:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{text}</p>
          </div>
        ))}
      </section>

      {/* How it works */}
      <section>
        <h3 className="text-center text-xl font-bold text-white">How it works</h3>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-indigo-300">
                {i + 1}
              </div>
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Icon className="h-4 w-4 text-indigo-400" />
                  {title}
                </p>
                <p className="mt-1 text-sm text-slate-400">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
