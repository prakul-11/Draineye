from pathlib import Path
import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor

MODEL_PATH = Path(__file__).resolve().parent / "waterlogging_model.joblib"
FEATURE_NAMES = [
    "rainfall_mm",
    "humidity",
    "blocked_drains",
    "elevation_m",
    "drainage_capacity",
]


def _generate_training_data(n_samples: int = 1200, seed: int = 42):
    rng = np.random.default_rng(seed)

    rainfall = rng.uniform(0, 100, n_samples)
    humidity = rng.uniform(35, 100, n_samples)
    blocked_drains = rng.integers(0, 12, n_samples)
    elevation = rng.uniform(1, 50, n_samples)
    capacity = rng.uniform(15, 100, n_samples)

    # Physically grounded synthetic urban drainage risk formula (0-100)
    raw_score = (
        0.58 * rainfall
        + 4.6 * blocked_drains
        + 0.22 * (humidity - 40)
        + 0.45 * np.maximum(0, 22 - elevation)
        + 0.35 * (100 - capacity)
        - 12.0
        + rng.normal(0, 3.5, n_samples)
    )
    risk = np.clip(raw_score, 2, 99)

    X = np.column_stack([rainfall, humidity, blocked_drains, elevation, capacity])
    return X, risk


def train_and_save_model() -> RandomForestRegressor:
    X, y = _generate_training_data()
    model = RandomForestRegressor(n_estimators=80, max_depth=10, random_state=42)
    model.fit(X, y)
    joblib.dump(model, MODEL_PATH)
    return model


def load_or_train_model() -> RandomForestRegressor:
    if MODEL_PATH.exists():
        return joblib.load(MODEL_PATH)
    return train_and_save_model()


def classify_risk(score: int) -> str:
    if score >= 80:
        return "Critical"
    if score >= 60:
        return "High"
    if score >= 30:
        return "Medium"
    return "Low"


def explain_factors(
    rainfall_mm: float,
    humidity: float,
    blocked_drains: int,
    elevation_m: float,
    drainage_capacity: float,
) -> list[str]:
    reasons = []
    if rainfall_mm >= 35:
        reasons.append(f"Heavy rainfall ({rainfall_mm:.0f} mm/h)")
    elif rainfall_mm >= 15:
        reasons.append(f"Moderate rainfall ({rainfall_mm:.0f} mm/h)")

    if blocked_drains >= 4:
        reasons.append(f"{blocked_drains} nearby blocked drains")
    elif blocked_drains >= 1:
        reasons.append(f"{blocked_drains} drain blockage reported nearby")

    if elevation_m <= 10:
        reasons.append(f"Low terrain elevation ({elevation_m:.0f} m)")

    if drainage_capacity <= 50:
        reasons.append(f"Reduced drain capacity ({drainage_capacity:.0f}%)")

    if humidity >= 85:
        reasons.append(f"High humidity saturation ({humidity:.0f}%)")

    if not reasons:
        reasons.append("Drainage capacity and rainfall within normal range")

    return reasons[:3]


def predict_waterlogging(
    model: RandomForestRegressor,
    rainfall_mm: float,
    humidity: float,
    blocked_drains: int,
    elevation_m: float,
    drainage_capacity: float,
) -> dict:
    features = np.array(
        [[rainfall_mm, humidity, blocked_drains, elevation_m, drainage_capacity]],
        dtype=float,
    )

    tree_preds = np.array([tree.predict(features)[0] for tree in model.estimators_])
    mean_pred = float(np.clip(np.mean(tree_preds), 0, 100))
    std_pred = float(np.std(tree_preds))

    risk_score = int(round(mean_pred))
    confidence = round(max(0.55, min(0.99, 1.0 - (std_pred / 40.0))), 2)

    return {
        "risk_score": risk_score,
        "risk_level": classify_risk(risk_score),
        "confidence": confidence,
        "factors": explain_factors(
            rainfall_mm, humidity, blocked_drains, elevation_m, drainage_capacity
        ),
        "model": "RandomForestRegressor",
    }
