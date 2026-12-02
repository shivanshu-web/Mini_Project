import { useEffect, useMemo, useState } from "react";
import { PredictionContext } from "./PredictionContext";
import { DEFAULT_FORM } from "../constants";
import { getHealth } from "../api/laptopApi";

/**
 * Keeps the state that must survive moving between the three pages:
 * the form values, the latest prediction, the cached SHAP explanation
 * and the backend status shown in the header.
 */
export default function PredictionProvider({ children }) {
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [result, setResult] = useState(null); // { id, timestamp, specs, prediction }
  const [explanation, setExplanation] = useState(null); // { forId, data }
  const [systemStatus, setSystemStatus] = useState("checking");

  useEffect(() => {
    getHealth()
      .then((health) =>
        setSystemStatus(health.status === "ok" ? "online" : "degraded")
      )
      .catch(() => setSystemStatus("offline"));
  }, []);

  const value = useMemo(
    () => ({
      formData,
      setFormData,
      result,
      setResult,
      explanation,
      setExplanation,
      systemStatus,
    }),
    [formData, result, explanation, systemStatus]
  );

  return (
    <PredictionContext.Provider value={value}>
      {children}
    </PredictionContext.Provider>
  );
}
