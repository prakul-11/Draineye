import Navbar from './Navbar';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-void text-slate-100 relative overflow-x-hidden">
      {/* Subtle smart-city top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-gradient-to-b from-electric-600/10 via-cyan-500/5 to-transparent"
      />

      <Navbar />

      <main className="relative flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-navy-900 py-4 text-center text-xs text-slate-500">
        DrainEye — Smart Urban Drainage &amp; Waterlogging Prediction
      </footer>
    </div>
  );
}
