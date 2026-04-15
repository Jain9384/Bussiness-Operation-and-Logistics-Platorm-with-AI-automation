"""
Train XGBoost + RandomForest ensemble delay prediction model.
Run: python ml_training/train_delay_model.py
"""
import os
import numpy as np
import pandas as pd
import joblib
import mlflow
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    accuracy_score, f1_score, roc_auc_score,
    precision_score, recall_score, classification_report
)
from xgboost import XGBClassifier

MODELS_DIR = os.getenv("MODELS_DIR", "./models")
os.makedirs(MODELS_DIR, exist_ok=True)


def generate_synthetic_data(n: int = 10000) -> pd.DataFrame:
    """
    Generate synthetic training data.
    In production: load from PostgreSQL shipment history.
    """
    rng = np.random.default_rng(42)
    data = {
        "weather_severity": rng.uniform(0, 1, n),
        "traffic_index": rng.uniform(0, 1, n),
        "distance_km": rng.uniform(50, 1200, n),
        "time_of_day_hour": rng.integers(0, 24, n),
        "day_of_week": rng.integers(0, 7, n),
        "cargo_type_enc": rng.integers(0, 5, n),
        "route_delay_rate": rng.uniform(0, 0.5, n),
        "supplier_reliability": rng.uniform(0.5, 1.0, n),
        "season_enc": rng.integers(0, 4, n),
    }
    df = pd.DataFrame(data)
    # Target: delay = 1 if compound risk > threshold
    df["delay"] = (
        (df["weather_severity"] * 0.4 + df["traffic_index"] * 0.3 + df["route_delay_rate"] * 0.3)
        > 0.45
    ).astype(int)
    # Add noise
    flip_mask = rng.random(n) < 0.05
    df.loc[flip_mask, "delay"] = 1 - df.loc[flip_mask, "delay"]
    return df


FEATURE_COLS = [
    "weather_severity", "traffic_index", "distance_km",
    "time_of_day_hour", "day_of_week", "cargo_type_enc",
    "route_delay_rate", "supplier_reliability", "season_enc",
]


def build_model():
    xgb = XGBClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        use_label_encoder=False,
        eval_metric="logloss",
        random_state=42,
    )
    rf = RandomForestClassifier(
        n_estimators=200, max_depth=10, random_state=42, n_jobs=-1
    )
    ensemble = VotingClassifier(
        estimators=[("xgb", xgb), ("rf", rf)], voting="soft", weights=[2, 1]
    )
    pipeline = Pipeline([("scaler", StandardScaler()), ("model", ensemble)])
    return pipeline


def train():
    print("Generating training data...")
    df = generate_synthetic_data(n=15000)
    X = df[FEATURE_COLS]
    y = df["delay"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    mlflow.set_experiment("delay_prediction")
    with mlflow.start_run(run_name="xgb_rf_ensemble_v1"):
        print("Training model...")
        model = build_model()
        model.fit(X_train, y_train)

        y_pred = model.predict(X_test)
        y_proba = model.predict_proba(X_test)[:, 1]

        metrics = {
            "accuracy": accuracy_score(y_test, y_pred),
            "f1": f1_score(y_test, y_pred),
            "precision": precision_score(y_test, y_pred),
            "recall": recall_score(y_test, y_pred),
            "roc_auc": roc_auc_score(y_test, y_proba),
        }

        mlflow.log_metrics(metrics)
        mlflow.log_param("model_type", "xgb_rf_voting_ensemble")
        mlflow.log_param("n_features", len(FEATURE_COLS))
        mlflow.log_param("train_size", len(X_train))

        print("\n=== Model Performance ===")
        for k, v in metrics.items():
            print(f"  {k}: {v:.4f}")
        print(classification_report(y_test, y_pred))

        # Save
        model_path = f"{MODELS_DIR}/delay_model.pkl"
        joblib.dump(model, model_path)
        print(f"\nModel saved: {model_path}")
        mlflow.sklearn.log_model(model, "delay_model")

    return model, metrics


if __name__ == "__main__":
    train()
