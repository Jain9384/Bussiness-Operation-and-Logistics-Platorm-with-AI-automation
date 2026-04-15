"""
Train PPO-based RL routing optimizer.
Run: python ml_training/train_rl_model.py
"""
import os
import numpy as np
import gymnasium as gym
from gymnasium import spaces
from stable_baselines3 import PPO
from stable_baselines3.common.callbacks import EvalCallback, CheckpointCallback
from stable_baselines3.common.monitor import Monitor

MODELS_DIR = os.getenv("MODELS_DIR", "./models")
os.makedirs(MODELS_DIR, exist_ok=True)


class LogisticsRoutingEnv(gym.Env):
    """
    RL Environment for route selection.

    State (8-dim):
        [weather_severity, traffic_index, distance_norm, cargo_value_norm,
         time_pressure, historical_delay_rate, fuel_price_norm, num_routes_norm]

    Action:
        Discrete(5) — pick one of up to 5 candidate routes

    Reward:
        R = 0.35 * cost_saving + 0.45 * sla_compliance - 0.20 * risk_penalty
    """

    metadata = {"render_modes": ["human"]}

    def __init__(self, num_routes: int = 5):
        super().__init__()
        self.num_routes = num_routes
        self.observation_space = spaces.Box(
            low=np.zeros(8, dtype=np.float32),
            high=np.ones(8, dtype=np.float32),
        )
        self.action_space = spaces.Discrete(num_routes)
        self.rng = np.random.default_rng()
        self._episode_data = None
        self.step_count = 0

    def reset(self, seed=None, options=None):
        super().reset(seed=seed)
        # Generate random episode scenario
        self._episode_data = self._generate_scenario()
        self.step_count = 0
        return self._get_obs(), {}

    def _generate_scenario(self) -> dict:
        weather = self.rng.uniform(0.0, 1.0)
        traffic = self.rng.uniform(0.0, 1.0)
        base_cost = self.rng.uniform(2000, 8000)
        sla_minutes = self.rng.uniform(300, 720)
        routes = []
        for i in range(self.num_routes):
            risk = self.rng.uniform(0.1, 0.9)
            cost_delta = self.rng.uniform(-0.1, 0.3)  # -10% to +30% vs base
            delay_factor = 1 + (weather * 0.4 + traffic * 0.3 + risk * 0.3) * self.rng.uniform(0.8, 1.2)
            routes.append({
                "risk": risk,
                "actual_cost": base_cost * (1 + cost_delta),
                "actual_delay_min": sla_minutes * delay_factor,
                "sla_minutes": sla_minutes,
            })
        return {
            "weather": weather,
            "traffic": traffic,
            "base_cost": base_cost,
            "sla_minutes": sla_minutes,
            "cargo_value": self.rng.uniform(0.1, 1.0),
            "time_pressure": self.rng.uniform(0.0, 1.0),
            "fuel_price_norm": self.rng.uniform(0.4, 0.8),
            "hist_delay_rate": self.rng.uniform(0.05, 0.5),
            "routes": routes,
        }

    def _get_obs(self) -> np.ndarray:
        d = self._episode_data
        return np.array([
            d["weather"],
            d["traffic"],
            self.rng.uniform(0.2, 0.8),  # distance (normalized)
            d["cargo_value"],
            d["time_pressure"],
            d["hist_delay_rate"],
            d["fuel_price_norm"],
            self.num_routes / 5.0,
        ], dtype=np.float32)

    def step(self, action: int):
        d = self._episode_data
        route = d["routes"][action]

        # Compute reward components
        cost_saving = (d["base_cost"] - route["actual_cost"]) / d["base_cost"]
        sla_met = 1.0 if route["actual_delay_min"] <= route["sla_minutes"] else -1.0
        risk_penalty = route["risk"]

        reward = (
            0.35 * np.clip(cost_saving, -1, 1)
            + 0.45 * sla_met
            - 0.20 * risk_penalty
        )

        self.step_count += 1
        terminated = True  # one-step decision per episode
        return self._get_obs(), float(reward), terminated, False, {
            "cost_saving": cost_saving,
            "sla_met": sla_met > 0,
            "risk": risk_penalty,
        }

    def render(self):
        pass


def train():
    print("Setting up RL environment...")
    env = Monitor(LogisticsRoutingEnv(num_routes=5))
    eval_env = Monitor(LogisticsRoutingEnv(num_routes=5))

    callbacks = [
        EvalCallback(eval_env, best_model_save_path=MODELS_DIR, eval_freq=10000, verbose=1),
        CheckpointCallback(save_freq=50000, save_path=MODELS_DIR, name_prefix="rl_router"),
    ]

    print("Training PPO agent...")
    model = PPO(
        "MlpPolicy",
        env,
        verbose=1,
        n_steps=2048,
        batch_size=64,
        n_epochs=10,
        gamma=0.99,
        gae_lambda=0.95,
        clip_range=0.2,
        learning_rate=3e-4,
        ent_coef=0.01,
        tensorboard_log=f"{MODELS_DIR}/tensorboard",
    )
    model.learn(total_timesteps=500_000, callback=callbacks)

    save_path = f"{MODELS_DIR}/rl_router_v2"
    model.save(save_path)
    print(f"\nRL model saved: {save_path}.zip")
    return model


if __name__ == "__main__":
    train()
