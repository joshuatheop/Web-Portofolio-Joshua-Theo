import React, { useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './components/Navbar';
import CustomCursor from './components/CustomCursor';
import HeroStats from './components/HeroStats';
import MyServices from './components/MyServices';
import TechStack from './components/TechStack';
import AchievementWall from './components/AchievementWall';
import ProjectJourney from './components/ProjectJourney';
// import CareerPath from './components/CareerPath';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import CVDownloadButton from './components/CVDownload';
import Logo from './components/Logo';
import InteractiveBackground from './components/InteractiveBackground';
import IntroScreen from './components/IntroScreen';
import { IntroContext, useIntroDone } from './context/IntroContext';
import { MoreVertical, X, ArrowUpRight } from 'lucide-react';

// Lazy-loaded routes for code splitting (reduces initial bundle size)
const ProjectDetailPage = lazy(() => import('./components/ProjectDetailPage'));
const AllProjectsPage = lazy(() => import('./components/AllProjectsPage'));
const AdminLogin = lazy(() => import('./components/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));
const ProtectedRoute = lazy(() => import('./components/admin/ProtectedRoute'));

const RouteLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-8 h-8 rounded-full border-2 border-nebula-purple border-t-transparent animate-spin" />
  </div>
);

// ── Shell wraps every PUBLIC page with Navbar, Cursor, Background ──
const Shell = ({ children }: { children: React.ReactNode }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const introDone = useIntroDone();

  return (
    <div className="site-shell min-h-screen relative overflow-x-hidden selection:bg-nebula-purple selection:text-white">
      <CustomCursor />

      {/* Background Layer */}
      <div className="nebula-bg">
        <InteractiveBackground isDark={true} />
      </div>

      {/* Brand layer: logo (+ mobile menu button) */}
      <div className="fixed top-0 left-0 z-50 h-24 px-6 md:px-12 flex items-center gap-4">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden glass p-3 rounded-2xl interactive z-[60]"
        >
          {isMenuOpen ? <X size={24} /> : <MoreVertical size={24} />}
        </button>
        <Logo isDark={true} hidden={!introDone} />
      </div>

      {/* Nav layer: no background. mix-blend-difference keeps the labels legible over any section. */}
      <header className="fixed top-0 inset-x-0 z-[49] h-24 px-6 md:px-12 grid grid-cols-[1fr_auto_1fr] items-center pointer-events-none mix-blend-difference text-white">
        <div />
        <div className="hidden md:block pointer-events-auto">
          <Navbar isOpen={false} setIsOpen={setIsMenuOpen} />
        </div>
        <div className="col-start-3 justify-self-end pointer-events-auto">
          <CVDownloadButton />
        </div>
      </header>

      {/* Mobile Navbar overlay */}
      <div className="md:hidden">
        <Navbar isOpen={isMenuOpen} setIsOpen={setIsMenuOpen} />
      </div>

      {children}

      <footer className="py-12 border-t border-black/5 dark:border-white/5 text-center opacity-30 text-sm">
        <p>© 2026 Joshua Theo Pasqualito. Crafted for the future.</p>
      </footer>
    </div>
  );
};

// ── Home page ──
const HomePage = () => {
  const introDone = useIntroDone();

  return (
  <main className="px-4 md:px-12">
    {/* Hero Section */}
    <section id="identity" className="relative lg:min-h-screen flex flex-col lg:flex-row items-stretch pt-24 lg:pt-0 overflow-hidden">
      <div className="w-full max-w-[85rem] mx-auto flex flex-col lg:flex-row items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={introDone ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="w-full lg:w-[55%] space-y-6 md:space-y-8 px-6 md:px-12 lg:pl-16 xl:pl-24 z-10 py-12 lg:py-32"
        >
          <div className="space-y-2 md:space-y-3">
            <p className="text-xl md:text-2xl font-medium tracking-tight text-white/70">Hi, I'm</p>
            <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-[6.25rem] xl:text-[7.25rem] leading-[0.98]">
              Joshua Theo<br />Pasqualito
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-2">
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 px-7 py-3.5 bg-nebula-purple text-white text-xs md:text-sm font-semibold uppercase tracking-[0.14em] rounded-full hover:bg-white hover:text-black transition-colors duration-300 interactive"
            >
              Get in touch
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 text-xs md:text-sm font-semibold uppercase tracking-[0.14em] text-white/80 hover:text-white transition-colors interactive"
            >
              View projects
              <span className="h-2 w-2 rounded-full bg-nebula-purple transition-transform duration-300 group-hover:scale-150" />
            </a>
          </div>
        </motion.div>

        {/* Profile Image — eager load as LCP element */}
        <div className="w-full lg:w-[35%] relative flex justify-end items-start h-full lg:min-h-screen">
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={introDone ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
            transition={{ duration: 1, delay: 0.2, type: 'spring', bounce: 0.4 }}
            className="relative z-10 w-full h-full flex justify-end overflow-hidden"
            style={{
              maskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 60%, transparent 100%)'
            }}
          >
            <img
              src="/foto.webp"
              alt="Joshua Theo Pasqualito"
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="w-full max-w-lg lg:max-w-none h-auto lg:h-[100vh] object-cover object-top transition-transform duration-700 hover:scale-[1.02] shadow-2xl lg:shadow-[-20px_0_50px_rgba(0,0,0,0.5)]"
            />
          </motion.div>
        </div>
      </div>
    </section>

    <HeroStats />
    <MyServices />
    <TechStack />
    <ProjectJourney />
    {/* <CareerPath /> */}

    {/* Achievement Wall */}
    <section className="py-20">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <h2 className="text-5xl font-bold mb-4">Achievement & Honor Wall</h2>
          <p className="opacity-50">Recognition of excellence and dedication.</p>
        </div>
        <AchievementWall />
      </div>
    </section>

    <Testimonials />
    <Contact />
  </main>
  );
};

// ── Router-aware app ──
function AppRoutes() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  // The intro only plays for the public site; opening straight into /admin skips it.
  const [introDone, setIntroDone] = useState(() => window.location.pathname.startsWith('/admin'));

  // Always ensure dark mode for public pages
  React.useEffect(() => {
    document.documentElement.classList.add('dark');
    document.documentElement.classList.remove('light');
  }, []);

  if (isAdmin) {
    return (
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route path="/admin" element={<AdminLogin />} />
          <Route
            path="/admin/dashboard/*"
            element={
              <ProtectedRoute>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    );
  }

  return (
    <IntroContext.Provider value={introDone}>
      {!introDone && <IntroScreen onDone={() => setIntroDone(true)} />}
      <Shell>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<AllProjectsPage />} />
            <Route path="/project/:id" element={<ProjectDetailPage />} />
          </Routes>
        </Suspense>
      </Shell>
    </IntroContext.Provider>
  );
}

// ── Root App with router ──
export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
