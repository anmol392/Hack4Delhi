
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShieldCheck, Sun, Moon, Compass, MapPin, Clock, BarChart2, Activity, Heart, Info, ListOrdered, ChevronRight, X, ArrowUp, Camera, Radio } from 'lucide-react';
import MeshBackground from './components/MeshBackground';
import AQIRing from './components/AQIRing';
import Particles from './components/Particles';
import AnalyticsView from './components/AnalyticsView';
import RankingsView from './components/RankingsView';
import HealthImpactView from './components/HealthImpactView';
import MethodologyView from './components/MethodologyView';
import WardDetail from './components/WardDetail';
import ZoneOverview from './components/ZoneOverview';
import GovSections from './components/GovSections';
import AtmosScan from './components/AtmosScan';
import { DELHI_WARDS, MCD_ZONES } from './data';
import { Ward, DashboardTheme, AppView, AQILevel } from './types';

const appleBezier = [0.25, 1, 0.5, 1];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView | 'scan'>('home');
  const [selectedWard, setSelectedWard] = useState<Ward | null>(null);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<DashboardTheme>('dark');
  const [showWardDetail, setShowWardDetail] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-mode' : '';
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [theme]);

  // Interaction: Manage body scroll when side panel/bottom sheet is active
  useEffect(() => {
    if (showWardDetail && window.innerWidth < 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [showWardDetail]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollPos = e.currentTarget.scrollTop;
    setIsScrolled(scrollPos > 100);
  };

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setCurrentView('home');
    setShowWardDetail(false);
  };

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const cityAverage = useMemo(() => {
    const total = DELHI_WARDS.reduce((acc, w) => acc + w.aqi, 0);
    return Math.round(total / DELHI_WARDS.length);
  }, []);

  const searchResults = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return { wards: [], zones: [], meta: [] };
    const wards = DELHI_WARDS.filter(w => w.name.toLowerCase().startsWith(query));
    const zones = MCD_ZONES.filter(z => z.toLowerCase().startsWith(query));
    const meta = query.includes('rank') ? ['View Ward Rankings'] : [];
    return { wards, zones, meta };
  }, [searchQuery]);

  const handleSelectItem = (type: 'ward' | 'zone' | 'rank', value: any) => {
    if (type === 'ward') {
      setSelectedWard(value as Ward);
      setShowWardDetail(true);
    } else if (type === 'zone') {
      setSelectedZone(value as string);
      setCurrentView('zone');
    } else if (type === 'rank') {
      setCurrentView('rankings');
    }
    setSearchQuery('');
    setShowSearchDropdown(false);
  };

  const isDark = theme === 'dark';
  const aqiSeverity = cityAverage >= 200 ? 'danger' : 'safe';

  return (
    <div className={`relative min-h-screen h-screen overflow-hidden transition-colors duration-400 flex flex-col ${isDark ? 'text-white' : 'text-[#1d1d1f]'}`}>
      <MeshBackground theme={theme} aqiSeverity={aqiSeverity} />
      <Particles theme={theme} />
      
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: appleBezier }}
        className="fixed top-0 w-full pt-10 pb-6 px-12 md:px-32 flex flex-col md:flex-row items-center justify-between z-[60] gap-6"
      >
        <div className="flex items-center gap-4 cursor-pointer" onClick={scrollToTop}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
            <ShieldCheck size={20} />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter uppercase leading-none">PureAir</h1>
            <span className="text-[10px] font-bold opacity-30 tracking-[0.2em] uppercase">NCT Unit</span>
          </div>
        </div>

        <div className="flex-1 max-w-xl relative group w-full" ref={searchRef}>
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 opacity-20 group-focus-within:opacity-100 transition-opacity" size={18} />
          <input 
            type="text"
            placeholder="Search 272 wards or zones..."
            value={searchQuery}
            onFocus={() => setShowSearchDropdown(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchDropdown(true);
            }}
            className={`w-full glass-card border rounded-[20px] py-4 pl-14 pr-8 text-sm font-medium focus:outline-none transition-all ${
              isDark ? 'bg-white/[0.03]' : 'bg-black/[0.02]'
            }`}
          />
          
          <AnimatePresence>
            {showSearchDropdown && (searchQuery.length > 0) && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`absolute top-full left-0 right-0 mt-4 glass-card border rounded-[24px] p-4 max-h-[400px] overflow-y-auto no-scrollbar z-[100] ${isDark ? 'bg-[#1c1c1e] text-white' : 'bg-white text-black shadow-xl'}`}
              >
                {searchResults.meta.map((m, i) => (
                  <div key={i} onClick={() => handleSelectItem('rank', m)} className={`p-4 rounded-xl flex items-center justify-between cursor-pointer mb-2 transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}>
                    <span className="text-sm font-bold">{m}</span>
                    <ChevronRight size={14} className="opacity-40" />
                  </div>
                ))}
                {searchResults.wards.map(w => (
                  <div key={w.id} onClick={() => handleSelectItem('ward', w)} className={`p-4 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${isDark ? 'hover:bg-white/5' : 'hover:bg-black/5'}`}>
                    <span className="text-sm font-bold">{w.name}</span>
                    <span className="text-xs font-black opacity-30">{w.aqi} AQI</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-6">
             <button onClick={() => setCurrentView('scan')} className={`p-2 transition-all hover:opacity-100 ${currentView === 'scan' ? 'opacity-100' : 'opacity-30'}`} title="AtmosScan"><Camera size={20}/></button>
             <button onClick={() => setCurrentView('rankings')} className={`p-2 transition-all hover:opacity-100 ${currentView === 'rankings' ? 'opacity-100' : 'opacity-30'}`} title="Rankings"><ListOrdered size={20}/></button>
             <button onClick={() => setCurrentView('analytics')} className={`p-2 transition-all hover:opacity-100 ${currentView === 'analytics' ? 'opacity-100' : 'opacity-30'}`} title="Analytics"><BarChart2 size={20}/></button>
             <button onClick={() => setCurrentView('health')} className={`p-2 transition-all hover:opacity-100 ${currentView === 'health' ? 'opacity-100' : 'opacity-30'}`} title="Health"><Heart size={20}/></button>
          </nav>
          <div className={`h-6 w-[1px] ${isDark ? 'bg-white/10' : 'bg-black/10'}`} />
          <button onClick={toggleTheme} className={`p-3 rounded-full border transition-all hover:bg-current/5 ${isDark ? 'border-white/10' : 'border-black/10'}`}>
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {(isScrolled || currentView !== 'home') && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            className={`fixed top-12 right-12 z-[70] p-4 rounded-full border glass-card transition-all active:scale-95 ${isDark ? 'border-white/10 text-white' : 'border-black/10 text-black'}`}
          >
            <X size={20} />
          </motion.button>
        )}
      </AnimatePresence>

      <div ref={scrollContainerRef} onScroll={handleScroll} className="flex-1 overflow-y-auto no-scrollbar scroll-smooth relative">
        <AnimatePresence mode="wait">
          {currentView === 'home' ? (
            <div key="home-scroll-layer" className="w-full">
              <section className="h-screen w-full flex flex-col items-center justify-center text-center relative pointer-events-none">
                <div className="pointer-events-auto flex flex-col items-center">
                  <div className="mb-4 flex items-center gap-3 opacity-30">
                    <Radio size={14} className="text-rose-500 animate-pulse" />
                    <span className="font-humanist text-sm italic tracking-wide">Live Telemetry Active</span>
                  </div>
                  <AQIRing aqi={cityAverage} status={cityAverage > 200 ? AQILevel.SEVERE : AQILevel.MODERATE} />
                  <div className="mt-8 flex flex-col items-center">
                    <h2 className="text-[110px] font-black tracking-[0.02em] leading-none mb-4">Breathe Better Delhi.</h2>
                    <div className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.4em] border ${cityAverage > 200 ? 'text-rose-500 border-rose-500/20 bg-rose-500/5' : 'text-emerald-500 border-emerald-500/20 bg-emerald-500/5'}`}>
                      ● City-Wide Atmosphere Profile
                    </div>
                  </div>
                </div>
                <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }} className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-20">
                  <ArrowUp size={24} className="rotate-180" />
                </motion.div>
              </section>
              <div className="relative z-10 bg-inherit pb-40">
                <GovSections theme={theme} />
              </div>
            </div>
          ) : (
            <motion.div key={currentView} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="px-12 md:px-32 py-40 min-h-screen">
              {currentView === 'scan' && <AtmosScan theme={theme} />}
              {currentView === 'analytics' && <AnalyticsView theme={theme} />}
              {currentView === 'rankings' && <RankingsView theme={theme} onSelect={(w) => { setSelectedWard(w); setShowWardDetail(true); }} />}
              {currentView === 'health' && <HealthImpactView theme={theme} pm25={selectedWard?.pollutants.pm25 || 250} />}
              {currentView === 'methodology' && <MethodologyView theme={theme} />}
              {currentView === 'zone' && <ZoneOverview theme={theme} zoneName={selectedZone || 'Central Delhi'} onSelectWard={(w) => { setSelectedWard(w); setShowWardDetail(true); }} />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showWardDetail && selectedWard && (
          <WardDetail 
            ward={selectedWard} 
            theme={theme} 
            onClose={() => setShowWardDetail(false)} 
            onCompareTrigger={() => {}} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
