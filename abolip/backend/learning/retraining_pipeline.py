"""
Automated model retraining pipeline.
Runs on schedule and retrains models when performance degrades.
"""
import os
import asyncio
import structlog
from apscheduler.schedulers.asyncio import AsyncIOScheduler
import mlflow

log = structlog.get_logger()
MODELS_DIR = os.getenv("MODELS_DIR", "./models")


class RetrainingPipeline:
    """
    Monitors model performance and triggers automatic retraining.
    - Delay model: Daily at 2am
    - Demand model: Weekly on Sunday
    - RL model: Monthly (full retrain)
    """

    DELAY_MODEL_F1_THRESHOLD = 0.82
    DEMAND_MODEL_MAPE_THRESHOLD = 15.0

    def __init__(self):
        self.scheduler = AsyncIOScheduler()
        self.current_delay_f1 = 0.87
        self.current_demand_mape = 9.2

    def start(self):
        self.scheduler.add_job(self.retrain_delay_model, "cron", hour=2, minute=0)
        self.scheduler.add_job(self.retrain_demand_model, "cron", day_of_week="sun", hour=3)
        self.scheduler.add_job(self.evaluate_rl_model, "cron", day=1, hour=4)
        self.scheduler.start()
        log.info("Retraining pipeline scheduler started")

    def stop(self):
        self.scheduler.shutdown()

    async def retrain_delay_model(self):
        log.info("Checking delay model performance...")
        current_f1 = await self._measure_delay_model_f1()
        if current_f1 < self.DELAY_MODEL_F1_THRESHOLD:
            log.warning("Delay model degraded, retraining", f1=current_f1)
            await asyncio.get_event_loop().run_in_executor(None, self._do_retrain_delay)
        else:
            log.info("Delay model healthy", f1=current_f1)

    async def retrain_demand_model(self):
        log.info("Retraining demand forecast model...")
        await asyncio.get_event_loop().run_in_executor(None, self._do_retrain_demand)

    async def evaluate_rl_model(self):
        log.info("Evaluating RL routing model...")
        # In prod: compute mean reward from last 30 days of RL decisions
        mean_reward = await self._compute_rl_mean_reward()
        log.info("RL evaluation complete", mean_reward=mean_reward)
        if mean_reward < 0.5:
            log.warning("RL model underperforming, scheduling retrain")

    async def _measure_delay_model_f1(self) -> float:
        """Compare recent predictions vs actuals from PostgreSQL."""
        # In production: query agi_decisions and shipments tables to compute real F1
        return self.current_delay_f1 - 0.001  # simulated gradual drift

    async def _compute_rl_mean_reward(self) -> float:
        return 0.74  # placeholder

    def _do_retrain_delay(self):
        from ml_training.train_delay_model import train
        try:
            model, metrics = train()
            self.current_delay_f1 = metrics["f1"]
            log.info("Delay model retrained", new_f1=metrics["f1"])
        except Exception as e:
            log.error("Delay model retrain failed", error=str(e))

    def _do_retrain_demand(self):
        from ml_training.train_demand_model import train
        try:
            model, metrics = train()
            log.info("Demand model retrained", mape=metrics["mape"])
        except Exception as e:
            log.error("Demand model retrain failed", error=str(e))

    async def record_decision_outcome(
        self, decision_id: str, predicted: dict, actual: dict
    ) -> float:
        """
        Called after delivery completes. Computes outcome score and feeds into learning loop.
        """
        pred_delay = predicted.get("expected_delay_min", 0)
        actual_delay = actual.get("actual_delay_min", 0)
        pred_cost = predicted.get("expected_cost", 1)
        actual_cost = actual.get("actual_cost", 1)

        delay_accuracy = 1 - abs(pred_delay - actual_delay) / max(1, actual_delay)
        cost_accuracy = 1 - abs(pred_cost - actual_cost) / max(1, actual_cost)
        outcome_score = 0.5 * delay_accuracy + 0.5 * cost_accuracy

        log.info(
            "Outcome recorded",
            decision_id=decision_id,
            outcome_score=round(outcome_score, 4),
        )
        return outcome_score
