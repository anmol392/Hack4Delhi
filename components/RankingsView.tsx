
import React from 'react';
import { motion } from 'framer-motion';
import { Ward, DashboardTheme } from '../types';
import { DELHI_WARDS } from '../data';

const RankingsView: React.FC<{ theme: DashboardTheme; onSelect: (w: Ward) => void }> = ({ theme, onSelect }) => {
  const sortedWards = [...DELHI_WARDS].sort((a, b) => b.aqi - a.aqi);
  const isDark = theme === 'dark';

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-20 text-center">
        <h2 className="text-5xl font-black tracking-tighter mb-4">NCT Exposure Registry</h2>
        <p className="opacity-30 font-medium">Ward-wise comparative index for policy prioritization.</p>
      </header>

      <div className="flex flex-col gap-4">
        {sortedWards.map((ward, i) => (
          <motion.div
            key={ward.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            onClick={() => onSelect(ward)}
            className={`glass-card p-8 rounded-[32px] flex items-center justify-between group cursor-pointer hover:translate-x-2 transition-all ${isDark ? 'hover:bg-white/[0.05]' : 'hover:bg-black/[0.03]'}`}
          >
            <div className="flex items-center gap-10">
              <span className="text-2xl font-black opacity-15 tabular-nums">#{i + 1}</span>
              <div>
                <h3 className="text-xl font-bold mb-1">{ward.name}</h3>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-30">{ward.zone}</span>
              </div>
            </div>
            <div className="flex items-center gap-10">
              <div className="text-right">
                <div className={`text-4xl font-black tracking-tighter ${ward.aqi > 300 ? 'text-rose-500' : 'text-current opacity-60'}`}>{ward.aqi}</div>
                <div className="text-[8px] font-black uppercase tracking-widest opacity-20">Current AQI</div>
              </div>
              <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-current/10 ${ward.aqi > 200 ? 'text-rose-500' : 'text-emerald-500'}`}>
                {ward.status}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default RankingsView;
