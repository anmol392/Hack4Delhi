
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Sparkles, RefreshCcw, AlertCircle } from 'lucide-react';
import { DashboardTheme } from '../types';
import { analyzeAtmosphereImage } from '../services/geminiService';

const AtmosScan: React.FC<{ theme: DashboardTheme }> = ({ theme }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const isDark = theme === 'dark';

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const fullData = reader.result as string;
        const base64 = fullData.split(',')[1];
        setImage(fullData);
        triggerAnalysis(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerAnalysis = async (base64: string) => {
    setAnalyzing(true);
    setResult(null);
    const report = await analyzeAtmosphereImage(base64);
    setResult(report);
    setAnalyzing(false);
  };

  return (
    <div className="max-w-5xl mx-auto flex flex-col items-center">
      <div className="text-center mb-16">
        <h4 className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-500 mb-8">Intelligence Layer 04</h4>
        <h2 className="text-5xl font-black tracking-tighter mb-4">AtmosScan Vision Node</h2>
        <p className="opacity-40 text-lg max-w-lg mx-auto leading-relaxed font-medium">Capture or upload local sky conditions for AI-powered visual toxicity profiling.</p>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        <div className="glass-card rounded-[48px] overflow-hidden aspect-square relative flex items-center justify-center p-4">
          <AnimatePresence mode="wait">
            {!image ? (
              <motion.label
                key="dropzone"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`w-full h-full border-2 border-dashed rounded-[32px] flex flex-col items-center justify-center cursor-pointer transition-colors group ${isDark ? 'border-white/10 hover:border-white/30' : 'border-black/10 hover:border-black/20'}`}
              >
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                <div className="w-20 h-20 rounded-3xl bg-indigo-500/5 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform">
                  <Camera size={32} className="opacity-40" />
                </div>
                <span className="text-xs font-black uppercase tracking-widest opacity-30">Select Visual Feed</span>
              </motion.label>
            ) : (
              <motion.div key="preview" className="relative w-full h-full group">
                <img src={image} className="w-full h-full object-cover rounded-[32px]" alt="Scan target" />
                {analyzing && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-sm rounded-[32px] flex flex-col items-center justify-center">
                    <RefreshCcw className="animate-spin text-white mb-4" size={32} />
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">Spectral Extraction...</span>
                  </div>
                )}
                <button 
                  onClick={() => setImage(null)}
                  className="absolute top-6 right-6 p-4 rounded-full bg-black/80 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <RefreshCcw size={16} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col gap-8 h-full">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`p-10 rounded-[40px] border flex-1 flex flex-col items-center justify-center text-center opacity-20 ${isDark ? 'border-white/5' : 'border-black/5'}`}
              >
                <Sparkles size={40} className="mb-6" />
                <p className="text-sm font-bold uppercase tracking-widest leading-relaxed">System waiting for visual input...</p>
              </motion.div>
            ) : (
              <motion.div 
                key="report"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className={`glass-card p-10 rounded-[40px] flex-1 border-indigo-500/20 bg-indigo-500/[0.03] overflow-y-auto no-scrollbar`}
              >
                <div className="flex items-center gap-3 mb-10">
                  <AlertCircle size={18} className="text-indigo-400" />
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Analysis Report</h4>
                </div>
                <p className="text-lg font-medium leading-relaxed opacity-90 mb-8 whitespace-pre-wrap">{result}</p>
                <div className="pt-8 border-t border-indigo-500/10 text-[9px] font-black uppercase tracking-widest text-indigo-400/50">
                  Verified by AtmosVision Node 01
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AtmosScan;
