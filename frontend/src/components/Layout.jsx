import { Link, NavLink, Outlet } from "react-router-dom";
import { Laptop } from "lucide-react";
import { usePrediction } from "../hooks/usePrediction";

const steps = [
  { to: "/", label: "Home", end: true },
  { to: "/predict", label: "Predict" },
  { to: "/explain", label: "Explain" },
];

export default function Layout() {
  const { systemStatus } = usePrediction();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
              <Laptop className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                SpecPrice AI
              </h1>
              <p className="text-xs text-slate-400">
                XGBoost Laptop Valuation Engine
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {steps.map((step, i) => (
              <NavLink
                key={step.to}
                to={step.to}
                end={step.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-indigo-500/15 text-indigo-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`
                }
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-current text-[10px]">
                  {i + 1}
                </span>
                {step.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                systemStatus === "online"
                  ? "bg-emerald-400"
                  : systemStatus === "checking"
                  ? "bg-amber-400 animate-pulse"
                  : "bg-rose-500"
              }`}
            />
            <span className="text-slate-300">
              {systemStatus === "online"
                ? "ML Pipeline Ready"
                : systemStatus === "checking"
                ? "Connecting..."
                : "Service Offline"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
