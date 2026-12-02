"""
Explainable-AI (XAI) helper for the laptop price model.

The saved model is a scikit-learn Pipeline:

    step1 -> ColumnTransformer  (OneHotEncoder for categoricals + passthrough numerics)
    step2 -> XGBRegressor       (predicts log(price))

SHAP's TreeExplainer works on the XGBRegressor, so it explains the *transformed*
matrix (one column per one-hot category).  This module:

1. runs the input through ``step1``,
2. computes SHAP values with ``shap.TreeExplainer`` on ``step2``,
3. folds the one-hot columns back into the 9 original laptop features, and
4. converts the log-space SHAP values into rupee (INR) impacts.

Log -> INR conversion
---------------------
The model is additive in log space:   log(price) = base + sum(shap_i)
so price = exp(base + sum(shap_i)).  To express each feature's push in rupees
while keeping the numbers additive (baseline + all impacts = predicted price)
and keeping every sign intact, each SHAP value is scaled by the logarithmic
mean of the two prices:

    L        = (exp(f) - exp(b)) / (f - b)          (f = log prediction, b = base value)
    impact_i = shap_i * L                           (INR)

Because L > 0 always, a feature that pushes the log-price up gets a positive
rupee impact and a feature that pushes it down gets a negative one.
"""

from __future__ import annotations

import logging
import math
from typing import Any

import numpy as np
import pandas as pd
import shap

logger = logging.getLogger("xai_explainer")

# Human-friendly metadata for the 9 model features.
FEATURE_LABELS = {
    "Company": "Brand",
    "TypeName": "Laptop Type",
    "Cpu_brand": "Processor",
    "Gpu": "Graphics",
    "Ram": "RAM",
    "SSD": "SSD Storage",
    "OpSys": "Operating System",
    "PPI": "Screen Sharpness (PPI)",
    "4K": "4K Display",
}

# Impacts smaller than this (in INR) are reported as "neutral".
NEUTRAL_THRESHOLD_INR = 0.5


def _format_value(feature: str, value: Any) -> str:
    """Readable version of the raw input value shown next to each bar."""
    if feature == "Ram":
        return f"{int(value)} GB"
    if feature == "SSD":
        return "No SSD" if int(value) == 0 else f"{int(value)} GB"
    if feature == "PPI":
        return f"{float(value):.1f} PPI"
    if feature == "4K":
        return "Yes" if int(value) == 1 else "No"
    return str(value)


