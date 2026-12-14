import React from 'react';
import { FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { useIntroDone } from '../context/IntroContext';

const CVDownloadButton = () => {
  const introDone = useIntroDone();

  return (
    <motion.a
      href="/Joshua Theo Pasqualito Resume.pdf"
      download="Joshua Theo Pasqualito Resume.pdf"
      title="Download CV"
      aria-label="Download CV"
      initial={{ opacity: 0 }}
      animate={{ opacity: introDone ? 1 : 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className="group inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/80 hover:text-white transition-colors interactive"
    >
      <span className="hidden sm:inline">Resume</span>
      <FileText size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
    </motion.a>
  );
};

export default CVDownloadButton;
