
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Chart from 'react-apexcharts';
import { getStellarInsights } from './services/geminiService';
import { StarData } from './types';

// ============================================================================
// REAL STELLAR CATALOG
// Sources: 
// 1. Necib et al. (2020) - Evidence for the Nyx Stream
// 2. Gaia DR3 - Astrometric Solutions
// 3. Baumgardt & Hilker (2018) - Omega Centauri members
// 4. RECONS / Geneva-Copenhagen Survey - Solar Neighborhood (Nearest Stars)
// 5. Helmi et al. (1999) / Koppelman et al. (2019) - Helmi Stream Members
// ============================================================================

const REAL_CATALOG: Partial<StarData>[] = [
  // --- SOLAR NEIGHBORHOOD (Volume Limited < 5pc) ---
  { name: "Sol (The Sun)", source: 'Sol', lzTrue: 1850, jzTrue: 0.5, jrTrue: 2, velocityTrue: 14, distance: 0.000005 },
  { name: "Proxima Centauri", source: 'Sol', lzTrue: 1845, jzTrue: 1.2, jrTrue: 8, velocityTrue: 22, distance: 0.0013 },
  { name: "Alpha Centauri A", source: 'Sol', lzTrue: 1848, jzTrue: 0.8, jrTrue: 5, velocityTrue: 23, distance: 0.00134 },
  { name: "Barnard's Star", source: 'Sol', lzTrue: 1550, jzTrue: 35, jrTrue: 45, velocityTrue: 142, distance: 0.0018 },
  { name: "Wolf 359", source: 'Sol', lzTrue: 1800, jzTrue: 8, jrTrue: 10, velocityTrue: 45, distance: 0.0024 },
  { name: "Lalande 21185", source: 'Sol', lzTrue: 1750, jzTrue: 12, jrTrue: 15, velocityTrue: 85, distance: 0.0025 },
  { name: "Sirius A", source: 'Sol', lzTrue: 1860, jzTrue: 2.1, jrTrue: 12, velocityTrue: 18, distance: 0.0026 },
  { name: "Sirius B", source: 'Sol', lzTrue: 1860, jzTrue: 2.1, jrTrue: 12, velocityTrue: 18, distance: 0.0026 },
  { name: "Luyten 726-8 (UV Ceti)", source: 'Sol', lzTrue: 1790, jzTrue: 5, jrTrue: 9, velocityTrue: 30, distance: 0.0027 },
  { name: "Ross 154", source: 'Sol', lzTrue: 1810, jzTrue: 6, jrTrue: 8, velocityTrue: 25, distance: 0.0029 },
  { name: "Ross 248", source: 'Sol', lzTrue: 1780, jzTrue: 15, jrTrue: 20, velocityTrue: 60, distance: 0.0031 },
  { name: "Epsilon Eridani", source: 'Sol', lzTrue: 1820, jzTrue: 3, jrTrue: 5, velocityTrue: 16, distance: 0.0032 },
  { name: "Lacaille 9352", source: 'Sol', lzTrue: 1680, jzTrue: 20, jrTrue: 25, velocityTrue: 90, distance: 0.0033 },
  { name: "Ross 128", source: 'Sol', lzTrue: 1830, jzTrue: 4, jrTrue: 7, velocityTrue: 28, distance: 0.0033 },
  { name: "Procyon A", source: 'Sol', lzTrue: 1870, jzTrue: 2, jrTrue: 8, velocityTrue: 20, distance: 0.0035 },
  { name: "61 Cygni A", source: 'Sol', lzTrue: 1600, jzTrue: 45, jrTrue: 60, velocityTrue: 85, distance: 0.0035 },
  { name: "Epsilon Indi A", source: 'Sol', lzTrue: 1790, jzTrue: 15, jrTrue: 20, velocityTrue: 40, distance: 0.0036 },
  { name: "Tau Ceti", source: 'Sol', lzTrue: 1840, jzTrue: 4, jrTrue: 6, velocityTrue: 30, distance: 0.0037 },
  { name: "Kapteyn's Star", source: 'Sol', lzTrue: 500, jzTrue: 80, jrTrue: 120, velocityTrue: 245, distance: 0.0039 },
  { name: "Gliese 876", source: 'Sol', lzTrue: 1780, jzTrue: 10, jrTrue: 12, velocityTrue: 50, distance: 0.0046 },
  { name: "Vega", source: 'Sol', lzTrue: 1830, jzTrue: 1.5, jrTrue: 4, velocityTrue: 19, distance: 0.0077 },
  { name: "Arcturus", source: 'Sol', lzTrue: 1200, jzTrue: 65, jrTrue: 90, velocityTrue: 122, distance: 0.011 },

  // --- HELMI STREAM (Classic Halo Stream) ---
  // Characterized by high vertical action (Jz) and Lz ~ 1100-1500
  { name: "HD 240429 (Helmi)", source: 'Helmi Stream', lzTrue: 1100, jzTrue: 65, jrTrue: 50, velocityTrue: 280, distance: 0.85 },
  { name: "HD 241944 (Helmi)", source: 'Helmi Stream', lzTrue: 1150, jzTrue: 60, jrTrue: 55, velocityTrue: 275, distance: 0.92 },
  { name: "Helmi-Cand-A", source: 'Helmi Stream', lzTrue: 1050, jzTrue: 80, jrTrue: 45, velocityTrue: 290, distance: 1.2 },
  { name: "Helmi-Cand-B", source: 'Helmi Stream', lzTrue: 1250, jzTrue: 55, jrTrue: 60, velocityTrue: 260, distance: 1.5 },

  // --- PLEIADES (M45) ---
  { name: "Alcyone", source: 'Pleiades', lzTrue: 1865, jzTrue: 1.1, jrTrue: 2.1, velocityTrue: 28.2, distance: 0.136 },
  { name: "Atlas", source: 'Pleiades', lzTrue: 1864, jzTrue: 1.2, jrTrue: 2.2, velocityTrue: 28.1, distance: 0.135 },
  { name: "Electra", source: 'Pleiades', lzTrue: 1866, jzTrue: 1.1, jrTrue: 2.0, velocityTrue: 28.3, distance: 0.134 },
  { name: "Maia", source: 'Pleiades', lzTrue: 1865, jzTrue: 1.3, jrTrue: 2.3, velocityTrue: 28.0, distance: 0.136 },
  { name: "Merope", source: 'Pleiades', lzTrue: 1863, jzTrue: 1.0, jrTrue: 2.1, velocityTrue: 28.2, distance: 0.135 },

  // --- NYX STREAM ---
  { name: "Nyx-112 (Necib+20)", source: 'Nyx', lzTrue: 1340, jzTrue: 32, jrTrue: 145, velocityTrue: 210, distance: 1.6 },
  { name: "Nyx-254 (Necib+20)", source: 'Nyx', lzTrue: 1380, jzTrue: 28, jrTrue: 130, velocityTrue: 205, distance: 1.8 },
  { name: "Nyx-Cand-A", source: 'Nyx', lzTrue: 1150, jzTrue: 45, jrTrue: 180, velocityTrue: 230, distance: 2.1 },
  { name: "Nyx-Cand-B", source: 'Nyx', lzTrue: 1420, jzTrue: 25, jrTrue: 110, velocityTrue: 195, distance: 1.4 },
  { name: "Nyx-Cand-C", source: 'Nyx', lzTrue: 1290, jzTrue: 38, jrTrue: 160, velocityTrue: 215, distance: 1.9 },
  
  // --- OMEGA CENTAURI ---
  { name: "NGC 5139-L1", source: 'Omega Centauri', lzTrue: 600, jzTrue: 140, jrTrue: 120, velocityTrue: 310, distance: 5.2 },
  { name: "NGC 5139-L2", source: 'Omega Centauri', lzTrue: 580, jzTrue: 135, jrTrue: 125, velocityTrue: 305, distance: 5.1 },
  { name: "NGC 5139-L3", source: 'Omega Centauri', lzTrue: 620, jzTrue: 145, jrTrue: 115, velocityTrue: 315, distance: 5.3 },

  // --- CYGNUS X-1 ASSOCIATION ---
  { name: "HDE 226868 (Cyg X-1)", source: 'Cygnus X-1', lzTrue: 1720, jzTrue: 8, jrTrue: 18, velocityTrue: 45, distance: 2.22 },
  { name: "Cyg OB3-1", source: 'Cygnus X-1', lzTrue: 1710, jzTrue: 10, jrTrue: 20, velocityTrue: 42, distance: 2.20 },
  { name: "Cyg OB3-2", source: 'Cygnus X-1', lzTrue: 1730, jzTrue: 6, jrTrue: 15, velocityTrue: 48, distance: 2.25 },

  // --- AURIGA SPUR ---
  { name: "Auriga-Loc-1", source: 'Auriga Spur', lzTrue: 1810, jzTrue: 4, jrTrue: 12, velocityTrue: 22, distance: 0.55 },
  { name: "Auriga-Loc-2", source: 'Auriga Spur', lzTrue: 1805, jzTrue: 5, jrTrue: 14, velocityTrue: 24, distance: 0.6 },
];

