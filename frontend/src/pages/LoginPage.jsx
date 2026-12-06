import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const authedUser =
        mode === 'login'
          ? await login(email, password)
          : await register(name, email, password);

      const target = location.state?.from || (authedUser.role === 'admin' ? '/admin' : '/');
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed. Check backend server.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto py-6 animate-fade-in">
      <div className="rounded-2xl border border-navy-800 bg-navy-900/80 p-6 sm:p-7 shadow-2xl">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="h-9 w-9 rounded-xl bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center">
            <Lock className="h-4 w-4 text-cyan-400" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-white">
              {mode === 'login' ? 'Sign in to DrainEye' : 'Create an account'}
            </h1>
            <p className="text-xs text-slate-400">Citizen &amp; municipal access</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-navy-950 p-1 border border-navy-800 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'login' ? 'bg-navy-800 text-cyan-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-1.5 rounded-lg text-xs font-medium transition-colors ${
              mode === 'register' ? 'bg-navy-800 text-cyan-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@city.gov"
              className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-electric-500 hover:bg-electric-600 disabled:opacity-60 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
