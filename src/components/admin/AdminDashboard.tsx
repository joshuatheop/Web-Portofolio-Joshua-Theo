import React, { useEffect, useState } from 'react';
import { useNavigate, Routes, Route, useLocation } from 'react-router-dom';
import { adminLogout, getAdminUserEmail } from '../../utils/adminData';
import AdminProjects from './AdminProjects';
import AdminJourney from './AdminJourney';
import AdminAchievements from './AdminAchievements';
import {
  FolderKanban,
  MapPin,
  Trophy,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

// ── Nav items ─────────────────────────────────────────────
const NAV_ITEMS = [
  { path: 'projects', label: 'Projects', icon: FolderKanban },
  { path: 'journey', label: 'Journey & Roadmap', icon: MapPin },
  { path: 'achievements', label: 'Achievement & Honor Wall', icon: Trophy },
] as const;

// ── Sidebar ───────────────────────────────────────────────
const Sidebar: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState<string>('Admin');

  useEffect(() => {
    getAdminUserEmail().then((e) => {
      if (e) setEmail(e);
    });
  }, []);

  const handleNav = (path: string) => {
    navigate(`/admin/dashboard/${path}`);
    onClose();
  };

  const handleLogout = async () => {
    await adminLogout();
    navigate('/admin', { replace: true });
  };

  return (
    <>
      {/* Overlay for mobile */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 bottom-0 z-40 w-64 flex flex-col transition-transform duration-300 border-r border-white/8
        ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
        style={{ background: 'rgba(7,7,15,0.97)', backdropFilter: 'blur(20px)' }}
      >
        {/* Logo / Brand */}
        <div className="p-6 border-b border-white/8">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-purple-500/30"
              style={{ background: 'linear-gradient(135deg, rgba(109,40,217,0.4), rgba(59,130,246,0.2))' }}
            >
              <span className="text-purple-300 font-black text-sm">JT</span>
            </div>
            <div>
              <p className="text-sm font-bold text-white">Admin Panel</p>
              <p className="text-xs text-white/30 truncate max-w-[150px]">{email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 px-3 mb-3">
            Kelola Konten
          </p>
          {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
            const active = location.pathname.includes(path);
            return (
              <button
                key={path}
                onClick={() => handleNav(path)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-purple-600/20 text-white border border-purple-500/30'
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={17} className={active ? 'text-purple-400' : ''} />
                <span className="flex-1 text-left">{label}</span>
                {active && <ChevronRight size={14} className="text-purple-400 opacity-60" />}
              </button>
            );
          })}

          {/* View Public Site */}
          <div className="pt-4 border-t border-white/8 mt-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 px-3 mb-3">
              Lainnya
            </p>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-white/40 hover:text-white hover:bg-white/5 transition-all"
            >
              <ExternalLink size={17} />
              Lihat Portfolio
            </a>
          </div>
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/8">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
};

// ── Admin Dashboard Layout ────────────────────────────────
const AdminDashboard: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  // Derive page title from path
  const getTitle = () => {
    if (location.pathname.includes('projects')) return 'Projects';
    if (location.pathname.includes('journey')) return 'Journey & Roadmap';
    if (location.pathname.includes('achievements')) return 'Achievement & Honor Wall';
    return 'Dashboard';
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background:
          'radial-gradient(ellipse at 10% 10%, rgba(109,40,217,0.08) 0%, transparent 50%), #07070f',
      }}
    >
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main area */}
      <div className="md:ml-64 min-h-screen flex flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-4 px-6 py-4 border-b border-white/8" style={{ background: 'rgba(7,7,15,0.9)', backdropFilter: 'blur(12px)' }}>
          <button
            onClick={() => setSidebarOpen(true)}
            className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white transition-all"
          >
            <Menu size={18} />
          </button>
          <h1 className="text-base font-bold text-white">{getTitle()}</h1>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 md:p-8">
          <Routes>
            <Route path="projects" element={<AdminProjects />} />
            <Route path="journey" element={<AdminJourney />} />
            <Route path="achievements" element={<AdminAchievements />} />
            {/* Default redirect */}
            <Route path="*" element={<DashboardHome />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

// ── Dashboard Home (landing page) ─────────────────────────
const DashboardHome: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div>
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-white mb-2">Selamat datang, Pasqualito 👋</h2>
        <p className="text-white/40">Pilih section yang ingin dikelola.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <button
            key={path}
            onClick={() => navigate(`/admin/dashboard/${path}`)}
            className="group flex flex-col gap-4 p-6 rounded-2xl border border-white/8 bg-white/3 hover:border-purple-500/30 hover:bg-purple-500/5 transition-all text-left"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/10 group-hover:border-purple-500/30 transition-all"
              style={{ background: 'rgba(109,40,217,0.15)' }}
            >
              <Icon size={22} className="text-purple-400" />
            </div>
            <div>
              <p className="font-bold text-white">{label}</p>
              <p className="text-xs text-white/30 mt-1">Kelola konten →</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
