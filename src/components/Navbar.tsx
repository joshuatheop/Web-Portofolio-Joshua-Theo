import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useIntroDone } from '../context/IntroContext';

interface NavbarProps {
  isOpen?: boolean;
  setIsOpen?: (open: boolean) => void;
}

const Navbar = ({ isOpen, setIsOpen }: NavbarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const introDone = useIntroDone();

  const navItems = [
    { name: 'About', href: '#identity' },
    { name: 'Projects', href: '/projects' },
    // { name: 'Career', href: '#career' },
    { name: 'Contact', href: '#contact' },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setIsOpen?.(false);
    
    if (href.startsWith('#')) {
      if (location.pathname === '/') {
        // We are already on the home page, just scroll
        const el = document.getElementById(href.substring(1));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        // We are on another page, navigate to home with the hash
        navigate('/' + href);
      }
    } else {
      // It's a standard route like '/projects'
      if (location.pathname !== href) {
         navigate(href);
      }
    }
  };

  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      // Small delay to ensure the page has rendered before scrolling
      setTimeout(() => {
        const el = document.getElementById(location.hash.substring(1));
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else if (location.pathname === '/' && !location.hash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [location]);

  return (
    <>
      {/* Desktop Navbar */}
      <motion.nav
        initial={{ y: -14, opacity: 0 }}
        animate={introDone ? { y: 0, opacity: 1 } : { y: -14, opacity: 0 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="hidden md:block"
      >
        <ul className="flex items-center gap-10 lg:gap-14">
          {navItems.map((item) => (
            <li key={item.name}>
              <a
                href={item.href.startsWith('#') ? '/' + item.href : item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="group relative inline-block py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                {item.name}
                <span className="absolute left-0 -bottom-0.5 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 ease-out group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
      </motion.nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="fixed inset-0 z-40 md:hidden bg-white/95 dark:bg-black/95 backdrop-blur-2xl flex flex-col items-start justify-center p-12 gap-10"
          >
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] opacity-40 mb-4">Navigation</div>
            {navItems.map((item, i) => (
              <motion.div key={item.name} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}>
                <a
                  href={item.href.startsWith('#') ? '/' + item.href : item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="font-display text-6xl uppercase tracking-wide hover:text-nebula-purple transition-all hover:translate-x-4 flex items-center gap-4 group cursor-pointer"
                >
                  <span className="text-nebula-purple opacity-0 group-hover:opacity-100 transition-opacity">/</span>
                  {item.name}
                </a>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
