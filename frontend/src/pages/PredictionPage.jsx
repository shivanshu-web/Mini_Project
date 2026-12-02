import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { getHistory, getMetadata, predictPrice } from "../api/laptopApi";
import { usePrediction } from "../hooks/usePrediction";
import SpecsForm from "../components/SpecsForm";
import ResultCard from "../components/ResultCard";
import RecentPredictions from "../components/RecentPredictions";

export default function PredictionPage() {
  const { formData, setFormData, result, setResult, systemStatus } =
    usePrediction();

  const [metadata, setMetadata] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [predicting, setPredicting] = useState(false);
  const [error, setError] = useState("");

  // Load dropdown options (learned model categories) and recent history
  useEffect(() => {
    async function load() {
      try {
        const [meta, hist] = await Promise.all([getMetadata(), getHistory()]);
        setMetadata(meta);
        setHistory(hist || []);

        // Ensure the selections exist in the learned model categories
        const cats = meta.categories;
        setFormData((prev) => ({
          ...prev,
          company: cats.Company.includes(prev.company) ? prev.company : cats.Company[0],
          type_name: cats.TypeName.includes(prev.type_name) ? prev.type_name : cats.TypeName[0],
          gpu: cats.Gpu.includes(prev.gpu) ? prev.gpu : cats.Gpu[0],
          op_sys: cats.OpSys.includes(prev.op_sys) ? prev.op_sys : cats.OpSys[0],
          cpu_brand: cats.Cpu_brand.includes(prev.cpu_brand) ? prev.cpu_brand : cats.Cpu_brand[0],
        }));
      } catch (err) {
        console.error(err);
        setError(
          "Could not connect to the backend/ML service. Ensure both FastAPI (port 8000) and Express (port 5000) are running."
        );
      } finally {
        setLoadingMeta(false);
      }
    }
    load();
  }, [setFormData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "ram" || name === "ssd" || name === "screen_size"
          ? Number(value)
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setPredicting(true);

    try {
      const data = await predictPrice(formData);
      setResult(data);
      setHistory((prev) => [data, ...prev.slice(0, 9)]);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          "Prediction failed. Please verify your inputs and try again."
      );
    } finally {
      setPredicting(false);
    }
  };

  return (
    <>
      <div className="mb-8">
        <h2 className="text-2xl font-bold tracking-tight text-white">
          Predict Laptop Price
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          Choose the specifications below to get an estimated price in ₹.
        </p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SpecsForm
            metadata={metadata}
            formData={formData}
            loadingMeta={loadingMeta}
            predicting={predicting}
            disabled={predicting || loadingMeta || systemStatus === "offline"}
            onChange={handleChange}
            onSubmit={handleSubmit}
          />
        </div>

        <div className="space-y-6 lg:col-span-5">
          <ResultCard result={result} />
          <RecentPredictions history={history} />
        </div>
      </div>
    </>
  );
}
