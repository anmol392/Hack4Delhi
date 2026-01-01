import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DashboardTheme } from '../types';

interface MeshBackgroundProps {
  theme: DashboardTheme;
  aqiSeverity: 'safe' | 'danger';
}

const MeshBackground: React.FC<MeshBackgroundProps> = ({ theme, aqiSeverity }) => {
  const getGradientColors = () => {
    if (theme === 'dark') {
      return aqiSeverity === 'danger' 
        ? ['#1a0505', '#000000', '#0a0010'] // Extremely subtle Dark Danger
        : ['#050a08', '#000000', '#00050a']; // Extremely subtle Dark Safe
    } else {
      return aqiSeverity === 'danger'
        ? ['#faf5f5', '#ffffff', '#fdf5ff'] // Soft Light Danger
        : ['#f5faf8', '#ffffff', '#f5faff']; // Soft Light Safe
    }
  };

  const colors = getGradientColors();

  return (
    <div className="fixed inset-0 -z-10 w-full h-full overflow-hidden transition-colors duration-1000">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${theme}-${aqiSeverity}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.5 }}
          className="absolute inset-0"
          style={{
            background: colors[1],
            backgroundImage: `
              radial-gradient(at 0% 0%, ${colors[0]} 0px, transparent 65%),
              radial-gradient(at 100% 100%, ${colors[2]} 0px, transparent 65%),
              radial-gradient(at 50% 50%, ${theme === 'dark' ? 'rgba(255,255,255,0.01)' : 'rgba(0,0,0,0.005)'} 0px, transparent 85%)
            `
          }}
        />
      </AnimatePresence>
      
      {/* Strategic Haze Effect: <5% opacity */}
      <motion.div 
        animate={{ 
          x: [0, 40, 0],
          y: [0, -20, 0]
        }}
        transition={{ 
          duration: 40, 
          repeat: Infinity, 
          ease: "linear" 
        }}
        className="absolute top-1/3 left-1/3 w-[1000px] h-[1000px] atmospheric-blur rounded-full pointer-events-none transition-colors duration-1000"
        style={{ 
          opacity: 0.25,
          background: aqiSeverity === 'danger' 
            ? (theme === 'dark' ? 'rgba(255,59,48,0.03)' : 'rgba(255,59,48,0.02)') 
            : (theme === 'dark' ? 'rgba(52,199,89,0.03)' : 'rgba(52,199,89,0.02)')
        }}
      />
    </div>
  );
};

export default MeshBackground;