class LaptopPriceExplainer:
    """SHAP explanations (in INR) for the saved laptop price pipeline."""

    def __init__(self, pipeline) -> None:
        self.preprocessor = pipeline.named_steps["step1"]
        self.model = pipeline.named_steps["step2"]
        self.pipeline = pipeline

        self._feature_names_in = list(
            getattr(self.preprocessor, "feature_names_in_", [])
        )
        # [(original_feature_name, start_col, stop_col), ...] in transformed space
        self.feature_groups = self._build_feature_groups()

        self.explainer = None
        try:
            self.explainer = shap.TreeExplainer(self.model)
            self.base_value = float(np.ravel(self.explainer.expected_value)[0])
        except Exception as exc:  # pragma: no cover - depends on shap/xgboost versions
            # Some shap/xgboost version pairs cannot parse the booster. XGBoost's
            # native TreeSHAP (pred_contribs) returns the same values, so fall back.
            logger.warning(
                "shap.TreeExplainer unavailable (%s); using XGBoost native TreeSHAP.", exc
            )
            self.base_value = None  # read from the native bias column per request

    # ------------------------------------------------------------------ setup
    def _resolve_columns(self, cols) -> list[str]:
        """Turn a ColumnTransformer column spec into a list of column names."""
        if isinstance(cols, str):
            return [cols]
        resolved = []
        for col in list(cols):
            if isinstance(col, (int, np.integer)):
                resolved.append(self._feature_names_in[int(col)])
            else:
                resolved.append(str(col))
        return resolved

    def _build_feature_groups(self) -> list[tuple[str, int, int]]:
        """Map every transformed column back to the original input feature."""
        groups: list[tuple[str, int, int]] = []
        ct = self.preprocessor

        for name, transformer, cols in ct.transformers_:
            if isinstance(transformer, str) and transformer == "drop":
                continue

            col_names = self._resolve_columns(cols)
            out = ct.output_indices_[name]
            start, stop = out.start, out.stop

            if hasattr(transformer, "categories_"):
                # OneHotEncoder: one block of columns per input column
                drop_idx = getattr(transformer, "drop_idx_", None)
                sizes = []
                for i, cats in enumerate(transformer.categories_):
                    dropped = 1 if (drop_idx is not None and drop_idx[i] is not None) else 0
                    sizes.append(len(cats) - dropped)
            else:
                # passthrough / scaler: one output column per input column
                sizes = [1] * len(col_names)

            if sum(sizes) != stop - start:
                raise RuntimeError(
                    f"Cannot map transformer '{name}' output ({stop - start} columns) "
                    f"back to its inputs (expected {sum(sizes)})."
                )

            offset = start
            for col_name, size in zip(col_names, sizes):
                groups.append((col_name, offset, offset + size))
                offset += size

        return groups

    # -------------------------------------------------------------- inference
    def _shap_values(self, X: np.ndarray) -> tuple[np.ndarray, float]:
        """Return (shap_values for the single row, base_value) in log-price space."""
        if self.explainer is not None:
            values = np.asarray(self.explainer.shap_values(X), dtype=float)
            return values.reshape(-1), self.base_value

        import xgboost as xgb  # local import: only needed for the fallback path

        booster = self.model.get_booster()
        contribs = booster.predict(xgb.DMatrix(X), pred_contribs=True)
        contribs = np.asarray(contribs, dtype=float).reshape(-1)
        return contribs[:-1], float(contribs[-1])

    def explain(self, input_df: pd.DataFrame) -> dict:
        """Explain one prediction. ``input_df`` must hold exactly one row."""
        X = self.preprocessor.transform(input_df)
        if hasattr(X, "toarray"):  # sparse output from OneHotEncoder
            X = X.toarray()
        X = np.asarray(X, dtype=float)

        shap_row, base_value = self._shap_values(X)

        log_pred = float(self.pipeline.predict(input_df)[0])
        explained_log = base_value + float(shap_row.sum())
        if abs(explained_log - log_pred) > 1e-3:
            logger.warning(
                "SHAP additivity gap: base+sum=%.5f vs prediction=%.5f",
                explained_log,
                log_pred,
            )

        # Logarithmic mean of the two prices -> positive log-to-INR scale factor
        delta = explained_log - base_value
        if abs(delta) < 1e-9:
            scale = math.exp(base_value)
        else:
            scale = (math.exp(explained_log) - math.exp(base_value)) / delta

        base_price = math.exp(base_value)
        price = math.exp(log_pred)
        row = input_df.iloc[0]

        contributions = []
        for feature, start, stop in self.feature_groups:
            log_impact = float(shap_row[start:stop].sum())
            impact_inr = log_impact * scale
            if abs(impact_inr) < NEUTRAL_THRESHOLD_INR:
                direction = "neutral"
            else:
                direction = "increase" if impact_inr > 0 else "decrease"
            contributions.append(
                {
                    "feature": feature,
                    "label": FEATURE_LABELS.get(feature, feature),
                    "value": _format_value(feature, row[feature]),
                    "impact_inr": round(impact_inr, 2) + 0.0,
                    "log_impact": round(log_impact, 5) + 0.0,
                    "direction": direction,
                }
            )

        total_abs = sum(abs(c["impact_inr"]) for c in contributions) or 1.0
        for c in contributions:
            c["share_pct"] = round(abs(c["impact_inr"]) / total_abs * 100, 1)

        contributions.sort(key=lambda c: abs(c["impact_inr"]), reverse=True)

        return {
            "estimated_price_inr": round(price, 2),
            "formatted_price_inr": f"₹{price:,.2f}",
            "base_price_inr": round(base_price, 2),
            "total_positive_inr": round(
                sum(c["impact_inr"] for c in contributions if c["impact_inr"] > 0), 2
            ),
            "total_negative_inr": round(
                sum(c["impact_inr"] for c in contributions if c["impact_inr"] < 0), 2
            ),
            "contributions": contributions,
        }
