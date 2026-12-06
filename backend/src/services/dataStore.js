import mongoose from 'mongoose';
import DrainReport from '../models/DrainReport.js';
import RiskZone from '../models/RiskZone.js';
import { isMongoConnected } from '../config/db.js';
import { INITIAL_REPORTS, INITIAL_ZONES } from '../data/seedData.js';

// In-memory fallback so Phase 3 APIs work even before MONGODB_URI is set.
let memorySeq = 100;
const memoryReports = INITIAL_REPORTS.map((item) => ({
  _id: `mem-${++memorySeq}`,
  ...item,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}));

const memoryZones = INITIAL_ZONES.map((item, idx) => ({
  _id: `zone-${idx + 1}`,
  ...item,
}));

export async function listReports({ severity, status } = {}) {
  const filter = {};
  if (severity && severity !== 'All') filter.severity = severity;
  if (status && status !== 'All') filter.status = status;

  if (isMongoConnected()) {
    return DrainReport.find(filter).sort({ createdAt: -1 }).lean();
  }

  return memoryReports
    .filter((r) => (!filter.severity || r.severity === filter.severity) && (!filter.status || r.status === filter.status))
    .slice()
    .reverse();
}

export async function getReportById(id) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return DrainReport.findById(id).lean();
  }
  return memoryReports.find((r) => r._id === id) || null;
}

export async function createReport(payload) {
  if (isMongoConnected()) {
    const doc = await DrainReport.create(payload);
    return doc.toObject();
  }

  const now = new Date().toISOString();
  const record = {
    _id: `mem-${++memorySeq}`,
    status: 'Pending',
    reportedBy: 'Citizen',
    ...payload,
    createdAt: now,
    updatedAt: now,
  };
  memoryReports.push(record);
  return record;
}

export async function updateReportById(id, updates) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return DrainReport.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
  }

  const index = memoryReports.findIndex((r) => r._id === id);
  if (index === -1) return null;

  memoryReports[index] = {
    ...memoryReports[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  return memoryReports[index];
}

export async function deleteReportById(id) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return DrainReport.findByIdAndDelete(id).lean();
  }

  const index = memoryReports.findIndex((r) => r._id === id);
  if (index === -1) return null;
  const [removed] = memoryReports.splice(index, 1);
  return removed;
}

export async function listZones() {
  if (isMongoConnected()) {
    return RiskZone.find().sort({ riskScore: -1 }).lean();
  }
  return memoryZones.slice().sort((a, b) => b.riskScore - a.riskScore);
}

export async function getZoneById(id) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return RiskZone.findById(id).lean();
  }
  return memoryZones.find((z) => z._id === id) || null;
}

export async function updateZoneById(id, updates) {
  if (isMongoConnected()) {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return RiskZone.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).lean();
  }

  const idx = memoryZones.findIndex((z) => z._id === id);
  if (idx === -1) return null;
  memoryZones[idx] = { ...memoryZones[idx], ...updates };
  return memoryZones[idx];
}
