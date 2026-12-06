const TONE_STYLES = {
  cyan: 'border-cyan-500/25 bg-cyan-400/10 text-cyan-400',
  electric: 'border-electric-500/25 bg-electric-500/10 text-electric-400',
  red: 'border-rose-500/25 bg-rose-500/10 text-rose-400',
  amber: 'border-amber-500/25 bg-amber-500/10 text-amber-400',
};

export default function StatCard({ label, value, hint, icon: Icon, tone = 'cyan' }) {
  const iconTone = TONE_STYLES[tone] || TONE_STYLES.cyan;

  return (
    <div className="rounded-2xl border border-navy-800 bg-navy-900/75 p-4 sm:p-5 hover:border-navy-700 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-400">{label}</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-white">{value}</p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl border ${iconTone}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
