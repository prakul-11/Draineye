const BADGE_MAP = {
  Critical: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  High: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  Medium: 'bg-electric-500/15 text-electric-300 border-electric-500/30',
  Low: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  'In Progress': 'bg-electric-500/15 text-electric-300 border-electric-500/30',
  Resolved: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

export default function RiskBadge({ label }) {
  const style = BADGE_MAP[label] || 'bg-navy-800 text-slate-300 border-navy-700';

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {label}
    </span>
  );
}
