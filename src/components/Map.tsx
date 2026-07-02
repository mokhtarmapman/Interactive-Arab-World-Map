/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { ArabCountry, ARAB_COUNTRIES } from '../types';
import { sounds } from '../utils/audio';
import { 
  ZoomIn, 
  ZoomOut, 
  RotateCcw, 
  Compass, 
  Globe2, 
  HelpCircle, 
  CheckCircle2, 
  XCircle,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MapProps {
  mode: 'explore' | 'identify_country' | 'guess_capital' | 'who_am_i';
  currentTargetId: string | null;
  completedIds: string[];
  wrongAttempts: string[];
  isAnswered: boolean;
  onCountryClick: (countryId: string) => void;
  selectedCountryId: string | null;
}

export default function Map({
  mode,
  currentTargetId,
  completedIds,
  wrongAttempts,
  isAnswered,
  onCountryClick,
  selectedCountryId,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
  
  // Map control states
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // GeoJSON data state
  const [geoData, setGeoData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  
  // Hovered country
  const [hoveredCountryId, setHoveredCountryId] = useState<string | null>(null);

  // Resize observer to handle responsiveness
  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({
          width: width || 800,
          height: height || 500,
        });
      }
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  // Fetch World GeoJSON with double-mirror fallback
  const fetchMapData = async () => {
    setIsLoading(true);
    setLoadError(null);
    
    // Stable URLs: 1. Johan's world geojson 2. datasets world geojson
    const urls = [
      'https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json',
      'https://raw.githubusercontent.com/datasets/geo-boundaries-world-110m/master/countries.geojson'
    ];

    for (const url of urls) {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        
        if (data && data.features) {
          setGeoData(data);
          setIsLoading(false);
          return;
        }
      } catch (err) {
        console.warn(`Failed to fetch from ${url}:`, err);
      }
    }

    setLoadError('عذراً، لم نتمكن من تحميل الخريطة التفاعلية. يمكنك اللعب باستخدام الخريطة التخطيطية والبطاقات أدناه!');
    setIsLoading(false);
  };

  useEffect(() => {
    fetchMapData();
  }, []);

  // D3 Projection and Path Generator
  // Center of Arab World: Longitude ~28 East, Latitude ~20 North
  const projection = useMemo(() => {
    const scaleFactor = Math.min(dimensions.width / 800, dimensions.height / 500);
    return geoMercator()
      .center([23, 16.5]) // Centered over Sudan/Egypt/Saudi Arabia
      .scale(320 * scaleFactor * zoom)
      .translate([dimensions.width / 2 + pan.x, dimensions.height / 2 + pan.y]);
  }, [dimensions, zoom, pan]);

  const pathGenerator = useMemo(() => {
    return geoPath().projection(projection);
  }, [projection]);

  // Dictionary of Arab country ISO codes for fast lookup
  const arabCountryIds = useMemo(() => new Set(ARAB_COUNTRIES.map(c => c.id)), []);

  // Process features to split into Arab countries and neighbors
  const { arabFeatures, neighboringFeatures } = useMemo(() => {
    if (!geoData || !geoData.features) return { arabFeatures: [], neighboringFeatures: [] };

    const arab: any[] = [];
    const neighbors: any[] = [];

    geoData.features.forEach((feature: any) => {
      // Robust ISO code lookup
      const id = (feature.id || feature.properties?.ISO_A3 || feature.properties?.iso_a3 || feature.properties?.ADM0_A3 || feature.properties?.iso3 || feature.properties?.code || '').toUpperCase();
      
      // Let's patch some specific country codes if they differ
      let mappedId = id;
      if (id === 'ESH') mappedId = 'MAR'; // Western Sahara represented with Morocco for simplicity of boundaries
      if (id === 'SDS') mappedId = 'SDN'; // South Sudan context
      if (id === 'ISR') mappedId = 'PSE'; // Handle Palestine/Israel geo representation appropriately
      
      if (arabCountryIds.has(mappedId)) {
        // Embed the mapped ID into the feature for easy retrieval
        feature.arabId = mappedId;
        arab.push(feature);
      } else {
        neighbors.push(feature);
      }
    });

    return { arabFeatures: arab, neighboringFeatures: neighbors };
  }, [geoData, arabCountryIds]);

  // Centroid helper to display flags/names on countries
  const countryPositions = useMemo(() => {
    const positions: { [key: string]: [number, number] } = {};
    arabFeatures.forEach((feature) => {
      try {
        const centroid = pathGenerator.centroid(feature);
        if (centroid && !isNaN(centroid[0]) && !isNaN(centroid[1])) {
          positions[feature.arabId] = [centroid[0], centroid[1]];
        }
      } catch (e) {
        // Fallback
      }
    });
    return positions;
  }, [arabFeatures, pathGenerator]);

  // Drag handlers for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    // Only pan on left click
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile panning
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    setIsDragging(true);
    const touch = e.touches[0];
    setDragStart({ x: touch.clientX - pan.x, y: touch.clientY - pan.y });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const touch = e.touches[0];
    setPan({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Reset view helper
  const handleReset = () => {
    sounds.playClick();
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Helper to color-code Arab countries
  const getCountryStyle = (countryId: string) => {
    const isSelected = selectedCountryId === countryId;
    const isCompleted = completedIds.includes(countryId);
    const isWrong = wrongAttempts.includes(countryId);
    const isHovered = hoveredCountryId === countryId;
    const isCurrentTarget = currentTargetId === countryId;

    // Explore Mode Styles
    if (mode === 'explore') {
      if (isSelected) {
        return {
          fill: '#1A1A1A', // Rich Dark Charcoal
          stroke: '#C45B2D', // Coral highlight
          strokeWidth: 2,
          filter: 'drop-shadow(0 4px 10px rgba(26, 26, 26, 0.3))'
        };
      }
      if (isHovered) {
        return {
          fill: '#F2A852', // Sunset Amber
          stroke: '#C45B2D', // Coral highlight
          strokeWidth: 1.5,
          cursor: 'pointer'
        };
      }
      return {
        fill: '#E5E0CE', // Beautiful light desert canvas
        stroke: '#B8B29D', // Subtle grey border
        strokeWidth: 1,
        cursor: 'pointer'
      };
    }

    // Gaming Mode Styles (Identify, Guess Capital, Who Am I)
    if (isCompleted) {
      return {
        fill: '#C45B2D', // Signature Coral/Terracotta
        stroke: '#FAF8F3', // Light cream border
        strokeWidth: 1.5,
        opacity: 0.95
      };
    }

    if (isWrong) {
      return {
        fill: '#EAD2CD', // Soft rose clay
        stroke: '#C45B2D', // Coral outline
        strokeWidth: 1.5,
      };
    }

    if (isAnswered && isCurrentTarget) {
      // Just answered correctly - success state
      return {
        fill: '#1A1A1A', // Active dark color
        stroke: '#F2A852', // Sunset gold outline
        strokeWidth: 2,
      };
    }

    if (isHovered) {
      return {
        fill: '#F2A852', // Sunset gold
        stroke: '#1A1A1A', // Dark charcoal outline
        strokeWidth: 1.8,
        cursor: 'pointer'
      };
    }

    // Unanswered/normal challenge country
    return {
      fill: '#E5E0CE', // Normal desert canvas
      stroke: '#B8B29D',
      strokeWidth: 1,
      cursor: 'pointer'
    };
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[500px] bg-slate-50 rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
        <div className="relative mb-6">
          <Globe2 className="w-16 h-16 text-emerald-500 animate-spin" style={{ animationDuration: '6s' }} />
          <Compass className="w-8 h-8 text-amber-500 absolute -bottom-1 -right-1 animate-bounce" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">جاري تجهيز خريطة الوطن العربي...</h3>
        <p className="text-slate-500 max-w-sm text-sm">نحن نقوم برسم الحدود والبحار والتفاصيل الجغرافية بدقة لمساعدتك على التعلم والاستكشاف.</p>
        <div className="mt-6 flex gap-2 items-center text-xs text-slate-400">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>هل تعلم؟ تبلغ مساحة الوطن العربي حوالي 14 مليون كيلومتر مربع!</span>
        </div>
      </div>
    );
  }

  // Fallback interface in case raw GeoJSON fails to fetch
  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center h-[500px] bg-amber-50/50 rounded-2xl border border-amber-200 p-8 text-center">
        <XCircle className="w-16 h-16 text-amber-500 mb-4" />
        <h3 className="text-lg font-bold text-amber-800 mb-2">تعذر تشغيل الخريطة الديناميكية</h3>
        <p className="text-slate-600 max-w-md text-sm mb-6 leading-relaxed">
          {loadError}
          <br />
          <span className="text-xs text-slate-400 mt-2 block">(الرجاء التحقق من اتصالك بالإنترنت)</span>
        </p>
        
        <button 
          onClick={fetchMapData}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2.5 rounded-xl shadow-md transition-colors text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          <span>إعادة المحاولة الآن</span>
        </button>

        {/* Simplified schematic grid fallback */}
        <div className="mt-8 w-full max-w-2xl bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <p className="text-xs font-bold text-slate-500 mb-3">اختر الدولة من هذه القائمة السريعة للعب والتفاعل:</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {ARAB_COUNTRIES.map((c) => {
              const isCompleted = completedIds.includes(c.id);
              const isWrong = wrongAttempts.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    sounds.playClick();
                    onCountryClick(c.id);
                  }}
                  className={`p-2 rounded-lg border text-xs font-medium transition-all flex flex-col items-center gap-1 ${
                    isCompleted 
                      ? 'bg-green-100 border-green-300 text-green-800' 
                      : isWrong 
                        ? 'bg-red-100 border-red-300 text-red-800 animate-shake' 
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-lg">{c.flag}</span>
                  <span className="truncate max-w-full">{c.nameAr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[500px] bg-[#FAF8F3] rounded-[40px] border-2 border-black/5 shadow-sm overflow-hidden select-none">
      {/* Background Graticule/Ocean pattern overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>

      {/* Map SVG container with dragging / pan events */}
      <div 
        ref={containerRef}
        className={`w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <svg 
          width="100%" 
          height="100%" 
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          className="transition-transform duration-75 ease-out"
        >
          {/* 1. Neighboring Countries Underlay (Neutral) */}
          <g id="neighbor-countries">
            {neighboringFeatures.map((feature: any, idx: number) => {
              const path = pathGenerator(feature);
              if (!path) return null;
              return (
                <path
                  key={`neighbor-${idx}`}
                  d={path}
                  fill="#D9D4C7" // Warm sand grey
                  stroke="#C4BFA8" // Delicate border
                  strokeWidth={0.5}
                />
              );
            })}
          </g>

          {/* 2. Interactive Arab Countries */}
          <g id="arab-countries">
            {arabFeatures.map((feature: any) => {
              const countryId = feature.arabId;
              const path = pathGenerator(feature);
              if (!path) return null;

              const style = getCountryStyle(countryId);
              const info = ARAB_COUNTRIES.find(c => c.id === countryId);

              return (
                <path
                  key={countryId}
                  d={path}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={style.strokeWidth}
                  className="transition-all duration-200"
                  style={{ 
                    filter: style.filter,
                    cursor: style.cursor 
                  }}
                  onMouseEnter={() => {
                    setHoveredCountryId(countryId);
                    if (mode === 'explore') {
                      sounds.playClick();
                    }
                  }}
                  onMouseLeave={() => setHoveredCountryId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    sounds.playClick();
                    onCountryClick(countryId);
                  }}
                />
              );
            })}
          </g>

          {/* 3. Country Markers & Centroids (Flags or Labels) */}
          <g id="country-labels" className="pointer-events-none">
            {ARAB_COUNTRIES.map((country) => {
              const pos = countryPositions[country.id];
              if (!pos) return null;

              const isCompleted = completedIds.includes(country.id);
              const isSelected = selectedCountryId === country.id;
              const isHovered = hoveredCountryId === country.id;
              
              // We show label if the country is completed, hovered, or selected
              const showLabel = isCompleted || isSelected || isHovered || (mode === 'explore');
              
              return (
                <g key={`marker-${country.id}`} transform={`translate(${pos[0]}, ${pos[1]})`}>
                  {/* Flag Icon */}
                  <motion.g
                    initial={{ scale: 0 }}
                    animate={{ scale: showLabel ? 1 : 0.65 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  >
                    <circle 
                      r={showLabel ? 11 : 7} 
                      fill="white" 
                      stroke={isSelected ? '#C45B2D' : '#94A3B8'} 
                      strokeWidth={1}
                      className="shadow-sm"
                    />
                    <text 
                      textAnchor="middle" 
                      dominantBaseline="central" 
                      fontSize={showLabel ? "11" : "8"}
                      className="select-none"
                    >
                      {country.flag}
                    </text>
                  </motion.g>

                  {/* Text label underneath */}
                  {showLabel && (
                    <g transform="translate(0, 22)">
                      <rect
                        x={-country.nameAr.length * 5 - 8}
                        y={-8}
                        width={country.nameAr.length * 10 + 16}
                        height={16}
                        rx={4}
                        fill="#FAF8F3"
                        stroke={isSelected ? '#C45B2D' : '#C4BFA8'}
                        strokeWidth={1}
                        opacity={0.95}
                        className="shadow-sm"
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="9"
                        fontWeight="600"
                        fill="#1A1A1A"
                        className="font-serif select-none"
                      >
                        {country.nameAr}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Floating Instructions/Compass Panel */}
      <div className="absolute top-4 right-4 bg-[#FAF8F3]/95 backdrop-blur-sm border border-black/5 rounded-2xl px-4 py-2.5 shadow-md flex items-center gap-2.5 pointer-events-none">
        <Compass className="w-5 h-5 text-[#C45B2D] animate-pulse-subtle" />
        <div className="text-right">
          <p className="text-[10px] text-black/50 font-bold uppercase tracking-wider font-sans leading-none mb-1">الخريطة التفاعلية</p>
          <p className="text-xs text-[#1A1A1A] font-serif leading-none">اضغط واسحب للتحريك والتكبير</p>
        </div>
      </div>

      {/* Floating Map Controls (Zoom In, Zoom Out, Reset) */}
      <div className="absolute bottom-6 right-6 flex flex-col gap-2">
        <button
          onClick={() => {
            sounds.playClick();
            setZoom(z => Math.min(z + 0.3, 5));
          }}
          className="w-10 h-10 bg-[#FAF8F3] hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] rounded-full border border-black/10 flex items-center justify-center transition-colors shadow-sm font-black text-lg"
          title="تكبير"
        >
          +
        </button>
        <button
          onClick={() => {
            sounds.playClick();
            setZoom(z => Math.max(z - 0.3, 0.8));
          }}
          className="w-10 h-10 bg-[#FAF8F3] hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] rounded-full border border-black/10 flex items-center justify-center transition-colors shadow-sm font-black text-lg"
          title="تصغير"
        >
          −
        </button>
        <button
          onClick={handleReset}
          className="w-10 h-10 bg-[#FAF8F3] hover:bg-[#1A1A1A] hover:text-white text-[#1A1A1A] rounded-full border border-black/10 flex items-center justify-center transition-colors shadow-sm text-xs font-bold"
          title="إعادة ضبط"
        >
          ⟲
        </button>
      </div>

      {/* Live Tooltip for hovered countries */}
      <AnimatePresence>
        {hoveredCountryId && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-4 left-4 bg-slate-900/95 backdrop-blur-sm text-white rounded-xl p-3 shadow-xl border border-slate-800 text-right min-w-[150px] pointer-events-none"
          >
            {(() => {
              const country = ARAB_COUNTRIES.find(c => c.id === hoveredCountryId);
              if (!country) return null;
              return (
                <>
                  <div className="flex items-center gap-2 mb-1 justify-end">
                    <span className="text-sm font-bold">{country.nameAr}</span>
                    <span className="text-lg">{country.flag}</span>
                  </div>
                  <p className="text-[10px] text-slate-400">العاصمة: <span className="text-emerald-400 font-bold">{country.capitalAr}</span></p>
                  <p className="text-[9px] text-slate-500 mt-0.5">{country.regionAr}</p>
                </>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
