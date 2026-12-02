import { Navigate, Route, Routes } from "react-router-dom";
import PredictionProvider from "./context/PredictionProvider";
import Layout from "./components/Layout";
import LandingPage from "./pages/LandingPage";
import PredictionPage from "./pages/PredictionPage";
import ExplanationPage from "./pages/ExplanationPage";

/**
 * 3-page flow:
 *   /         Landing page        -> "Predict Price"
 *   /predict  Model prediction    -> "Show XAI Explanation"
 *   /explain  XAI explanation
 */
export default function App() {
  return (
    <PredictionProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/predict" element={<PredictionPage />} />
          <Route path="/explain" element={<ExplanationPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </PredictionProvider>
  );
}
