import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileWarning,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import {
  deleteReport,
  fetchRegisteredUsers,
  fetchReports,
  fetchZones,
  recalculateZoneRisk,
  updateReport,
} from '../api/client';
import { RISK_ZONES } from '../data/mockData';

const SEVERITY_COLORS = {
  Critical: '#f43f5e',
  High: '#f59e0b',
  Medium: '#3b82f6',
  Low: '#22d3ee',
};

export default function AdminPage() {
  const [reports, setReports] = useState([]);
  const [zones, setZones] = useState(RISK_ZONES);
  const [users, setUsers] = useState([]);
  const [liveMode, setLiveMode] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [refreshingZoneId, setRefreshingZoneId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([fetchReports(), fetchZones(), fetchRegisteredUsers()])
      .then(([reportData, zoneData, userData]) => {
        if (!active) return;
        setReports(reportData);
        setZones(zoneData);
        setUsers(userData);
        setLiveMode(true);
      })
      .catch(() => {
        // Keep preview fallback if backend is offline
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const pending = reports.filter((r) => r.status === 'Pending').length;
    const inProgress = reports.filter((r) => r.status === 'In Progress').length;
    const resolved = reports.filter((r) => r.status === 'Resolved').length;
    return { total: reports.length, pending, inProgress, resolved };
  }, [reports]);

  const severityChartData = useMemo(
    () =>
      ['Critical', 'High', 'Medium', 'Low'].map((level) => ({
        level,
        count: reports.filter((r) => r.severity === level).length,
      })),
    [reports]
  );

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (severityFilter !== 'All' && r.severity !== severityFilter) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.location.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reports, search, statusFilter, severityFilter]);

  async function handleReportUpdate(id, updates) {
    setError('');
    if (!liveMode) {
      setReports((prev) =>
        prev.map((item) => ((item._id || item.id) === id ? { ...item, ...updates } : item))
      );
      return;
    }

    try {
      const updated = await updateReport(id, updates);
      setReports((prev) => prev.map((item) => (item._id === id ? updated : item)));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update report');
    }
  }

  async function handleDelete(id) {
    setError('');
    if (!liveMode) {
      setReports((prev) => prev.filter((item) => (item._id || item.id) !== id));
      return;
    }

    try {
      await deleteReport(id);
      setReports((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete report');
    }
  }

  async function handleRecalculateZone(id) {
    setError('');
    if (!liveMode) return;
    setRefreshingZoneId(id);
    try {
      const res = await recalculateZoneRisk(id);
      setZones((prev) => prev.map((z) => (z._id === id ? res.data : z)));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to recalculate zone risk');
    } finally {
      setRefreshingZoneId(null);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Municipal Admin Dashboard</h1>
          <p className="text-sm text-slate-400">
            Triage drain reports, inspect severity breakdown, and refresh AI zone risk scores.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-navy-800 bg-navy-900 px-3 py-2 text-xs text-slate-300">
          <ShieldAlert className="h-4 w-4 text-cyan-400" />
          {liveMode ? 'Live Admin API' : 'Preview Mode'}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Admin KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Reports" value={String(counts.total)} tone="cyan" icon={FileWarning} />
        <StatCard label="Pending" value={String(counts.pending)} tone="amber" icon={Clock} />
        <StatCard label="In Progress" value={String(counts.inProgress)} tone="electric" icon={Wrench} />
        <StatCard label="Resolved" value={String(counts.resolved)} tone="cyan" icon={CheckCircle2} />
      </section>

      {/* Severity Breakdown Chart + AI Zone Risk Refresh */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-navy-800 bg-navy-900/75 p-4 sm:p-5">
          <h2 className="font-display text-base font-semibold text-white">Reports by Severity</h2>
          <p className="text-xs text-slate-400 mb-4">Current distribution across all wards</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={severityChartData} margin={{ top: 5, right: 10, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a2d5a" vertical={false} />
                <XAxis dataKey="level" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: 'rgba(34, 211, 238, 0.06)' }}
                  contentStyle={{
                    backgroundColor: '#070d1f',
                    borderColor: '#1a2d5a',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {severityChartData.map((entry) => (
                    <Cell key={entry.level} fill={SEVERITY_COLORS[entry.level]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-navy-800 bg-navy-900/75 p-4 sm:p-5">
          <h2 className="font-display text-base font-semibold text-white">Monitored Risk Zones</h2>
          <p className="text-xs text-slate-400 mb-4">
            Run AI + live weather refresh to update ward risk scores
          </p>
          <div className="space-y-2.5">
            {zones.map((zone) => {
              const zoneId = zone._id || zone.id;
              const isBusy = refreshingZoneId === zoneId;
              return (
                <div
                  key={zoneId}
                  className="rounded-xl border border-navy-800 bg-navy-950/80 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">{zone.name}</div>
                    <div className="text-xs text-slate-400">
                      Score: <span className="font-semibold text-white">{zone.riskScore}%</span> •{' '}
                      {zone.drainsFlagged} flagged
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <RiskBadge label={zone.level} />
                    <button
                      type="button"
                      disabled={!liveMode || isBusy}
                      onClick={() => handleRecalculateZone(zoneId)}
                      className="inline-flex items-center gap-1 rounded-lg border border-navy-700 bg-navy-900 hover:border-cyan-400/50 disabled:opacity-50 px-2.5 py-1.5 text-xs text-cyan-400 transition-colors"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${isBusy ? 'animate-spin' : ''}`} />
                      AI Refresh
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Filters & Report Triage Table */}
      <section className="rounded-2xl border border-navy-800 bg-navy-900/75 overflow-hidden">
        <div className="p-4 border-b border-navy-800 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or location..."
              className="w-full rounded-xl border border-navy-700 bg-navy-950 pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              aria-label="Filter by severity"
              className="rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-800 bg-navy-950/70 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Report</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/70">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-400">
                    No drain reports match the current filter.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => {
                  const rowId = report._id || report.id;
                  return (
                    <tr key={rowId} className="hover:bg-navy-800/30">
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-white">{report.title}</div>
                        <div className="text-xs text-slate-500">
                          {report.reportedBy || 'Citizen'} • {rowId}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-300">{report.location}</td>
                      <td className="px-4 py-3.5">
                        <select
                          value={report.severity}
                          onChange={(e) => handleReportUpdate(rowId, { severity: e.target.value })}
                          aria-label={`Update severity for ${rowId}`}
                          className="rounded-lg border border-navy-700 bg-navy-950 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                        >
                          <option value="Critical">Critical</option>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={report.status}
                          onChange={(e) => handleReportUpdate(rowId, { status: e.target.value })}
                          aria-label={`Update status for ${rowId}`}
                          className="rounded-lg border border-navy-700 bg-navy-950 px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(rowId)}
                          aria-label={`Delete ${rowId}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Registered Users (Admin Only) */}
      <section className="rounded-2xl border border-navy-800 bg-navy-900/75 overflow-hidden">
        <div className="p-4 border-b border-navy-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Registered Users ({users.length})
              </h2>
              <p className="text-xs text-slate-400">
                Visible only to authenticated admin accounts (passwords are never exposed)
              </p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-navy-800 bg-navy-950/70 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Registered</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-800/70">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-xs text-slate-400">
                    Connect backend API as Admin to view registered users.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-navy-800/30">
                    <td className="px-4 py-3 font-medium text-white">{u.name}</td>
                    <td className="px-4 py-3 text-slate-300">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          u.role === 'admin'
                            ? 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30'
                            : 'bg-navy-800 text-slate-300 border-navy-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {u.createdAt ? new Date(u.createdAt).toLocaleString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
