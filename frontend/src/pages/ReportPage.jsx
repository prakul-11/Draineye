import { useState } from 'react';
import { AlertCircle, CheckCircle2, MapPin, Send } from 'lucide-react';
import DrainMap from '../components/DrainMap';
import { createReport } from '../api/client';

const INITIAL_FORM = {
  title: '',
  location: '',
  latitude: '19.0760',
  longitude: '72.8777',
  severity: 'High',
  description: '',
};

export default function ReportPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [error, setError] = useState('');
  const [focusPoint, setFocusPoint] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setForm((prev) => ({
          ...prev,
          latitude: String(lat),
          longitude: String(lng),
        }));
        setFocusPoint([lat, lng]);
      },
      () => {
        setError('Could not access your GPS location. Tap the map to pin manually.');
      }
    );
  }

  function handleMapPick(lat, lng) {
    setForm((prev) => ({
      ...prev,
      latitude: String(lat),
      longitude: String(lng),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSubmitted(null);

    try {
      const saved = await createReport({
        title: form.title,
        location: form.location,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        severity: form.severity,
        description: form.description,
      });
      setSubmitted(saved);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reach backend server. Make sure backend is running.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Report a Blocked Drain</h1>
        <p className="text-sm text-slate-400">
          Help municipal teams clear blockages before heavy rain arrives.
        </p>
      </div>

      {submitted && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 flex items-start gap-3 text-sm text-emerald-200">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Report submitted ({submitted._id})</p>
            <p className="text-xs text-emerald-300/80 mt-0.5">
              &ldquo;{submitted.title}&rdquo; at {submitted.location} is now in the queue.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 flex items-start gap-3 text-sm text-rose-200">
          <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-navy-800 bg-navy-900/75 p-5 sm:p-6 space-y-4"
      >
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Issue Title</label>
          <input
            type="text"
            name="title"
            required
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Plastic debris blocking roadside grate"
            className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Area / Street Name</label>
          <input
            type="text"
            name="location"
            required
            value={form.location}
            onChange={handleChange}
            placeholder="e.g., MG Road Underpass, Sector 4"
            className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Latitude</label>
            <input
              type="text"
              name="latitude"
              value={form.latitude}
              onChange={handleChange}
              className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Longitude</label>
            <input
              type="text"
              name="longitude"
              value={form.longitude}
              onChange={handleChange}
              className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-navy-700 bg-navy-950 hover:border-cyan-400 px-3.5 py-2.5 text-xs font-medium text-cyan-400 transition-colors"
          >
            <MapPin className="h-4 w-4" />
            Use My Location
          </button>
        </div>

        <div>
          <p className="text-xs text-slate-400 mb-2">Or tap on the map to pin the exact drain spot:</p>
          <DrainMap
            pickMode
            pickedPosition={[Number(form.latitude) || 19.076, Number(form.longitude) || 72.8777]}
            focusPoint={focusPoint}
            center={[19.076, 72.8777]}
            zoom={13}
            heightClass="h-52"
            onPickLocation={handleMapPick}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Severity Level</label>
          <select
            name="severity"
            value={form.severity}
            onChange={handleChange}
            className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="Low">Low — Minor silt buildup</option>
            <option value="Medium">Medium — Slow water flow</option>
            <option value="High">High — Overflowing during rain</option>
            <option value="Critical">Critical — Road waterlogging</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
          <textarea
            name="description"
            rows={3}
            required
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the blockage or water depth..."
            className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 hover:bg-cyan-500 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-void transition-colors"
        >
          <Send className="h-4 w-4" />
          {submitting ? 'Submitting...' : 'Submit Report'}
        </button>
      </form>
    </div>
  );
}
