import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CloudRain,
  Activity,
  FileWarning,
  MapPin,
  ArrowRight,
  PlusCircle,
  Thermometer,
  Droplets,
  Wind,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import RiskChart from '../components/RiskChart';
import RiskBadge from '../components/RiskBadge';
import FloodRiskPredictor from '../components/FloodRiskPredictor';
import { useAuth } from '../context/AuthContext';
import { fetchReports, fetchStats, fetchWeather, fetchZones } from '../api/client';
import { RAINFALL_RISK_SERIES, RISK_ZONES } from '../data/mockData';

const CITIES = ['Mumbai', 'Bengaluru', 'Delhi', 'Pune', 'Chennai'];

export default function DashboardPage() {
  const { isAdmin } = useAuth();
  const [city, setCity] = useState('Mumbai');
  const [reports, setReports] = useState([]);
  const [zones, setZones] = useState(RISK_ZONES);
  const [stats, setStats] = useState({
    activeReports: 3,
    highRiskZones: 2,
    avgRiskScore: 58,
  });
  const [weather, setWeather] = useState({
    city: 'Mumbai',
    temperatureC: 28,
    humidity: 84,
    windSpeedKmh: 18,
    condition: 'Moderate Rain',
    rainfallMm1h: 18,
    source: 'fallback',
    forecast: RAINFALL_RISK_SERIES,
  });
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    let active = true;
    const requests = [fetchStats(), fetchZones()];
    if (isAdmin) requests.push(fetchReports());

    Promise.all(requests)
      .then(([statsData, zonesData, reportsData]) => {
        if (!active) return;
        setStats(statsData);
        setZones(zonesData);
        setReports(reportsData || []);
        setApiConnected(true);
      })
      .catch(() => {
        // Keep starter preview data when backend is offline
      });
    return () => {
      active = false;
    };
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    fetchWeather({ city })
      .then((weatherData) => {
        if (active) setWeather(weatherData);
      })
      .catch(() => {
        // Keep current weather state when backend is offline
      });
    return () => {
      active = false;
    };
  }, [city]);

  const statCards = [
    {
      id: 'reports',
      label: 'Active Drain Reports',
      value: String(stats.activeReports ?? reports.length),
      hint: apiConnected ? 'Live from API' : 'Preview mode',
      tone: 'cyan',
      icon: FileWarning,
    },
    {
      id: 'high-risk',
      label: 'High-Risk Zones',
      value: String(stats.highRiskZones ?? 2),
      hint: 'High & critical wards',
      tone: 'red',
      icon: AlertTriangle,
    },
    {
      id: 'rainfall',
      label: 'Current Rainfall',
      value: `${weather.rainfallMm1h} mm/h`,
      hint: `${weather.city} • ${weather.condition}`,
      tone: 'electric',
      icon: CloudRain,
    },
    {
      id: 'ai-risk',
      label: 'Avg Flood Risk',
      value: `${stats.avgRiskScore ?? 58}%`,
      hint: 'Across monitored wards',
      tone: 'amber',
      icon: Activity,
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Banner */}
      <section className="rounded-2xl border border-navy-800 bg-gradient-to-r from-navy-900 via-navy-900 to-navy-800/80 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-medium text-cyan-400 mb-1.5">
            <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
            {apiConnected ? 'API Connected' : 'Smart Drainage Command (Preview)'}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            City Waterlogging Overview
          </h1>
          <p className="mt-1 text-sm text-slate-300 max-w-xl">
            Monitor blocked drains, live rainfall pressure, and flood-prone wards before waterlogging disrupts traffic.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Select city for weather"
            className="px-3 py-2.5 rounded-xl border border-navy-700 bg-navy-950 text-sm text-slate-200 focus:outline-none focus:border-cyan-400"
          >
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <Link
            to="/report"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-500 text-void font-semibold text-sm transition-colors"
          >
            <PlusCircle className="h-4 w-4" />
            Report Drain
          </Link>
          <Link
            to="/map"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-navy-700 bg-navy-950 hover:border-electric-400 text-slate-200 font-medium text-sm transition-colors"
          >
            Open Risk Map
            <ArrowRight className="h-4 w-4 text-electric-400" />
          </Link>
        </div>
      </section>

      {/* Live Weather Strip */}
      <section className="rounded-xl border border-navy-800 bg-navy-900/70 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-200">
          <span className="font-semibold text-cyan-400">{weather.city} Weather</span>
          <span className="inline-flex items-center gap-1.5">
            <Thermometer className="h-3.5 w-3.5 text-amber-400" />
            {weather.temperatureC}&deg;C
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Droplets className="h-3.5 w-3.5 text-cyan-400" />
            Humidity {weather.humidity}%
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Wind className="h-3.5 w-3.5 text-electric-400" />
            Wind {weather.windSpeedKmh} km/h
          </span>
        </div>
        <span className="px-2.5 py-0.5 rounded-full border border-navy-700 bg-navy-950 text-[11px] text-slate-400">
          {weather.source === 'openweather' ? 'OpenWeather Live' : 'Weather Fallback Mode'}
        </span>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <StatCard
            key={stat.id}
            label={stat.label}
            value={stat.value}
            hint={stat.hint}
            tone={stat.tone}
            icon={stat.icon}
          />
        ))}
      </section>

      {/* Chart + Priority Zones */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RiskChart data={weather.forecast?.length ? weather.forecast : RAINFALL_RISK_SERIES} />
        </div>

        <div className="rounded-2xl border border-navy-800 bg-navy-900/75 p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-white">
                Priority Zones
              </h2>
              <p className="text-xs text-slate-400">Highest waterlogging risk</p>
            </div>
            <Link to="/map" className="text-xs font-medium text-cyan-400 hover:underline">
              View map
            </Link>
          </div>

          <div className="space-y-3 flex-1">
            {zones.map((zone) => (
              <div
                key={zone._id || zone.id}
                className="rounded-xl border border-navy-800 bg-navy-950/80 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{zone.name}</p>
                  <p className="text-xs text-slate-400">{zone.drainsFlagged} flagged drains</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-white mb-1">{zone.riskScore}%</div>
                  <RiskBadge label={zone.level} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Waterlogging Predictor */}
      <FloodRiskPredictor
        defaultRainfall={weather.rainfallMm1h}
        defaultHumidity={weather.humidity}
      />

      {/* Recent Citizen Reports (Admin Only) */}
      {isAdmin && (
        <section className="rounded-2xl border border-navy-800 bg-navy-900/75 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base sm:text-lg font-semibold text-white">
                Recent Drain Reports
              </h2>
              <p className="text-xs text-slate-400">Visible only to Admin</p>
            </div>
            <Link to="/admin" className="text-xs font-medium text-electric-400 hover:underline">
              Manage all
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {reports.slice(0, 4).map((report) => (
              <div
                key={report._id || report.id}
                className="rounded-xl border border-navy-800 bg-navy-950/75 p-4 hover:border-navy-700 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{report.title}</h3>
                  </div>
                  <RiskBadge label={report.severity} />
                </div>

                <p className="mt-1.5 text-xs text-slate-300 line-clamp-2">{report.description}</p>

                <div className="mt-3 pt-3 border-t border-navy-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{report.location}</span>
                  </span>
                  <RiskBadge label={report.status} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
