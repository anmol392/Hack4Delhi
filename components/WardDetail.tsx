
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ward, MitigationPlan, DashboardTheme, GroundingChunk } from '../types';
import { 
  X, 
  BrainCircuit, 
  Volume2, 
  Map as MapIcon, 
  ExternalLink, 
  RefreshCcw,
  Activity,
  ShieldAlert,
  Info,
  Clock,
  Navigation,
  ChevronDown,
  TrendingUp,
  ChevronUp,
  BarChart2
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  Cell 
} from 'recharts';
import { getMitigationPlan, playAudioBrief, getNearbySafeZones } from '../services/geminiService';

interface WardDetailProps {
  ward: Ward;
  theme: DashboardTheme;
  onClose: () => void;
  onCompareTrigger: (ward: Ward) => void;
}

const appleBezier = [0.32, 0.72, 0, 1];

type TabType = 'overview' | 'live' | 'ai' | 'zones' | 'gov';

const WardDetail: React.FC<WardDetailProps> = ({ ward, theme, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [plan, setPlan] = useState<MitigationPlan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [playingAudio, setPlayingAudio] = useState(false);
  const [safeZones, setSafeZones] = useState<{ text: string, sources: GroundingChunk[] } | null>(null);
  const [loadingSafeZones, setLoadingSafeZones] = useState(false);
  
  // Graph collapse states
  const [showTrend, setShowTrend] = useState(false);
  const [showPollutants, setShowPollutants] = useState(false);
  
  const isDark = theme === 'dark';

  // Keyboard: Esc to close
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  useEffect(() => {
    const fetchPlan = async () => {
      setLoadingPlan(true);
      const result = await getMitigationPlan(ward);
      setPlan(result);
      setLoadingPlan(false);
    };
    fetchPlan();
  }, [ward]);

  const handleAudioBrief = async () => {
    if (!plan || playingAudio) return;
    setPlayingAudio(true);
    await playAudioBrief(`Atmospheric report for ${ward.name}. Current AQI is ${ward.aqi}. ${plan.summary}`);
    setTimeout(() => setPlayingAudio(false), 5000);
  };

  const handleFetchSafeZones = async () => {
    setLoadingSafeZones(true);
    const data = await getNearbySafeZones(ward.coordinates.lat, ward.coordinates.lng);
    setSafeZones(data as any);
    setLoadingSafeZones(false);
  };

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: Info },
    { id: 'live', label: 'Live AQI', icon: Activity },
    { id: 'ai', label: 'AI Advice', icon: BrainCircuit },
    { id: 'zones', label: 'Clean Zones', icon: MapIcon },
    { id: 'gov', label: 'Gov Actions', icon: ShieldAlert },
  ];

  const chartColors = {
    line: ward.aqi > 200 ? '#ff3b30' : '#34c759',
    tooltip: isDark ? 'rgba(28, 28, 30, 0.95)' : 'rgba(255, 255, 255, 0.95)',
    text: isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)'
  };

  return (
    <>
      {/* Dimmed Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[90] bg-black/20 backdrop-blur-[2px]"
      />

      <motion.div
        initial={window.innerWidth < 768 ? { y: '100%' } : { x: '100%' }}
        animate={window.innerWidth < 768 ? { y: 0 } : { x: 0 }}
        exit={window.innerWidth < 768 ? { y: '100%' } : { x: '100%' }}
        transition={{ duration: 0.6, ease: appleBezier }}
        drag={window.innerWidth < 768 ? "y" : false}
        dragConstraints={{ top: 0 }}
        onDragEnd={(_, info) => { if (info.offset.y > 100) onClose(); }}
        className={`fixed z-[100] flex flex-col shadow-2xl overflow-hidden
          bottom-0 right-0 w-full h-[60vh] rounded-t-[40px] md:h-screen md:w-[40vw] md:rounded-l-[40px] md:rounded-tr-none
          ${isDark ? 'bg-[#1c1c1e] text-white border-l border-white/5' : 'bg-white text-[#1d1d1f] border-l border-black/5'}`}
      >
        {/* Mobile Drag Indicator */}
        <div className="md:hidden w-full flex justify-center pt-3">
          <div className={`w-12 h-1 rounded-full ${isDark ? 'bg-white/10' : 'bg-black/10'}`} />
        </div>

        {/* Panel Header */}
        <div className="px-8 pt-6 pb-4 md:pt-12 md:pb-8 flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <h2 className="text-3xl font-black tracking-tight leading-none">{ward.name}</h2>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest opacity-30">
              <Navigation size={10} /> {ward.zone}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 group">
            <button 
              onClick={onClose} 
              className={`p-2 rounded-full transition-all active:scale-90 ${isDark ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}
            >
              <X size={24} />
            </button>
            <span className="text-[9px] font-black uppercase tracking-widest opacity-30 group-hover:opacity-60 transition-opacity">Back to Dashboard</span>
          </div>
        </div>

        {/* Apple Segmented Control Navigation */}
        <div className="px-8 mb-8">
          <div className={`flex p-1 rounded-2xl gap-1 overflow-x-auto no-scrollbar ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 min-w-[60px] py-2.5 rounded-xl flex flex-col items-center gap-1.5 transition-all relative ${
                  activeTab === tab.id ? 'opacity-100' : 'opacity-30 hover:opacity-60'
                }`}
              >
                {activeTab === tab.id && (
                  <motion.div layoutId="tab-pill" className={`absolute inset-0 rounded-xl shadow-sm ${isDark ? 'bg-white/10' : 'bg-white'}`} />
                )}
                <tab.icon size={14} className="relative z-10" />
                <span className="text-[8px] font-black uppercase tracking-tighter relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content Area - Scroll Locked to Internal Container */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-8 pb-12">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div 
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-12"
              >
                <div className="flex flex-col items-start">
                  <div className="flex items-end gap-4">
                    <div className="text-[110px] font-black tracking-tighter leading-none text-cutout tabular-nums">{ward.aqi}</div>
                    <div className="pb-5">
                      <div className="text-sm font-bold opacity-30 uppercase tracking-widest">Live AQI</div>
                      <div className={`text-xs font-black uppercase tracking-widest ${ward.aqi > 200 ? 'text-rose-500' : 'text-emerald-500'}`}>
                        ● {ward.status}
                      </div>
                    </div>
                  </div>
                  {/* CPCB Credibility Badge */}
                  <div className="mt-2 flex items-center gap-2 px-1 text-[10px] font-bold opacity-40 uppercase tracking-wide">
                    🏛️ CPCB Verified · Real-time Station Data
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className={`p-6 rounded-[32px] border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.01] border-black/5'}`}>
                    <div className="text-[10px] font-bold opacity-30 uppercase tracking-widest mb-1 flex items-center gap-2">
                      <Clock size={10} /> Last Updated
                    </div>
                    <div className="text-sm font-bold">{ward.lastUpdated}</div>
                  </div>
                  <div className={`p-6 rounded-[32px] border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.01] border-black/5'}`}>
                    <div className="text-[10px] font-bold opacity-30 uppercase tracking-widest mb-1">Station</div>
                    <div className="text-sm font-bold truncate">{ward.nearestSensor}</div>
                  </div>
                </div>

                {/* Mini Trend Sparkline */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">7-Day Sparkline</h4>
                  </div>
                  <div className={`h-20 w-full p-4 rounded-[24px] border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.01] border-black/5'}`}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={ward.history.daily}>
                        <Line type="monotone" dataKey="aqi" stroke={chartColors.line} strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <button 
                  onClick={handleAudioBrief}
                  disabled={playingAudio}
                  className={`w-full py-5 rounded-[24px] flex items-center justify-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 ${isDark ? 'bg-white text-black hover:opacity-90' : 'bg-black text-white hover:opacity-90'}`}
                >
                  {playingAudio ? <RefreshCcw size={16} className="animate-spin" /> : <Volume2 size={16} />}
                  Voice Health Summary
                </button>
              </motion.div>
            )}

            {activeTab === 'live' && (
              <motion.div 
                key="live"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
              >
                {/* 24-Hour Trend Graph - Collapsible */}
                <div className="space-y-4">
                  <button 
                    onClick={() => setShowTrend(!showTrend)}
                    className={`w-full p-6 rounded-[32px] border flex items-center justify-between transition-all ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.01] border-black/5'}`}
                  >
                    <div className="flex items-center gap-4">
                      <TrendingUp size={18} className="opacity-40" />
                      <span className="text-sm font-bold uppercase tracking-widest">24h History Trend</span>
                    </div>
                    {showTrend ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <AnimatePresence>
                    {showTrend && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="h-[220px] w-full pt-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={ward.history.hourly}>
                              <XAxis dataKey="time" hide />
                              <YAxis hide domain={['auto', 'auto']} />
                              <Tooltip 
                                contentStyle={{ background: chartColors.tooltip, border: 'none', borderRadius: '16px', fontSize: '10px' }}
                                labelStyle={{ opacity: 0.4 }}
                                itemStyle={{ fontWeight: 'bold' }}
                                cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
                              />
                              <Line type="monotone" dataKey="aqi" stroke={chartColors.line} strokeWidth={3} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                          <p className="text-[9px] font-bold opacity-20 mt-4 text-center">Source: CPCB / AQICN · Nearest Station</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Pollutant Breakdown Graph - Collapsible */}
                <div className="space-y-4">
                  <button 
                    onClick={() => setShowPollutants(!showPollutants)}
                    className={`w-full p-6 rounded-[32px] border flex items-center justify-between transition-all ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.01] border-black/5'}`}
                  >
                    <div className="flex items-center gap-4">
                      <BarChart2 size={18} className="opacity-40" />
                      <span className="text-sm font-bold uppercase tracking-widest">Molecular Breakdown</span>
                    </div>
                    {showPollutants ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <AnimatePresence>
                    {showPollutants && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="h-[200px] w-full pt-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={[
                              { name: 'PM2.5', val: ward.pollutants.pm25, color: '#ff3b30' },
                              { name: 'PM10', val: ward.pollutants.pm10, color: '#ff9500' },
                              { name: 'NO2', val: ward.pollutants.no2, color: '#ffcc00' },
                              { name: 'SO2', val: ward.pollutants.so2, color: '#34c759' }
                            ]}>
                              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 900, fill: chartColors.text }} />
                              <YAxis hide />
                              <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ display: 'none' }} />
                              <Bar dataKey="val" radius={[12, 12, 12, 12]} barSize={32}>
                                {(entry: any, index: number) => <Cell key={index} fill={entry.color} opacity={0.6} />}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {activeTab === 'ai' && (
              <motion.div 
                key="ai"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-10"
              >
                <div className="flex items-center gap-3">
                  <BrainCircuit size={18} className="text-indigo-400" />
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">AI Response Strategy</h4>
                </div>
                {loadingPlan ? (
                  <div className="space-y-6 animate-pulse">
                    <div className="h-24 bg-current opacity-5 rounded-[32px]" />
                    <div className="h-10 w-2/3 bg-current opacity-5 rounded-[32px]" />
                  </div>
                ) : (
                  <div className="space-y-8">
                    <p className="text-2xl font-bold leading-tight">{plan?.summary}</p>
                    <div className="space-y-4">
                      {plan?.steps.map((step, i) => (
                        <div key={i} className={`p-6 rounded-[32px] border flex gap-6 ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.01] border-black/5'}`}>
                          <span className="text-[10px] font-black text-indigo-400 opacity-40">0{i+1}</span>
                          <p className="text-[13px] font-medium opacity-70 leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'zones' && (
              <motion.div 
                key="zones"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Clean Air Infrastructure</h4>
                  <button 
                    onClick={handleFetchSafeZones} 
                    disabled={loadingSafeZones}
                    className="text-[9px] font-black uppercase tracking-widest text-indigo-500 hover:opacity-60 transition-opacity"
                  >
                    {loadingSafeZones ? "Syncing..." : "Sync Nearby"}
                  </button>
                </div>
                {safeZones ? (
                  <div className="space-y-6">
                    <p className="text-sm font-medium opacity-60 leading-relaxed italic">{safeZones.text}</p>
                    <div className="grid grid-cols-1 gap-3">
                      {safeZones.sources.map((src, i) => src.maps && (
                        <a 
                          key={i} 
                          href={src.maps.uri} 
                          target="_blank" 
                          rel="noreferrer"
                          className={`p-6 rounded-[32px] border flex items-center justify-between group transition-all ${isDark ? 'bg-white/[0.02] border-white/5 hover:bg-white/5' : 'bg-black/[0.01] border-black/5 hover:bg-black/5'}`}
                        >
                          <span className="text-sm font-bold">{src.maps.title}</span>
                          <ExternalLink size={14} className="opacity-20 group-hover:opacity-100 transition-opacity" />
                        </a>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-20 opacity-20">
                    <MapIcon size={40} className="mx-auto mb-6" />
                    <p className="text-[10px] font-black uppercase tracking-widest leading-relaxed">Analyze nearby clean air zones<br/>using satellite telemetry</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'gov' && (
              <motion.div 
                key="gov"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] opacity-30">Enforcement Protocols</h4>
                <div className="space-y-4">
                  {[
                    { title: "GRAP Compliance", level: "Stage 3 (Severe)", detail: "Non-essential construction halted within 5km of node." },
                    { title: "Traffic Restriction", level: "Active Ban", detail: "BS-III Petrol and BS-IV Diesel vehicles prohibited entry." },
                    { title: "Industrial Mitigation", level: "PNG-Only Grid", detail: "Okhla sector units operating on clean energy cycle." },
                  ].map((rule, i) => (
                    <div key={i} className={`p-8 rounded-[40px] border ${isDark ? 'bg-white/[0.02] border-white/5' : 'bg-black/[0.01] border-black/5'}`}>
                      <div className="flex justify-between items-baseline mb-3">
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-30">{rule.title}</span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">{rule.level}</span>
                      </div>
                      <p className="text-sm font-medium opacity-60 leading-relaxed">{rule.detail}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  );
};

export default WardDetail;
