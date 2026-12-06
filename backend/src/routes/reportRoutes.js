import { Router } from 'express';
import { SEVERITY_LEVELS, REPORT_STATUSES } from '../models/DrainReport.js';
import {
  listReports,
  getReportById,
  createReport,
  updateReportById,
  deleteReportById,
} from '../services/dataStore.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// GET /api/reports?severity=High&status=Pending (Admin only)
router.get('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { severity, status } = req.query;
    const reports = await listReports({ severity, status });
    res.json({ ok: true, count: reports.length, data: reports });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/:id (Admin only)
router.get('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const report = await getReportById(req.params.id);
    if (!report) {
      return res.status(404).json({ ok: false, error: 'Report not found' });
    }
    res.json({ ok: true, data: report });
  } catch (err) {
    next(err);
  }
});

// POST /api/reports
router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const { title, location, latitude, longitude, severity, description, reportedBy } = req.body;

    if (!title?.trim() || !location?.trim() || !description?.trim()) {
      return res.status(400).json({
        ok: false,
        error: 'Title, location, and description are required',
      });
    }

    const hasLat = latitude !== undefined && latitude !== null && String(latitude).trim() !== '';
    const hasLng = longitude !== undefined && longitude !== null && String(longitude).trim() !== '';
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (!hasLat || !hasLng || Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({
        ok: false,
        error: 'Valid latitude (-90..90) and longitude (-180..180) are required',
      });
    }

    const chosenSeverity = severity || 'Medium';
    if (!SEVERITY_LEVELS.includes(chosenSeverity)) {
      return res.status(400).json({
        ok: false,
        error: `Severity must be one of: ${SEVERITY_LEVELS.join(', ')}`,
      });
    }

    const created = await createReport({
      title: title.trim(),
      location: location.trim(),
      latitude: lat,
      longitude: lng,
      severity: chosenSeverity,
      description: description.trim(),
      reportedBy: req.user?.name || reportedBy?.trim() || 'Citizen',
    });

    res.status(201).json({ ok: true, data: created });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/reports/:id (Admin only)
router.patch('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const updates = {};

    if (req.body.status !== undefined) {
      if (!REPORT_STATUSES.includes(req.body.status)) {
        return res.status(400).json({
          ok: false,
          error: `Status must be one of: ${REPORT_STATUSES.join(', ')}`,
        });
      }
      updates.status = req.body.status;
    }

    if (req.body.severity !== undefined) {
      if (!SEVERITY_LEVELS.includes(req.body.severity)) {
        return res.status(400).json({
          ok: false,
          error: `Severity must be one of: ${SEVERITY_LEVELS.join(', ')}`,
        });
      }
      updates.severity = req.body.severity;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ ok: false, error: 'No valid fields provided to update' });
    }

    const updated = await updateReportById(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ ok: false, error: 'Report not found' });
    }

    res.json({ ok: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/reports/:id (Admin only)
router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const removed = await deleteReportById(req.params.id);
    if (!removed) {
      return res.status(404).json({ ok: false, error: 'Report not found' });
    }
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
