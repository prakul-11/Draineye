// Starter preview data for Phase 2 UI.
// Replaced by live MongoDB, OpenWeather, and FastAPI data in Phases 3, 6, and 7.

export const SUMMARY_STATS = [
  {
    id: 'reports',
    label: 'Active Drain Reports',
    value: '24',
    hint: '+4 today',
    tone: 'cyan',
  },
  {
    id: 'high-risk',
    label: 'High-Risk Zones',
    value: '5',
    hint: '2 critical wards',
    tone: 'red',
  },
  {
    id: 'rainfall',
    label: 'Current Rainfall',
    value: '18 mm/h',
    hint: 'Moderate showers',
    tone: 'electric',
  },
  {
    id: 'ai-risk',
    label: 'Avg Flood Risk',
    value: '62%',
    hint: 'Next 6h forecast',
    tone: 'amber',
  },
];

export const RAINFALL_RISK_SERIES = [
  { time: '06:00', rainfall: 4, risk: 22 },
  { time: '09:00', rainfall: 9, risk: 34 },
  { time: '12:00', rainfall: 14, risk: 48 },
  { time: '15:00', rainfall: 22, risk: 68 },
  { time: '18:00', rainfall: 28, risk: 79 },
  { time: '21:00', rainfall: 18, risk: 62 },
  { time: '00:00', rainfall: 11, risk: 41 },
];

export const SAMPLE_REPORTS = [
  {
    id: 'DR-104',
    title: 'Blocked Stormwater Grate',
    location: 'MG Road Underpass, Sector 4',
    lat: 19.076,
    lng: 72.8777,
    severity: 'Critical',
    status: 'Pending',
    reportedAt: '18 mins ago',
    description: 'Plastic debris blocking main grate; water pooling near curb.',
  },
  {
    id: 'DR-103',
    title: 'Overflowing Manhole',
    location: 'Station Market Cross',
    lat: 19.082,
    lng: 72.885,
    severity: 'High',
    status: 'In Progress',
    reportedAt: '1 hr ago',
    description: 'Slow drainage during steady rain, lane 1 partially flooded.',
  },
  {
    id: 'DR-102',
    title: 'Silt Buildup in Side Drain',
    location: 'Lakeview Colony Lane 2',
    lat: 19.069,
    lng: 72.869,
    severity: 'Medium',
    status: 'Pending',
    reportedAt: '3 hrs ago',
    description: 'Mud and leaves obstructing side channel flow.',
  },
  {
    id: 'DR-101',
    title: 'Clogged Culvert Inlet',
    location: 'Civic Hospital Approach',
    lat: 19.073,
    lng: 72.891,
    severity: 'Low',
    status: 'Resolved',
    reportedAt: 'Yesterday',
    description: 'Cleared by ward maintenance crew.',
  },
];

export const RISK_ZONES = [
  { id: 'Z-1', name: 'MG Road Underpass', riskScore: 86, level: 'Critical', drainsFlagged: 4 },
  { id: 'Z-2', name: 'Station Market Cross', riskScore: 72, level: 'High', drainsFlagged: 3 },
  { id: 'Z-3', name: 'Lakeview Colony', riskScore: 49, level: 'Medium', drainsFlagged: 2 },
  { id: 'Z-4', name: 'Civic Hospital Road', riskScore: 24, level: 'Low', drainsFlagged: 1 },
];
