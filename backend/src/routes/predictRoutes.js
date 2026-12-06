import { Router } from 'express';
import { predictWaterloggingRisk } from '../services/aiService.js';

const router = Router();

// POST /api/predict
router.post('/', async (req, res, next) => {
  try {
    const rainfallMm = Number(req.body.rainfall_mm ?? 18);
    const humidity = Number(req.body.humidity ?? 80);
    const blockedDrains = Number(req.body.blocked_drains ?? 2);
    const elevationM = Number(req.body.elevation_m ?? 10);
    const drainageCapacity = Number(req.body.drainage_capacity ?? 65);

    if (
      [rainfallMm, humidity, blockedDrains, elevationM, drainageCapacity].some((v) => Number.isNaN(v))
    ) {
      return res.status(400).json({ ok: false, error: 'All prediction inputs must be valid numbers' });
    }

    const result = await predictWaterloggingRisk({
      rainfallMm: Math.max(0, rainfallMm),
      humidity: Math.min(100, Math.max(0, humidity)),
      blockedDrains: Math.max(0, Math.round(blockedDrains)),
      elevationM: Math.max(0, elevationM),
      drainageCapacity: Math.min(100, Math.max(0, drainageCapacity)),
    });

    res.json({ ok: true, data: result });
  } catch (err) {
    next(err);
  }
});

export default router;
