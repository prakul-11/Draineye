import { useEffect, useState } from 'react';
import { BrainCircuit, Sparkles } from 'lucide-react';
import RiskBadge from './RiskBadge';
import { predictFloodRisk } from '../api/client';

export default function FloodRiskPredictor({ defaultRainfall = 18, defaultHumidity = 84 }) {
  const [rainfall, setRainfall] = useState(defaultRainfall);
  const [blockedDrains, setBlockedDrains] = useState(3);
  const [elevation, setElevation] = useState(8);
  const [capacity, setCapacity] = useState(60);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setRainfall(defaultRainfall);
  }, [defaultRainfall]);

  async function handlePredict(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const result = await predictFloodRisk({
        rainfall_mm: Number(rainfall),
        humidity: Number(defaultHumidity),
        blocked_drains: Number(blockedDrains),
        elevation_m: Number(elevation),
        drainage_capacity: Number(capacity),
      });
      setPrediction(result);
    } catch {
      setError('Could not reach prediction API. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-navy-800 bg-navy-900/75 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-electric-500/15 border border-electric-500/30 flex items-center justify-center">
            <BrainCircuit className="h-5 w-5 text-electric-400" />
          </div>
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold text-white">
              AI Waterlogging Predictor
            </h2>
            <p className="text-xs text-slate-400">
              Simulate rainfall &amp; blockage impact with Scikit-learn
            </p>
          </div>
        </div>
        {prediction && (
          <span className="px-2.5 py-0.5 rounded-full border border-navy-700 bg-navy-950 text-[11px] text-slate-400">
            {prediction.source === 'fastapi-ml' ? 'FastAPI ML Model' : 'Backend Fallback'}
          </span>
        )}
      </div>

      <form onSubmit={handlePredict} className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-end">
        <div>
          <label className="block text-xs text-slate-300 mb-1">
            Rainfall: <span className="font-semibold text-cyan-400">{rainfall} mm/h</span>
          </label>
          <input
            type="range"
            min="0"
            max="120"
            value={rainfall}
            onChange={(e) => setRainfall(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">
            Blocked Drains: <span className="font-semibold text-cyan-400">{blockedDrains}</span>
          </label>
          <input
            type="range"
            min="0"
            max="15"
            value={blockedDrains}
            onChange={(e) => setBlockedDrains(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">
            Elevation: <span className="font-semibold text-cyan-400">{elevation} m</span>
          </label>
          <input
            type="range"
            min="1"
            max="50"
            value={elevation}
            onChange={(e) => setElevation(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-300 mb-1">
            Drain Capacity: <span className="font-semibold text-cyan-400">{capacity}%</span>
          </label>
          <input
            type="range"
            min="10"
            max="100"
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
            className="w-full accent-cyan-400"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric-500 hover:bg-electric-600 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          <Sparkles className="h-4 w-4" />
          {loading ? 'Predicting...' : 'Predict Risk'}
        </button>
      </form>

      {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}

      {prediction && (
        <div className="mt-4 pt-4 border-t border-navy-800 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div className="rounded-xl border border-navy-800 bg-navy-950/80 p-3.5 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">Predicted Risk Score</div>
              <div className="font-display text-2xl font-bold text-white mt-0.5">
                {prediction.risk_score}%
              </div>
            </div>
            <RiskBadge label={prediction.risk_level} />
          </div>

          <div className="rounded-xl border border-navy-800 bg-navy-950/80 p-3.5">
            <div className="text-xs text-slate-400">Model Confidence</div>
            <div className="font-display text-lg font-semibold text-cyan-400 mt-0.5">
              {Math.round((prediction.confidence ?? 0.85) * 100)}%
            </div>
            <div className="text-[11px] text-slate-500">{prediction.model}</div>
          </div>

          <div className="rounded-xl border border-navy-800 bg-navy-950/80 p-3.5">
            <div className="text-xs text-slate-400 mb-1">Key Risk Factors</div>
            <ul className="text-xs text-slate-200 space-y-0.5">
              {(prediction.factors || []).map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
