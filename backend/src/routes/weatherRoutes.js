import { Router } from 'express';
import { getWeatherData } from '../services/weatherService.js';

const router = Router();

// GET /api/weather?city=Mumbai&lat=...&lon=...
router.get('/', async (req, res, next) => {
  try {
    const { city, lat, lon } = req.query;
    const data = await getWeatherData({ city, lat, lon });
    res.json({ ok: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
