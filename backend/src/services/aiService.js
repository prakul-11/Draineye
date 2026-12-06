import axios from 'axios';

function heuristicFallback({ rainfallMm, humidity, blockedDrains, elevationM, drainageCapacity }) {
  const raw =
    0.58 * rainfallMm +
    4.6 * blockedDrains +
    0.22 * (humidity - 40) +
    0.45 * Math.max(0, 22 - elevationM) +
    0.35 * (100 - drainageCapacity) -
    12;

  const riskScore = Math.max(2, Math.min(99, Math.round(raw)));
  const riskLevel =
    riskScore >= 80 ? 'Critical' : riskScore >= 60 ? 'High' : riskScore >= 30 ? 'Medium' : 'Low';

  const factors = [];
  if (rainfallMm >= 35) factors.push(`Heavy rainfall (${rainfallMm} mm/h)`);
  else if (rainfallMm >= 15) factors.push(`Moderate rainfall (${rainfallMm} mm/h)`);
  if (blockedDrains >= 1) factors.push(`${blockedDrains} nearby blocked drains`);
  if (elevationM <= 10) factors.push(`Low terrain elevation (${elevationM} m)`);
  if (drainageCapacity <= 50) factors.push(`Reduced drain capacity (${drainageCapacity}%)`);
  if (!factors.length) factors.push('Drainage capacity and rainfall within normal range');

  return {
    risk_score: riskScore,
    risk_level: riskLevel,
    confidence: 0.78,
    factors: factors.slice(0, 3),
    model: 'HeuristicFallback',
    source: 'backend-fallback',
  };
}

export async function predictWaterloggingRisk(params) {
  const aiUrl = (process.env.AI_SERVICE_URL || 'http://localhost:8000').replace(/\/$/, '');

  const payload = {
    rainfall_mm: params.rainfallMm,
    humidity: params.humidity,
    blocked_drains: params.blockedDrains,
    elevation_m: params.elevationM,
    drainage_capacity: params.drainageCapacity,
  };

  try {
    const { data } = await axios.post(`${aiUrl}/predict`, payload, { timeout: 4000 });
    return {
      ...data,
      source: 'fastapi-ml',
    };
  } catch (err) {
    console.warn(`[AI] FastAPI service unreachable (${err.message}) — using backend fallback.`);
    return heuristicFallback(params);
  }
}
