
import React from 'react';
import { motion } from 'framer-motion';
import { Ward, AQILevel } from '../types';

interface WardMapProps {
  wards: Ward[];
  selectedId?: string;
  onSelect: (ward: Ward) => void;
}

const WardMap: React.FC<WardMapProps> = ({ wards, selectedId, onSelect }) => {
  const getAQIColor = (aqi: number) => {
    if (aqi > 300) return '#ff3b30';
    if (aqi > 200) return '#ff9500';
    if (aqi > 100) return '#ffcc00';
    return '#34c759';
  };

  return (
    <div className="relative w-full aspect-square md:aspect-video glass-card rounded-[48px] overflow-hidden p-8 flex items-center justify-center bg-[#0a0a0b]">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>
      
      <div className="relative w-full h-full max-w-4xl mx-auto flex items-center justify-center">
        {/* Stylized Delhi Boundaries Grid */}
        <div className="grid grid-cols-3 md:grid-cols-4 gap-4 w-full">
          {wards.map((ward) => (
            <motion.div
              key={ward.id}
              whileHover={{ scale: 1.05, zIndex: 10 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(ward)}
              className={`relative cursor-pointer group rounded-2xl p-4 transition-all duration-500 border ${
                selectedId === ward.id 
                  ? 'bg-white/10 border-white/40 ring-4 ring-white/5' 
                  : 'bg-white/5 border-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/40 group-hover:text-white/60">
                    {ward.id.padStart(2, '0')}
                  </span>
                  <div 
                    className="w-2 h-2 rounded-full animate-pulse" 
                    style={{ backgroundColor: getAQIColor(ward.aqi) }} 
                  />
                </div>
                <h4 className="text-sm font-bold truncate text-white/80">{ward.name}</h4>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black tracking-tighter">{ward.aqi}</span>
                  <span className="text-[8px] font-bold text-white/20 uppercase tracking-tighter">AQI</span>
                </div>
              </div>
              
              {/* Tooltip on Hover */}
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                <div className="glass-card px-3 py-1.5 rounded-lg whitespace-nowrap text-[10px] font-bold uppercase tracking-widest border-white/20">
                  {ward.status} Environment
                </div>
              </div>
            </motion.div>
          ))}
          {/* Fillers for Grid Aesthetic */}
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={`fill-${i}`} className="hidden md:block bg-white/[0.02] border border-white/5 rounded-2xl p-4 animate-pulse" />
          ))}
        </div>
      </div>

      <div className="absolute bottom-8 left-8 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#34c759]" />
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Good</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#ffcc00]" />
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Mod</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#ff3b30]" />
          <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Severe</span>
        </div>
      </div>
    </div>
  );
};

export default WardMap;
