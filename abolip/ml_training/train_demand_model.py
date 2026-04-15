"""
Train Prophet demand forecasting model.
Run: python ml_training/train_demand_model.py
"""
import os
import pandas as pd
import numpy as np
import joblib
from datetime import datetime, timedelta
from prophet import Prophet
from sklearn.metrics import mean_absolute_error, mean_squared_error
import mlflow

MODELS_DIR = os.getenv("MODELS_DIR", "./models")
os.makedirs(MODELS_DIR, exist_ok=True)


def generate_synthetic_sales(n_days: int = 730) -> pd.DataFrame:
    """
    Generate 2 years of synthetic daily sales data with trend + seasonality.
    In production: load from ERP/order management system.
    """
    rng = np.random.default_rng(42)
    dates = [datetime(2023, 1, 1) + timedelta(days=i) for i in range(n_days)]
    trend = np.linspace(100, 160, n_days)
    weekly = 20 * np.sin(2 * np.pi * np.arange(n_days) / 7)
    annual = 30 * np.sin(2 * np.pi * np.arange(n_days) / 365)
    festival_bump = np.zeros(n_days)
    # Diwali / festive season bump (Oct-Nov)
    for i, d in enumerate(dates):
        if d.month in [10, 11]:
            festival_bump[i] = 40
    noise = rng.normal(0, 10, n_days)
    sales = trend + weekly + annual + festival_bump + noise
    sales = np.clip(sales, 10, None)  # no negative sales
    return pd.DataFrame({"ds": dates, "y": sales})


def train():
    print("Generating sales data...")
    df = generate_synthetic_sales(730)

    # Train/test split (last 60 days as test)
    train_df = df.iloc[:-60]
    test_df = df.iloc[-60:]

    mlflow.set_experiment("demand_forecast")
    with mlflow.start_run(run_name="prophet_v1"):
        print("Training Prophet model...")
        model = Prophet(
            yearly_seasonality=True,
            weekly_seasonality=True,
            daily_seasonality=False,
            changepoint_prior_scale=0.05,
            seasonality_prior_scale=10.0,
        )
        # Add custom Indian festival seasonality
        model.add_seasonality(name="festival", period=365.25 / 2, fourier_order=5)
        model.fit(train_df)

        # Evaluate
        future = model.make_future_dataframe(periods=60)
        forecast = model.predict(future)
        test_pred = forecast.iloc[-60:]["yhat"].values
        test_actual = test_df["y"].values

        mae = mean_absolute_error(test_actual, test_pred)
        rmse = np.sqrt(mean_squared_error(test_actual, test_pred))
        mape = np.mean(np.abs((test_actual - test_pred) / test_actual)) * 100

        metrics = {"mae": mae, "rmse": rmse, "mape": mape}
        mlflow.log_metrics(metrics)
        mlflow.log_param("model_type", "prophet")

        print("\n=== Demand Model Performance ===")
        for k, v in metrics.items():
            print(f"  {k}: {v:.4f}")

        model_path = f"{MODELS_DIR}/demand_model.pkl"
        joblib.dump(model, model_path)
        print(f"\nModel saved: {model_path}")

    return model, metrics


if __name__ == "__main__":
    train()
