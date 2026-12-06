import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from pydantic import ValidationError
from app.main import PredictionRequest, health_check, predict


class TestDrainEyeAI(unittest.TestCase):
    def test_health_ready(self):
        res = health_check()
        self.assertTrue(res["ok"])
        self.assertTrue(res["model_ready"])

    def test_low_and_critical_predictions(self):
        low = predict(
            PredictionRequest(
                rainfall_mm=2,
                humidity=45,
                blocked_drains=0,
                elevation_m=30,
                drainage_capacity=90,
            )
        )
        critical = predict(
            PredictionRequest(
                rainfall_mm=65,
                humidity=94,
                blocked_drains=7,
                elevation_m=3,
                drainage_capacity=25,
            )
        )
        self.assertLess(low["risk_score"], 30)
        self.assertEqual(low["risk_level"], "Low")
        self.assertGreaterEqual(critical["risk_score"], 80)
        self.assertEqual(critical["risk_level"], "Critical")

    def test_rejects_negative_rainfall(self):
        with self.assertRaises(ValidationError):
            PredictionRequest(rainfall_mm=-5)


if __name__ == "__main__":
    unittest.main()
