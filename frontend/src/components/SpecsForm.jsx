import { Cpu, HardDrive, Monitor, Sparkles, Loader2 } from "lucide-react";

const fieldClass =
  "w-full rounded-xl border border-slate-700 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none";

function Field({ label, icon: Icon, className = "", children }) {
  return (
    <div className={className}>
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
        {Icon && <Icon className="h-3.5 w-3.5 text-indigo-400" />}
        {label}
      </label>
      {children}
    </div>
  );
}

function Select({ name, value, onChange, options }) {
  return (
    <select name={name} value={value} onChange={onChange} className={fieldClass}>
      {options.map(({ value: v, label }) => (
        <option key={v} value={v}>
          {label}
        </option>
      ))}
    </select>
  );
}

const plain = (items) => items.map((item) => ({ value: item, label: item }));

const ssdLabel = (gb) =>
  gb === 0
    ? "0 GB (HDD Only)"
    : gb >= 1024
    ? `${gb / 1024} TB (${gb} GB)`
    : `${gb} GB`;

export default function SpecsForm({
  metadata,
  formData,
  loadingMeta,
  predicting,
  disabled,
  onChange,
  onSubmit,
}) {
  // Live client-side PPI preview
  const [w, h] = formData.resolution.split("x").map(Number);
  const livePpi =
    w && h && formData.screen_size > 0
      ? Math.round((Math.hypot(w, h) / formData.screen_size) * 100) / 100
      : 0;
  const is4k = w >= 3840 || h >= 2160;

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl"
    >
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">
          Configure Laptop Specifications
        </h2>
        <span className="rounded-md bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
          9 Model Features
        </span>
      </div>

      {loadingMeta ? (
        <div className="flex h-64 items-center justify-center text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-400" />
          Loading model categories...
        </div>
      ) : (
        metadata && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Brand (Company)">
              <Select
                name="company"
                value={formData.company}
                onChange={onChange}
                options={plain(metadata.categories.Company)}
              />
            </Field>

            <Field label="Form Factor (TypeName)">
              <Select
                name="type_name"
                value={formData.type_name}
                onChange={onChange}
                options={plain(metadata.categories.TypeName)}
              />
            </Field>

            <Field label="Processor (CPU)" icon={Cpu}>
              <Select
                name="cpu_brand"
                value={formData.cpu_brand}
                onChange={onChange}
                options={plain(metadata.categories.Cpu_brand)}
              />
            </Field>

            <Field label="Graphics (GPU)">
              <Select
                name="gpu"
                value={formData.gpu}
                onChange={onChange}
                options={plain(metadata.categories.Gpu)}
              />
            </Field>

            <Field label="Memory (RAM)">
              <Select
                name="ram"
                value={formData.ram}
                onChange={onChange}
                options={metadata.numeric_options.ram.map((gb) => ({
                  value: gb,
                  label: `${gb} GB`,
                }))}
              />
            </Field>

            <Field label="SSD Storage" icon={HardDrive}>
              <Select
                name="ssd"
                value={formData.ssd}
                onChange={onChange}
                options={metadata.numeric_options.ssd.map((gb) => ({
                  value: gb,
                  label: ssdLabel(gb),
                }))}
              />
            </Field>

            <Field label="Screen Size (Inches)" icon={Monitor}>
              <input
                type="number"
                step="0.1"
                min="10.0"
                max="20.0"
                name="screen_size"
                value={formData.screen_size}
                onChange={onChange}
                className={fieldClass}
              />
            </Field>

            <Field label="Display Resolution">
              <Select
                name="resolution"
                value={formData.resolution}
                onChange={onChange}
                options={plain(metadata.numeric_options.resolutions)}
              />
            </Field>

            <Field label="Operating System" className="sm:col-span-2">
              <Select
                name="op_sys"
                value={formData.op_sys}
                onChange={onChange}
                options={plain(metadata.categories.OpSys)}
              />
            </Field>
          </div>
        )
      )}

      {/* Live Engineered Features Preview */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs text-slate-400">
        <span>Derived Display Features:</span>
        <div className="flex items-center gap-3">
          <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-mono text-indigo-300">
            PPI: {livePpi}
          </span>
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-emerald-300">
            4K Panel: {is4k ? "Yes (1)" : "No (0)"}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {predicting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Running XGBoost Inference...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Predict Laptop Price
          </>
        )}
      </button>
    </form>
  );
}