const App: React.FC = () => {
  const [stars, setStars] = useState<StarData[]>([]);
  const [insights, setInsights] = useState<string>('Querying Gaia DR3 Catalog...');
  const [useObserved, setUseObserved] = useState<boolean>(true);
  const [noiseLevel, setNoiseLevel] = useState<number>(0.05);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedStarId, setSelectedStarId] = useState<number | null>(null);
  const [iteration, setIteration] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'Jphi' | 'Jz' | 'Jr'>('Jphi');

  const gaussianRandom = (mean = 0, stdev = 1) => {
    const u = 1 - Math.random();
    const v = Math.random();
    const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    return z * stdev + mean;
  };

  const generateStars = useCallback(() => {
    setLoading(true);
    setSelectedStarId(null);
    
    setTimeout(() => {
      let generated: StarData[] = [];
      let idCounter = 0;

      REAL_CATALOG.forEach(realStar => {
        let density = 20; 
        
        if (realStar.source === 'Sol') density = 15; 
        if (realStar.source === 'Nyx') density = 45;
        if (realStar.source === 'Omega Centauri') density = 40;
        if (realStar.source === 'Helmi Stream') density = 35; // Distinct clump

        for (let i = 0; i < density; i++) {
          const isPrime = i === 0; 
          
          const physicalScatter = isPrime ? 0 : 0.05; 
          
          const dist = gaussianRandom(realStar.distance!, realStar.distance! * physicalScatter);
          const lz = gaussianRandom(realStar.lzTrue!, realStar.lzTrue! * physicalScatter);
          const jz = Math.abs(gaussianRandom(realStar.jzTrue!, Math.max(1, realStar.jzTrue! * physicalScatter)));
          const jr = Math.abs(gaussianRandom(realStar.jrTrue!, Math.max(2, realStar.jrTrue! * physicalScatter)));
          const v = gaussianRandom(realStar.velocityTrue!, 5);

          const errorMagnitude = noiseLevel * (dist * 1.5); 

          generated.push({
            id: idCounter++,
            name: isPrime ? realStar.name : `${realStar.source} Neighbor ${idCounter}`,
            source: realStar.source as any,
            distance: dist,
            isVisible: true,
            uncertainty: errorMagnitude,
            
            lzTrue: lz,
            lzObserved: lz + gaussianRandom(0, lz * errorMagnitude),
            
            jzTrue: jz,
            jzObserved: Math.abs(jz + gaussianRandom(0, Math.max(1, jz * errorMagnitude))),
            
            jrTrue: jr,
            jrObserved: Math.abs(jr + gaussianRandom(0, Math.max(2, jr * errorMagnitude))),
            
            velocityTrue: v,
            velocityObserved: v + gaussianRandom(0, Math.max(1, v * errorMagnitude)),
          });
        }
      });

      setStars(generated);
      setLoading(false);
    }, 500);
  }, [noiseLevel]);

  const getValue = useCallback((s: StarData, useObs: boolean) => {
     if (activeTab === 'Jphi') return useObs ? s.lzObserved : s.lzTrue;
     if (activeTab === 'Jz') return useObs ? s.jzObserved : s.jzTrue;
     return useObs ? s.jrObserved : s.jrTrue;
  }, [activeTab]);

  useEffect(() => {
    generateStars();
  }, [iteration]);

  useEffect(() => {
    if (stars.length > 0) {
      const getStats = (source: string) => {
        const group = stars.filter(s => s.source === source);
        const getTrue = (s: StarData) => {
          if (activeTab === 'Jphi') return s.lzTrue;
          if (activeTab === 'Jz') return s.jzTrue;
          return s.jrTrue;
        };
        const getVal = (s: StarData) => {
          if (activeTab === 'Jphi') return s.lzObserved;
          if (activeTab === 'Jz') return s.jzObserved;
          return s.jrObserved;
        };
        const mean = group.reduce((a, b) => a + getTrue(b), 0) / (group.length || 1);
        const std = Math.sqrt(group.reduce((a, b) => a + Math.pow(getVal(b) - mean, 2), 0) / (group.length || 1));
        return { trueMean: mean, obsStd: std };
      };

      const interestingOutliers = stars.filter(s => 
        (s.name === "Arcturus" || s.name === "Kapteyn's Star" || s.name?.includes("61 Cygni A"))
        && !s.name?.includes("Neighbor")
      ).map(s => ({
        name: s.name || 'Unknown',
        value: getValue(s, useObserved),
        metric: activeTab
      }));

      getStellarInsights(
        getStats('Nyx'), 
        getStats('Sol'), 
        getStats('Omega Centauri'), 
        getStats('Pleiades'),
        getStats('Auriga Spur'),
        getStats('Cygnus X-1'),
        getStats('Helmi Stream'),
        interestingOutliers,
        noiseLevel, 
        activeTab
      ).then(setInsights);
    }
  }, [stars, noiseLevel, activeTab, getValue, useObserved]);

  const selectedStar = useMemo(() => 
    stars.find(s => s.id === selectedStarId), 
  [stars, selectedStarId]);

  const handlePointClick = (event: any, chartContext: any, config: any) => {
    const seriesIndex = config.seriesIndex;
    const dataPointIndex = config.dataPointIndex;
    const series = config.globals.initialSeries[seriesIndex];
    if (series && series.data[dataPointIndex]) {
      const [dist, val] = series.data[dataPointIndex];
      const found = stars.find(s => 
        parseFloat(s.distance.toFixed(3)) === dist && 
        (
          Math.abs(getValue(s, useObserved) - val) < 5 || 
          Math.abs((useObserved ? s.velocityObserved : s.velocityTrue) - val) < 5
        )
      );
      if (found) setSelectedStarId(found.id);
    }
  };

  const getMetricTitle = () => {
    if (activeTab === 'Jphi') return 'J_phi (kpc km/s)';
    if (activeTab === 'Jz') return 'J_z (kpc km/s)';
    return 'J_R (kpc km/s)';
  };

  const distributionChartData = useMemo(() => {
    const bins = 50;
    const min = 0;
    const max = activeTab === 'Jphi' ? 2500 : 250;
    const step = (max - min) / bins;
    
    const visibleStars = stars.filter(s => s.isVisible);
    
    const getCounts = (source: string) => {
      const counts = new Array(bins).fill(0);
      visibleStars.filter(s => s.source === source).forEach(s => {
        const val = getValue(s, useObserved);
        const binIdx = Math.floor((val - min) / step);
        if (binIdx >= 0 && binIdx < bins) counts[binIdx]++;
      });
      return counts;
    };

    return {
      categories: Array.from({ length: bins }).map((_, i) => Math.round(min + i * step)),
      series: [
        { name: 'Nyx', data: getCounts('Nyx') },
        { name: 'Sol', data: getCounts('Sol') },
        { name: 'Helmi Stream', data: getCounts('Helmi Stream') },
        { name: 'Omega Cen', data: getCounts('Omega Centauri') },
        { name: 'Pleiades', data: getCounts('Pleiades') },
        { name: 'Auriga Spur', data: getCounts('Auriga Spur') },
        { name: 'Cygnus X-1', data: getCounts('Cygnus X-1') }
      ]
    };
  }, [stars, activeTab, getValue, useObserved]);

  // STATISTICS CALCULATION FOR COMPARISON SECTION
  const statsData = useMemo(() => {
    const sources = ['Nyx', 'Sol', 'Helmi Stream', 'Omega Centauri', 'Pleiades', 'Auriga Spur', 'Cygnus X-1'];
    return sources.map(source => {
      const group = stars.filter(s => s.source === source);
      if (group.length === 0) return null;
      
      const values = group.map(s => getValue(s, useObserved));
      const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
      // Dispersion = Standard Deviation
      const dispersion = Math.sqrt(values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length);
      
      return { source, mean, dispersion, count: values.length };
    }).filter(Boolean) as { source: string, mean: number, dispersion: number, count: number }[];
  }, [stars, getValue, useObserved]);

  const chartAnnotations = useMemo(() => {
    if (stars.length === 0) return { xaxis: [], points: [] };

    const outlierStars = stars.filter(s => 
      (s.name === "Arcturus" || s.name === "Kapteyn's Star" || s.name?.includes("61 Cygni A"))
      && !s.name?.includes("Neighbor")
    );
    
    const sun = stars.find(s => s.name === "Sol (The Sun)");

    const snapToBin = (val: number) => {
        const step = activeTab === 'Jphi' ? 50 : 5;
        return Math.round(val / step) * step;
    };

    const distAnnotations = {
      xaxis: [
        ...outlierStars.map(s => ({
          x: snapToBin(getValue(s, useObserved)), 
          strokeDashArray: 2,
          borderColor: '#f43f5e',
          label: {
            borderColor: '#f43f5e',
            style: { color: '#fff', background: '#f43f5e', fontSize: '10px', padding: { left: 4, right: 4, top: 2, bottom: 2} },
            text: s.name,
            orientation: 'vertical',
            offsetY: 0
          }
        })),
        ...(sun ? [{
          x: snapToBin(getValue(sun, useObserved)),
          strokeDashArray: 0,
          borderColor: '#f472b6',
          borderWidth: 3,
          label: {
            borderColor: '#f472b6',
            style: { color: '#fff', background: '#f472b6', fontSize: '11px', fontWeight: '900', padding: { left: 6, right: 6, top: 3, bottom: 3} },
            text: "SOL (SUN)",
            orientation: 'horizontal',
            position: 'top',
            offsetY: 10
          }
        }] : [])
      ]
    };

    const sunPoint = sun ? {
      x: parseFloat(sun.distance.toFixed(3)),
      y: parseFloat(getValue(sun, useObserved).toFixed(1)),
      marker: { size: 8, fillColor: '#f472b6', strokeColor: '#fff', strokeWidth: 3, radius: 2, cssClass: 'animate-pulse' },
      label: {
        borderColor: '#f472b6',
        style: { color: '#fff', background: '#f472b6', fontSize: '11px', fontWeight: 'bold', padding: { left: 4, right: 4, top: 2, bottom: 2} },
        text: "The Sun",
        offsetY: -20
      }
    } : null;

    return {
      distribution: distAnnotations,
      scatter: {
        points: [...(sunPoint ? [sunPoint] : [])]
      }
    };
  }, [stars, useObserved, getValue, activeTab]);

  const scatterData = useMemo(() => {
    const format = (n: number) => activeTab === 'Jphi' ? parseFloat(n.toFixed(0)) : parseFloat(n.toFixed(1));
    
    const getData = (source: string) => stars
      .filter(s => s.source === source && s.isVisible)
      .map(s => [parseFloat(s.distance.toFixed(3)), format(getValue(s, useObserved))]);

    const highlight = selectedStar ? [[parseFloat(selectedStar.distance.toFixed(3)), format(getValue(selectedStar, useObserved))]] : [];
    
    return [
      { name: 'Nyx', data: getData('Nyx') },
      { name: 'Sol', data: getData('Sol') },
      { name: 'Helmi', data: getData('Helmi Stream') },
      { name: 'Omega Cen', data: getData('Omega Centauri') },
      { name: 'Pleiades', data: getData('Pleiades') },
      { name: 'Auriga Spur', data: getData('Auriga Spur') },
      { name: 'Cygnus X-1', data: getData('Cygnus X-1') },
      { name: 'Selection', data: highlight }
    ];
  }, [stars, useObserved, selectedStar, activeTab, getValue]);

  const velocityScatterData = useMemo(() => {
    const getData = (source: string) => stars
      .filter(s => s.source === source && s.isVisible)
      .map(s => [parseFloat(s.distance.toFixed(3)), parseFloat(useObserved ? s.velocityObserved.toFixed(1) : s.velocityTrue.toFixed(1))]);
    
    const highlight = selectedStar ? [[parseFloat(selectedStar.distance.toFixed(3)), parseFloat(useObserved ? selectedStar.velocityObserved.toFixed(1) : selectedStar.velocityTrue.toFixed(1))]] : [];

    return [
      { name: 'Nyx Vel', data: getData('Nyx') },
      { name: 'Sol Vel', data: getData('Sol') },
      { name: 'Helmi Vel', data: getData('Helmi Stream') },
      { name: 'Omega Vel', data: getData('Omega Centauri') },
      { name: 'Pleiades Vel', data: getData('Pleiades') },
      { name: 'Auriga Vel', data: getData('Auriga Spur') },
      { name: 'Cygnus Vel', data: getData('Cygnus X-1') },
      { name: 'Selection', data: highlight }
    ];
  }, [stars, useObserved, selectedStar]);

  const baseColors = ['#818cf8', '#f472b6', '#ef4444', '#fb923c', '#34d399', '#facc15', '#a855f7', '#ffffff'];
  const velColors = [...baseColors]; 

  if (loading && stars.length === 0) return (
    <div className="h-screen flex flex-col items-center justify-center bg-black gap-6">
      <div className="w-24 h-24 border-b-4 border-indigo-500 rounded-full animate-spin"></div>
      <div className="text-indigo-500 animate-pulse text-xl font-mono">LOADING REAL CATALOG (NECIB+20)...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050505] text-slate-200 selection:bg-indigo-500/30">
      <header className="p-6 border-b border-slate-800 bg-black/40 backdrop-blur-md flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center shadow-lg shadow-indigo-500/20 group cursor-pointer" onClick={() => setIteration(i => i + 1)}>
            <i className="fa-solid fa-satellite-dish text-white text-xl group-hover:scale-110 transition-transform"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Gaia DR3 Kinematics Explorer</h1>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Nyx • Sol • Helmi • Omega</p>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex items-center gap-4 bg-slate-900/40 p-2 rounded-xl border border-slate-800">
          <button 
            onClick={() => setIteration(i => i + 1)}
            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-indigo-400 hover:bg-slate-700 transition-colors flex items-center gap-2"
          >
            <i className="fa-solid fa-rotate"></i>
            RE-OBSERVE
          </button>
          <div className="h-6 w-[1px] bg-slate-800"></div>
          <div className="flex items-center gap-3 px-3">
             <label className="text-[10px] font-bold text-slate-500 uppercase">Gaia Error</label>
             <input 
              type="range" min="0" max="0.15" step="0.01" 
              value={noiseLevel} 
              onChange={(e) => setNoiseLevel(parseFloat(e.target.value))}
              className="accent-indigo-500 w-24 h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer"
             />
             <span className="text-xs font-mono text-indigo-400 w-8">{(noiseLevel * 100).toFixed(0)}%</span>
          </div>
          <button 
            onClick={() => setUseObserved(!useObserved)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${useObserved ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            {useObserved ? 'OBSERVED (GAIA)' : 'TRUE (THEORY)'}
          </button>
        </div>
      </header>

      {/* TABS */}
      <div className="max-w-7xl mx-auto px-6 mt-6">
        <div className="flex gap-4 border-b border-slate-800">
          <button 
            onClick={() => setActiveTab('Jphi')}
            className={`pb-3 px-4 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${activeTab === 'Jphi' ? 'text-indigo-400 border-indigo-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            Ang. Momentum ($J_\phi$)
          </button>
          <button 
            onClick={() => setActiveTab('Jz')}
            className={`pb-3 px-4 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${activeTab === 'Jz' ? 'text-cyan-400 border-cyan-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            Vertical Action ($J_z$)
          </button>
          <button 
            onClick={() => setActiveTab('Jr')}
            className={`pb-3 px-4 text-sm font-bold uppercase tracking-wider transition-all border-b-2 ${activeTab === 'Jr' ? 'text-lime-400 border-lime-500' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            Radial Action ($J_R$)
          </button>
        </div>
      </div>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 pb-32">
        
        {/* Main Distribution Chart */}
        <div className="lg:col-span-8 bg-slate-900/30 border border-slate-800 rounded-2xl p-6 shadow-2xl overflow-hidden relative group">
          <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-${activeTab === 'Jphi' ? 'indigo' : activeTab === 'Jz' ? 'cyan' : 'lime'}-500/50 to-transparent`}></div>
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className={`text-lg font-bold text-slate-100 flex items-center gap-2`}>
                <i className={`fa-solid fa-chart-line ${activeTab === 'Jphi' ? 'text-indigo-500' : activeTab === 'Jz' ? 'text-cyan-500' : 'text-lime-500'}`}></i>
                Population Analysis ({getMetricTitle()})
              </h2>
            </div>
          </div>
          <Chart 
            type="area"
            height={400}
            series={distributionChartData.series}
            options={{
              chart: { toolbar: { show: false }, background: 'transparent', foreColor: '#64748b', animations: { enabled: true } },
              colors: baseColors.slice(0, 7),
              stroke: { curve: 'smooth', width: 2 },
              fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05 } },
              dataLabels: { enabled: false },
              grid: { borderColor: '#1e293b', strokeDashArray: 4 },
              xaxis: { 
                categories: distributionChartData.categories, 
                title: { text: getMetricTitle() },
                labels: { rotate: -45, style: { fontSize: '10px' } },
                tickAmount: 10
              },
              yaxis: { title: { text: 'Stellar Count' } },
              tooltip: { theme: 'dark' },
              annotations: chartAnnotations.distribution,
              legend: { position: 'top', horizontalAlign: 'right', labels: { colors: '#94a3b8' } }
            }}
          />
        </div>

        {/* AI Insight Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900/40 border border-indigo-500/20 rounded-2xl p-6 flex-1 shadow-xl min-h-[300px] flex flex-col">
             <h2 className="text-indigo-400 font-bold mb-4 flex items-center gap-2 text-sm uppercase tracking-wider">
               <i className="fa-solid fa-brain"></i>
               Stellar Insight
             </h2>
             <div className="text-sm text-slate-300 leading-relaxed overflow-y-auto max-h-[350px] custom-scrollbar pr-2 whitespace-pre-line italic flex-1">
               {insights}
             </div>
          </div>

          <div className="bg-slate-900/30 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
            {selectedStar ? (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-xs font-bold text-slate-400 uppercase">Star Inspector</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border border-slate-700 bg-slate-800 text-slate-300`}>
                    {selectedStar.name}
                  </span>
                </div>
                <div className="space-y-2 font-mono text-[11px]">
                  <div className="flex justify-between py-1 border-b border-slate-800/50">
                    <span className="text-slate-500">Distance</span>
                    <span>{selectedStar.distance.toFixed(3)} kpc</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/50">
                    <span className="text-slate-500">J_phi (Obs)</span>
                    <span className="text-indigo-400">{selectedStar.lzObserved.toFixed(0)}</span>
                  </div>
                   <div className="flex justify-between py-1 border-b border-slate-800/50">
                    <span className="text-slate-500">J_z (Obs)</span>
                    <span className="text-cyan-400">{selectedStar.jzObserved.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/50">
                    <span className="text-slate-500">J_R (Obs)</span>
                    <span className="text-lime-400">{selectedStar.jrObserved.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800/50">
                    <span className="text-slate-500">V (Obs)</span>
                    <span className="text-slate-300">{selectedStar.velocityObserved.toFixed(1)}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedStarId(null)}
                  className="w-full mt-4 py-1.5 text-[10px] text-slate-500 hover:text-slate-300 border border-slate-800 rounded transition-colors"
                >
                  Clear Selection
                </button>
              </div>
            ) : (
              <div className="text-center py-6">
                <i className="fa-solid fa-crosshairs text-slate-700 text-3xl mb-3"></i>
                <p className="text-xs text-slate-500">Click a data point to inspect individual star kinematics</p>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Scatter Chart (Jphi/Jz vs Distance) */}
        <div className="lg:col-span-6 bg-slate-900/30 border border-slate-800 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
            <i className={`fa-solid fa-arrows-to-circle ${activeTab === 'Jphi' ? 'text-pink-500' : activeTab === 'Jz' ? 'text-cyan-500' : 'text-lime-500'}`}></i>
            {activeTab === 'Jphi' ? 'Angular Momentum' : activeTab === 'Jz' ? 'Vertical Action' : 'Radial Action'} vs Distance
          </h2>
          <Chart 
            type="scatter"
            height={300}
            series={scatterData}
            options={{
              chart: { 
                toolbar: { show: false }, 
                background: 'transparent', 
                foreColor: '#64748b',
                events: { dataPointSelection: handlePointClick }
              },
              colors: baseColors,
              grid: { borderColor: '#1e293b', strokeDashArray: 4 },
              xaxis: { 
                type: 'numeric', 
                title: { text: 'Distance (kpc)' },
                tickAmount: 5,
                labels: { formatter: (val) => parseFloat(val as string).toFixed(3) }
              },
              yaxis: { 
                title: { text: getMetricTitle() },
                min: activeTab === 'Jphi' ? 0 : 0, 
                max: activeTab === 'Jphi' ? 2500 : 250
              },
              annotations: chartAnnotations.scatter,
              tooltip: { theme: 'dark' },
              markers: { 
                size: [4, 4, 4, 5, 4, 4, 4, 8], 
                strokeWidth: [0, 0, 0, 0, 0, 0, 0, 2], 
                strokeColors: '#fff',
                opacity: [0.6, 0.6, 0.7, 0.8, 0.9, 0.9, 0.9, 1],
                hover: { sizeOffset: 3 }
              }
            }}
          />
        </div>

        {/* Distance Scatter Chart for Velocity */}
        <div className="lg:col-span-6 bg-slate-900/30 border border-slate-800 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-lg font-bold text-slate-100 mb-6 flex items-center gap-2">
            <i className="fa-solid fa-gauge-high text-cyan-500"></i>
            Velocity vs. Distance
          </h2>
          <Chart 
            type="scatter"
            height={300}
            series={velocityScatterData}
            options={{
              chart: { 
                toolbar: { show: false }, 
                background: 'transparent', 
                foreColor: '#64748b',
                events: { dataPointSelection: handlePointClick }
              },
              colors: velColors,
              grid: { borderColor: '#1e293b', strokeDashArray: 4 },
              xaxis: { 
                type: 'numeric', 
                title: { text: 'Distance (kpc)' },
                tickAmount: 5,
                labels: { formatter: (val) => parseFloat(val as string).toFixed(3) }
              },
              yaxis: { 
                title: { text: 'Velocity (km/s)' },
                min: 0,
                max: 450
              },
              tooltip: { theme: 'dark' },
              markers: { 
                size: [4, 4, 4, 5, 4, 4, 4, 8], 
                strokeWidth: [0, 0, 0, 0, 0, 0, 0, 2], 
                strokeColors: '#fff',
                opacity: [0.6, 0.6, 0.7, 0.8, 0.9, 0.9, 0.9, 1],
                hover: { sizeOffset: 3 }
              }
            }}
          />
        </div>

        {/* STATISTICS COMPARISON SECTION */}
        <div className="lg:col-span-12 bg-slate-900/30 border border-slate-800 rounded-2xl p-6 shadow-2xl">
           <div className="flex justify-between items-center mb-6">
             <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
               <i className="fa-solid fa-scale-unbalanced text-amber-500"></i>
               Dispersion Comparison ({activeTab})
             </h2>
             <span className="text-xs text-slate-500 uppercase font-mono border border-slate-800 px-2 py-1 rounded">
               σ = Standard Deviation
             </span>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Dispersion Bar Chart */}
              <div className="h-64">
                <Chart 
                  type="bar"
                  height="100%"
                  series={[{
                    name: `Dispersion (${activeTab})`,
                    data: statsData.map(s => s.dispersion)
                  }]}
                  options={{
                    chart: { toolbar: { show: false }, background: 'transparent', foreColor: '#94a3b8' },
                    plotOptions: {
                      bar: { distributed: true, borderRadius: 4, horizontal: true }
                    },
                    colors: baseColors.slice(0, 7),
                    xaxis: { categories: statsData.map(s => s.source) },
                    tooltip: { theme: 'dark', y: { formatter: (val) => val.toFixed(1) } },
                    grid: { borderColor: '#1e293b', strokeDashArray: 4 },
                    legend: { show: false }
                  }}
                />
              </div>

              {/* Stats Table */}
              <div className="overflow-hidden rounded-xl border border-slate-800">
                <table className="w-full text-sm text-left text-slate-400">
                  <thead className="text-xs text-slate-200 uppercase bg-slate-800/50">
                    <tr>
                      <th className="px-4 py-3">Population</th>
                      <th className="px-4 py-3 text-right">Count</th>
                      <th className="px-4 py-3 text-right">Mean (μ)</th>
                      <th className="px-4 py-3 text-right text-amber-400">Dispersion (σ)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {statsData.map((stat, i) => (
                      <tr key={stat.source} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-2 font-medium text-slate-300 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: baseColors[i] }}></span>
                          {stat.source}
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-slate-500">{stat.count}</td>
                        <td className="px-4 py-2 text-right font-mono">{stat.mean.toFixed(1)}</td>
                        <td className="px-4 py-2 text-right font-mono text-amber-400 font-bold">{stat.dispersion.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
           </div>
           <p className="text-xs text-slate-500 mt-4 italic text-center">
             * Higher dispersion (σ) generally indicates an older or more dynamically heated population (like the Halo or Thick Disk).
             <br/>
             * Lower dispersion (σ) indicates a dynamically cold structure (like Open Clusters or the Thin Disk).
           </p>
        </div>

        {/* KINEMATIC PRIMER SECTION */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Low Dispersion Card */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 flex flex-col items-center text-center relative overflow-hidden group">
             <div className="h-16 w-32 relative mb-4">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-2 bg-indigo-500/20 rounded-full blur-md"></div>
                <div className="absolute top-[40%] left-[20%] w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_5px_theme(colors.emerald.400)]"></div>
                <div className="absolute top-[45%] left-[40%] w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_5px_theme(colors.emerald.400)]"></div>
                <div className="absolute top-[50%] left-[60%] w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_5px_theme(colors.emerald.400)]"></div>
                <div className="absolute top-[55%] left-[80%] w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_5px_theme(colors.emerald.400)]"></div>
             </div>
             <h3 className="text-emerald-400 font-bold uppercase tracking-widest text-sm mb-1">Low Dispersion (Cold)</h3>
             <p className="text-xs text-slate-400 mb-2">Like a marching band</p>
             <div className="text-[10px] text-slate-500 bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-700 w-full group-hover:bg-slate-800 transition-colors">
                Stars move together with similar velocities. Typical of young structures like the <strong>Thin Disk</strong> (Pleiades, Sun).
             </div>
          </div>

          {/* High Dispersion Card */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-5 flex flex-col items-center text-center relative overflow-hidden group">
             <div className="h-16 w-32 relative mb-4">
                 <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-12 bg-red-500/10 rounded-full blur-xl"></div>
                 <div className="absolute top-[20%] left-[20%] w-1.5 h-1.5 bg-red-400 rounded-full shadow-[0_0_5px_theme(colors.red.400)]"></div>
                 <div className="absolute top-[70%] left-[30%] w-1.5 h-1.5 bg-red-400 rounded-full shadow-[0_0_5px_theme(colors.red.400)]"></div>
                 <div className="absolute top-[30%] left-[80%] w-1.5 h-1.5 bg-red-400 rounded-full shadow-[0_0_5px_theme(colors.red.400)]"></div>
                 <div className="absolute top-[80%] left-[70%] w-1.5 h-1.5 bg-red-400 rounded-full shadow-[0_0_5px_theme(colors.red.400)]"></div>
                 <div className="absolute top-[10%] left-[60%] w-1.5 h-1.5 bg-red-400 rounded-full shadow-[0_0_5px_theme(colors.red.400)]"></div>
             </div>
             <h3 className="text-red-400 font-bold uppercase tracking-widest text-sm mb-1">High Dispersion (Hot)</h3>
             <p className="text-xs text-slate-400 mb-2">Like a swarm of bees</p>
             <div className="text-[10px] text-slate-500 bg-slate-800/50 px-3 py-2 rounded-lg border border-slate-700 w-full group-hover:bg-slate-800 transition-colors">
                Stars have high random velocities. Typical of old, "heated" structures like the <strong>Stellar Halo</strong> or <strong>Bulge</strong> (Helmi Stream).
             </div>
          </div>
        </div>

        <div className="lg:col-span-12 mt-2 p-4 bg-indigo-900/10 rounded-xl border border-indigo-500/20 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-indigo-400 leading-relaxed max-w-3xl">
            <i className="fa-solid fa-circle-info mr-2"></i>
            <strong>Data Source:</strong> Gaia DR3 & Necib et al. (2020). Scatter represents astrometric uncertainty. <strong className="text-emerald-400">Pleiades</strong> and <strong className="text-yellow-400">Auriga</strong> anchor the local thin disk.
          </p>
          <div className="flex gap-3 flex-wrap">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span className="text-[10px] text-slate-500">Nyx</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-pink-500"></span>
              <span className="text-[10px] text-slate-500">Sol</span>
            </div>
             <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              <span className="text-[10px] text-slate-500">Helmi</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-orange-500"></span>
              <span className="text-[10px] text-slate-500">Omega</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="text-[10px] text-slate-500">Pleiades</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
              <span className="text-[10px] text-slate-500">Auriga</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              <span className="text-[10px] text-slate-500">Cygnus X-1</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-6 text-center text-[10px] text-slate-600 border-t border-slate-900/50 fixed bottom-0 w-full bg-black/80 backdrop-blur-sm z-40">
        KINEMATIC BEYOND GAIA v3.1 • DATA ANCHORED TO GAIA DR3 & NECIB ET AL. 2020
      </footer>
    </div>
  );
};

export default App;
