import { Router } from 'express';
import { getZoneById, listReports, listZones, updateZoneById } from '../services/dataStore.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';
import { getWeatherData } from '../services/weatherService.js';
import { predictWaterloggingRisk } from '../services/aiService.js';

const router = Router();

// GET /api/zones
router.get('/zones', async (req, res, next) => {
  try {
    const zones = await listZones();
    res.json({ ok: true, count: zones.length, data: zones });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/zones/:id (Admin only)
router.patch('/zones/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.riskScore !== undefined) {
      const score = Number(req.body.riskScore);
      if (Number.isNaN(score) || score < 0 || score > 100) {
        return res.status(400).json({ ok: false, error: 'riskScore must be between 0 and 100' });
      }
      updates.riskScore = Math.round(score);
      updates.level =
        updates.riskScore >= 80
          ? 'Critical'
          : updates.riskScore >= 60
            ? 'High'
            : updates.riskScore >= 30
              ? 'Medium'
              : 'Low';
    }
    if (req.body.drainsFlagged !== undefined) {
      updates.drainsFlagged = Math.max(0, Math.round(Number(req.body.drainsFlagged) || 0));
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid zone fields provided' });
    }

    const updated = await updateZoneById(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ ok: false, error: 'Risk zone not found' });
    }
    res.json({ ok: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// POST /api/zones/:id/recalculate (Admin only: weather + AI score refresh)
router.post('/zones/:id/recalculate', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const zone = await getZoneById(req.params.id);
    if (!zone) {
      return res.status(404).json({ ok: false, error: 'Risk zone not found' });
    }

    const [weather, reports] = await Promise.all([
      getWeatherData({ lat: zone.latitude, lon: zone.longitude }),
      listReports(),
    ]);

    const activeNearby = reports.filter((r) => r.status !== 'Resolved').length;
    const prediction = await predictWaterloggingRisk({
      rainfallMm: weather.rainfallMm1h,
      humidity: weather.humidity,
      blockedDrains: Math.max(zone.drainsFlagged, Math.min(10, activeNearby)),
      elevationM: zone.riskScore > 70 ? 5 : 14,
      drainageCapacity: Math.max(25, 90 - zone.drainsFlagged * 12),
    });

    const updated = await updateZoneById(req.params.id, {
      riskScore: prediction.risk_score,
      level: prediction.risk_level,
    });

    res.json({ ok: true, data: updated, prediction });
  } catch (err) {
    next(err);
  }
});

// GET /api/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [reports, zones] = await Promise.all([listReports(), listZones()]);
    const activeReports = reports.filter((r) => r.status !== 'Resolved').length;
    const criticalReports = reports.filter((r) => r.severity === 'Critical').length;
    const highRiskZones = zones.filter((z) => z.level === 'High' || z.level === 'Critical').length;
    const avgRiskScore = zones.length
      ? Math.round(zones.reduce((sum, z) => sum + z.riskScore, 0) / zones.length)
      : 0;

    const byStatus = {
      Pending: reports.filter((r) => r.status === 'Pending').length,
      'In Progress': reports.filter((r) => r.status === 'In Progress').length,
      Resolved: reports.filter((r) => r.status === 'Resolved').length,
    };

    const bySeverity = {
      Critical: reports.filter((r) => r.severity === 'Critical').length,
      High: reports.filter((r) => r.severity === 'High').length,
      Medium: reports.filter((r) => r.severity === 'Medium').length,
      Low: reports.filter((r) => r.severity === 'Low').length,
    };

    res.json({
      ok: true,
      data: {
        totalReports: reports.length,
        activeReports,
        criticalReports,
        highRiskZones,
        avgRiskScore,
        byStatus,
        bySeverity,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
