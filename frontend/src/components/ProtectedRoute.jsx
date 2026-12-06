import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="py-16 text-center text-sm text-slate-400">
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (adminOnly && !isAdmin) {
    return (
      <div className="max-w-md mx-auto py-12 animate-fade-in">
        <div className="rounded-2xl border border-navy-800 bg-navy-900/80 p-6 text-center space-y-3">
          <div className="h-11 w-11 mx-auto rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
            <ShieldAlert className="h-5 w-5 text-amber-400" />
          </div>
          <h1 className="font-display text-lg font-bold text-white">Municipal Admin Required</h1>
          <p className="text-xs text-slate-400">
            You are signed in as <span className="text-slate-200">{user.email}</span> (citizen).
            Only municipal admin accounts can manage reports.
          </p>
          <Link
            to="/"
            className="inline-block mt-2 px-4 py-2 rounded-xl bg-cyan-400 text-void text-xs font-semibold hover:bg-cyan-500"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
