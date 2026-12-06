import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Menu, X, Droplets, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const PUBLIC_LINKS = [
  { to: '/', label: 'Dashboard' },
  { to: '/map', label: 'Risk Map' },
  { to: '/report', label: 'Report Drain' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = isAdmin
    ? [...PUBLIC_LINKS, { to: '/admin', label: 'Admin' }]
    : PUBLIC_LINKS;

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-cyan-400/15 text-cyan-400 border border-cyan-400/30'
        : 'text-slate-300 hover:text-white hover:bg-navy-800/70'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-800/90 bg-void/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-cyan-400 to-electric-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Droplets className="h-5 w-5 text-void" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Drain<span className="text-cyan-400">Eye</span>
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-widest text-slate-400 -mt-1">
              Urban Flood Watch
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navLinks.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <span className="text-xs text-slate-300">
                {user.name}
                <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-navy-800 text-cyan-400 border border-navy-700">
                  {isAdmin ? 'Admin' : 'Citizen'}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-navy-700 bg-navy-900 hover:border-rose-400/50 text-slate-300 hover:text-rose-300 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium border border-navy-700 bg-navy-900 hover:border-cyan-400/50 text-slate-200 transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-cyan-400" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-lg border border-navy-800 bg-navy-900 text-slate-200 hover:text-cyan-400"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-navy-800 bg-navy-950 px-4 py-3 space-y-1.5">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-cyan-400/15 text-cyan-400'
                    : 'text-slate-300 hover:bg-navy-800/70'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-rose-300 hover:bg-navy-800/70"
            >
              Sign Out ({user.name})
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-cyan-400 hover:bg-navy-800/70"
            >
              Sign In / Register
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
