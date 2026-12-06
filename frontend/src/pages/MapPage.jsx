import { useEffect, useState } from 'react';
import { MapPin, Layers, Lock } from 'lucide-react';
import RiskBadge from '../components/RiskBadge';
import DrainMap from '../components/DrainMap';
import { useAuth } from '../context/AuthContext';
import { fetchReports, fetchZones } from '../api/client';
import { RISK_ZONES } from '../data/mockData';

const FILTERS = ['All', 'Critical', 'High', 'Medium', 'Low'];

export default function MapPage() {
  const { isAdmin } = useAuth();
  const [filter, setFilter] = useState('All');
  const [reports, setReports] = useState([]);
  const [zones, setZones] = useState(RISK_ZONES);
  const [showReports, setShowReports] = useState(true);
  const [showZones, setShowZones] = useState(true);
  const [focusPoint, setFocusPoint] = useState(null);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    let active = true;
    fetchZones()
      .then((data) => {
        if (active) setZones(data);
      })
      .catch(() => {
        // Keep starter preview zones if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setReports([]);
      return;
    }
    let active = true;
    fetchReports(filter === 'All' ? {} : { severity: filter })
      .then((data) => {
        if (active) setReports(data);
      })
      .catch(() => {
        if (active) setReports([]);
      });
    return () => {
      active = false;
    };
  }, [filter, isAdmin]);

  function handleSelectPoint(item) {
    const lat = Number(item.latitude ?? item.lat);
    const lng = Number(item.longitude ?? item.lng);
    setSelectedId(item._id || item.id);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      setFocusPoint([lat, lng]);
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Live Drainage Risk Map</h1>
          <p className="text-sm text-slate-400">
            {isAdmin
              ? 'Click any drain pin or risk zone on the map, or select a report on the right.'
              : 'Explore flood-risk zones across the city. Individual drain requests are visible to Admin only.'}
          </p>
        </div>

        {isAdmin && (
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setFilter(level)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  filter === level
                    ? 'bg-cyan-400/15 border-cyan-400/40 text-cyan-400'
                    : 'bg-navy-900 border-navy-800 text-slate-300 hover:border-navy-700'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Layer Controls & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy-800 bg-navy-900/70 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-slate-400 font-medium">
            <Layers className="h-3.5 w-3.5 text-cyan-400" />
            Layers:
          </span>
          {isAdmin && (
            <label className="inline-flex items-center gap-1.5 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={showReports}
                onChange={(e) => setShowReports(e.target.checked)}
                className="accent-cyan-400"
              />
              Drain Reports
            </label>
          )}
          <label className="inline-flex items-center gap-1.5 text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showZones}
              onChange={(e) => setShowZones(e.target.checked)}
              className="accent-cyan-400"
            />
            Flood Risk Zones
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" /> Critical
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> High
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-electric-400" /> Medium
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" /> Low
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <DrainMap
            reports={isAdmin ? reports : []}
            zones={zones}
            showReports={isAdmin && showReports}
            showZones={showZones}
            focusPoint={focusPoint}
            heightClass="h-[420px] sm:h-[480px]"
          />
        </div>

        {/* Sidebar: Reports for Admin, Risk Zones for Citizens */}
        <div className="rounded-2xl border border-navy-800 bg-navy-900/75 p-4 space-y-3 max-h-[480px] overflow-y-auto">
          {isAdmin ? (
            <>
              <h2 className="font-display text-base font-semibold text-white">
                Mapped Requests ({reports.length})
              </h2>
              <div className="space-y-2.5">
                {reports.map((item) => {
                  const rowId = item._id || item.id;
                  const lat = item.latitude ?? item.lat;
                  const lng = item.longitude ?? item.lng;
                  const isSelected = selectedId === rowId;

                  return (
                    <button
                      key={rowId}
                      type="button"
                      onClick={() => handleSelectPoint(item)}
                      className={`w-full text-left rounded-xl border p-3 space-y-1.5 transition-colors ${
                        isSelected
                          ? 'border-cyan-400/60 bg-navy-800/80'
                          : 'border-navy-800 bg-navy-950/80 hover:border-navy-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-white truncate">{item.title}</span>
                        <RiskBadge label={item.severity} />
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                      <p className="text-[11px] font-mono text-slate-500">
                        {Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <h2 className="font-display text-base font-semibold text-white">
                Flood Risk Zones ({zones.length})
              </h2>
              <div className="rounded-xl border border-navy-800 bg-navy-950/70 p-2.5 text-[11px] text-slate-400 flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                Individual citizen requests are visible only to Admin.
              </div>
              <div className="space-y-2.5">
                {zones.map((zone) => {
                  const zoneId = zone._id || zone.id;
                  const isSelected = selectedId === zoneId;
                  return (
                    <button
                      key={zoneId}
                      type="button"
                      onClick={() => handleSelectPoint(zone)}
                      className={`w-full text-left rounded-xl border p-3 space-y-1 transition-colors ${
                        isSelected
                          ? 'border-cyan-400/60 bg-navy-800/80'
                          : 'border-navy-800 bg-navy-950/80 hover:border-navy-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-white truncate">{zone.name}</span>
                        <RiskBadge label={zone.level} />
                      </div>
                      <p className="text-xs text-slate-400">
                        Risk Score: <span className="font-semibold text-white">{zone.riskScore}%</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
