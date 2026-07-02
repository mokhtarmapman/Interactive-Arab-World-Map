/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { ARAB_COUNTRIES, ArabCountry, GameMode, Difficulty } from './types';
import Map from './components/Map';
import CountryFacts from './components/CountryFacts';
import { sounds } from './utils/audio';
import { 
  Compass, 
  BookOpen, 
  Trophy, 
  Target, 
  HelpCircle, 
  Sparkles, 
  RefreshCw, 
  Volume2, 
  VolumeX, 
  Award, 
  Flame, 
  MapPin, 
  Check, 
  X, 
  ArrowRight, 
  Smile,
  Star,
  Zap,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [mode, setMode] = useState<GameMode>('explore');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [highestStreak, setHighestStreak] = useState(0);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [currentTargetId, setCurrentTargetId] = useState<string | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<string[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  // Quiz progression state
  const [quizList, setQuizList] = useState<string[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);

  // Capital Quiz specific states
  const [capitalOptions, setCapitalOptions] = useState<string[]>([]);
  const [capitalQuizStep, setCapitalQuizStep] = useState<'guess_text' | 'locate_map'>('guess_text');
  const [guessedCapital, setGuessedCapital] = useState<string | null>(null);

  // Show Game Complete Dialog
  const [showVictory, setShowVictory] = useState(false);

  // Sound toggle helper
  const toggleMute = () => {
    const status = sounds.toggleMute();
    setIsMuted(status);
  };

  // Start / Reset a game round
  const startNewGame = (selectedMode: GameMode) => {
    const shuffled = [...ARAB_COUNTRIES]
      .map(c => c.id)
      .sort(() => Math.random() - 0.5);
    
    setQuizList(shuffled);
    setCurrentQuizIndex(0);
    setCompletedIds([]);
    setWrongAttempts([]);
    setIsAnswered(false);
    setStreak(0);
    setGuessedCapital(null);
    setCapitalQuizStep('guess_text');
    setSelectedCountryId(null);
    setShowVictory(false);
    
    if (selectedMode !== 'explore') {
      const firstTargetId = shuffled[0];
      setCurrentTargetId(firstTargetId);
      
      // If it's capital guessing, generate multiple choice options immediately
      if (selectedMode === 'guess_capital') {
        generateCapitalOptions(firstTargetId);
      }
    } else {
      setCurrentTargetId(null);
      // Select first country by default in Explore mode to populate details
      setSelectedCountryId('EGY');
    }
  };

  // Generate 4 capital options (1 correct, 3 distractors)
  const generateCapitalOptions = (countryId: string) => {
    const country = ARAB_COUNTRIES.find(c => c.id === countryId);
    if (!country) return;

    const correctCapital = country.capitalAr;
    const otherCapitals = ARAB_COUNTRIES
      .filter(c => c.id !== countryId)
      .map(c => c.capitalAr)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    const options = [correctCapital, ...otherCapitals].sort(() => Math.random() - 0.5);
    setCapitalOptions(options);
  };

  // Handle Mode Change
  const handleModeChange = (newMode: GameMode) => {
    sounds.playClick();
    setMode(newMode);
    startNewGame(newMode);
  };

  // Initialize with Explore Mode
  useEffect(() => {
    startNewGame('explore');
  }, []);

  // Current active country details helper
  const currentCountry = useMemo(() => {
    if (selectedCountryId) {
      return ARAB_COUNTRIES.find(c => c.id === selectedCountryId) || null;
    }
    if (currentTargetId) {
      return ARAB_COUNTRIES.find(c => c.id === currentTargetId) || null;
    }
    return null;
  }, [selectedCountryId, currentTargetId]);

  // Current target country details for questions
  const currentTargetCountry = useMemo(() => {
    if (!currentTargetId) return null;
    return ARAB_COUNTRIES.find(c => c.id === currentTargetId) || null;
  }, [currentTargetId]);

  // Handle Clicking a Country on the Map (or the list fallback)
  const handleCountryClick = (countryId: string) => {
    setSelectedCountryId(countryId);

    // 1. Explore Mode
    if (mode === 'explore') {
      return;
    }

    // 2. Already Answered State (Waiting for next)
    if (isAnswered) {
      return;
    }

    // 3. Guess Capital Mode - must guess capital text first
    if (mode === 'guess_capital' && capitalQuizStep === 'guess_text') {
      // In text mode, clicking the map is blocked until they answer the capital text quiz
      return;
    }

    // Check click matching
    if (countryId === currentTargetId) {
      // Correct Match!
      handleCorrectMatch();
    } else {
      // Wrong Match!
      handleWrongMatch(countryId);
    }
  };

  // Handle correct selection
  const handleCorrectMatch = () => {
    sounds.playSuccess();
    setIsAnswered(true);
    
    const newStreak = streak + 1;
    setStreak(newStreak);
    if (newStreak > highestStreak) {
      setHighestStreak(newStreak);
    }

    // Score calculations
    let points = 10;
    if (mode === 'guess_capital') points = 25; // 15 text + 10 map locator
    if (mode === 'who_am_i') points = 20; // riddles are harder
    
    // Streak bonus
    if (newStreak >= 3) {
      points += 5;
    }
    setScore(prev => prev + points);

    // Track completed country ID
    if (currentTargetId && !completedIds.includes(currentTargetId)) {
      setCompletedIds(prev => [...prev, currentTargetId]);
    }
  };

  // Handle incorrect selection
  const handleWrongMatch = (clickedId: string) => {
    sounds.playFailure();
    setStreak(0);
    if (!wrongAttempts.includes(clickedId)) {
      setWrongAttempts(prev => [...prev, clickedId]);
    }
  };

  // Capital Guessing Button Handler
  const handleCapitalGuess = (capitalName: string) => {
    sounds.playClick();
    setGuessedCapital(capitalName);
    
    const correctCapital = currentTargetCountry?.capitalAr;
    if (capitalName === correctCapital) {
      sounds.playSuccess();
      setCapitalQuizStep('locate_map');
      setWrongAttempts([]); // Reset wrong attempts for map step
    } else {
      sounds.playFailure();
      setStreak(0);
      // Give them a penalty or log wrong attempt
      if (!wrongAttempts.includes(capitalName)) {
        setWrongAttempts(prev => [...prev, capitalName]);
      }
    }
  };

  // Progress to Next Question
  const handleNextQuestion = () => {
    sounds.playClick();
    
    const nextIndex = currentQuizIndex + 1;
    
    // If we finished all 22 countries, or reached 10 questions (custom session limit)
    if (nextIndex >= Math.min(quizList.length, 10)) {
      sounds.playVictory();
      setShowVictory(true);
      return;
    }

    // Load next question
    setCurrentQuizIndex(nextIndex);
    const nextTargetId = quizList[nextIndex];
    setCurrentTargetId(nextTargetId);
    setWrongAttempts([]);
    setIsAnswered(false);
    setGuessedCapital(null);
    setCapitalQuizStep('guess_text');
    setSelectedCountryId(null);

    if (mode === 'guess_capital') {
      generateCapitalOptions(nextTargetId);
    }
  };

  // Skip / Get Help Helper
  const handleRevealAnswer = () => {
    sounds.playClick();
    if (!currentTargetId) return;
    
    // Automatically flag as answered without score, just to show where it is
    setIsAnswered(true);
    setStreak(0);
    setSelectedCountryId(currentTargetId);
  };

  // Generating Custom Riddle for 'Who Am I' mode
  const currentRiddle = useMemo(() => {
    if (mode !== 'who_am_i' || !currentTargetCountry) return '';
    
    // Build a dynamic educational riddle based on our metadata and difficulty
    const country = currentTargetCountry;
    
    if (difficulty === 'easy') {
      return `أنا دولة عربية عاصمتي هي "${country.capitalAr}". ${country.factAr.replace(country.nameAr, 'دُولتي')}`;
    }
    if (difficulty === 'medium') {
      return `أنا بلد عاصمتي هي مَدينة "${country.capitalAr}" وأقع في منطقة "${country.regionAr}"... فمن أكون؟`;
    }
    // Hard difficulty: Pure riddle without direct capital name
    return `فزورة جغرافية: أنا دَولة عربية تقع في منطقة "${country.regionAr}". ميزتي الكبرى هي: ${country.factAr.replace(country.nameAr, 'أنا')}. هل يمكنك تحديدي على الخريطة؟`;
  }, [mode, currentTargetCountry, difficulty]);

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF8F3] font-serif text-right text-[#1A1A1A] flex flex-col justify-between">
      
      {/* HEADER SECTION */}
      <header className="bg-[#FAF8F3] border-b border-black/5 sticky top-0 z-50 px-4 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="bg-[#C45B2D] p-2.5 rounded-2xl text-white shadow-sm">
              <Compass className="w-6 h-6 animate-pulse-subtle" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-[#1A1A1A] flex items-center gap-1.5">
                <span>أطلس <span className="italic text-[#C45B2D]">العرب</span></span>
                <Sparkles className="w-4 h-4 text-[#F2A852] animate-bounce" />
              </h1>
              <p className="text-[10px] text-black/50 font-bold uppercase tracking-widest font-sans mt-0.5">Interactive Geography • Level 04</p>
            </div>
          </div>

          {/* Global Controls Panel */}
          <div className="flex items-center gap-2">
            
            {/* Score & Achievements Banner */}
            <div className="bg-[#F0EDE4] border border-black/5 rounded-xl px-4 py-1.5 flex items-center gap-3 shadow-sm">
              <div className="text-center">
                <span className="text-[9px] font-sans font-bold text-black/40 block leading-none mb-0.5">النقاط</span>
                <span className="text-sm font-bold text-[#C45B2D] leading-none">{score} ⭐</span>
              </div>
              <div className="w-px h-6 bg-black/10"></div>
              <div className="text-center">
                <span className="text-[9px] font-sans font-bold text-black/40 block leading-none mb-0.5">أعلى سلسلة</span>
                <span className="text-sm font-bold text-[#F2A852] leading-none flex items-center gap-0.5 justify-center">
                  <span>{highestStreak}</span>
                  <Flame className="w-3.5 h-3.5 text-[#C45B2D]" />
                </span>
              </div>
            </div>

            {/* Mute Button */}
            <button
              onClick={toggleMute}
              className={`p-2.5 rounded-xl border transition-all ${
                isMuted 
                  ? 'bg-red-50 border-red-200 text-red-500 hover:bg-red-100' 
                  : 'bg-[#F0EDE4] border-black/5 text-[#1A1A1A] hover:bg-black hover:text-white'
              }`}
              title={isMuted ? "تفعيل الأصوات" : "كتم الأصوات"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            
          </div>

        </div>
      </header>

      {/* MAIN GAME DASHBOARD (Bento Grid) */}
      <main className="max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Left/Center Area: Map Canvas (2/3 Grid) */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          
          {/* Main Map Box */}
          <div className="bg-[#FAF8F3] rounded-[32px] border-2 border-black/5 shadow-sm p-5 relative flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4 border-b border-black/5 pb-3">
              <div className="flex items-center gap-2 text-black/60">
                <BookOpen className="w-4 h-4 text-[#C45B2D]" />
                <span className="text-xs font-serif font-bold">انقر فوق أي دولة لتحديد موقعها ومعرفة أسرارها</span>
              </div>
              
              {/* Completed counter indicator */}
              {mode !== 'explore' && (
                <div className="text-xs font-serif font-bold text-[#1A1A1A] bg-[#F0EDE4] border border-black/10 px-3.5 py-1 rounded-full shadow-sm">
                  تم تحديد: {completedIds.length} من {Math.min(quizList.length, 10)}
                </div>
              )}
            </div>

            {/* Render D3 SVG Map */}
            <div className="flex-1 min-h-[400px]">
              <Map
                mode={mode}
                currentTargetId={currentTargetId}
                completedIds={completedIds}
                wrongAttempts={wrongAttempts}
                isAnswered={isAnswered}
                onCountryClick={handleCountryClick}
                selectedCountryId={selectedCountryId}
              />
            </div>
          </div>
          
        </div>

        {/* Right Area: Control Center & Game Cards (1/3 Grid) */}
        <div className="flex flex-col gap-4">
          
          {/* Bento Block 1: Game Modes Tabs */}
          <div className="bg-[#FAF8F3] rounded-[32px] border-2 border-black/5 shadow-sm p-4 flex flex-col gap-3">
            <span className="text-[10px] font-sans font-bold text-black/40 uppercase tracking-widest px-1">اختر نظام التعليم واللعب:</span>
            
            <div className="grid grid-cols-2 gap-2">
              {/* Tab: Explore */}
              <button
                onClick={() => handleModeChange('explore')}
                className={`py-3 px-3 rounded-xl border text-xs font-serif font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mode === 'explore'
                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-sm'
                    : 'bg-[#F0EDE4] border-black/5 text-[#1A1A1A] hover:bg-black hover:text-white'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>استكشاف الخريطة</span>
              </button>

              {/* Tab: Identify Country */}
              <button
                onClick={() => handleModeChange('identify_country')}
                className={`py-3 px-3 rounded-xl border text-xs font-serif font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mode === 'identify_country'
                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-sm'
                    : 'bg-[#F0EDE4] border-black/5 text-[#1A1A1A] hover:bg-black hover:text-white'
                }`}
              >
                <Target className="w-4 h-4" />
                <span>تحديد الدول</span>
              </button>

              {/* Tab: Guess Capital */}
              <button
                onClick={() => handleModeChange('guess_capital')}
                className={`py-3 px-3 rounded-xl border text-xs font-serif font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mode === 'guess_capital'
                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-sm'
                    : 'bg-[#F0EDE4] border-black/5 text-[#1A1A1A] hover:bg-black hover:text-white'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>تخمين العاصمة</span>
              </button>

              {/* Tab: Who am I riddle */}
              <button
                onClick={() => handleModeChange('who_am_i')}
                className={`py-3 px-3 rounded-xl border text-xs font-serif font-bold transition-all flex items-center justify-center gap-1.5 ${
                  mode === 'who_am_i'
                    ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-sm'
                    : 'bg-[#F0EDE4] border-black/5 text-[#1A1A1A] hover:bg-black hover:text-white'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>من أكون؟ (فوازير)</span>
              </button>
            </div>
          </div>

          {/* Bento Block 2: Active Challenge & Action Center */}
          <AnimatePresence mode="wait">
            
            {/* 1. EXPLORE MODE ACTIVE DETAILS */}
            {mode === 'explore' && (
              <motion.div
                key="explore-panel"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col gap-3"
              >
                {currentCountry ? (
                  <CountryFacts country={currentCountry} />
                ) : (
                  <div className="bg-[#FAF8F3] rounded-[32px] border-2 border-black/5 shadow-sm p-8 text-center text-[#1A1A1A]/70">
                    <Compass className="w-12 h-12 text-[#C45B2D]/40 mx-auto mb-3" />
                    <p className="text-sm font-serif font-bold leading-relaxed">اضغط على أي دولة في الخريطة للتعرف على عاصمتها وحقائق رائعة وأسرار عنها!</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* 2. GAME MODES (IDENTIFY, CAPITAL, RIDDLE) INTERFACES */}
            {mode !== 'explore' && currentTargetCountry && (
              <motion.div
                key="challenge-panel"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col gap-4"
              >
                {/* Challenge Prompt Box */}
                <div className="bg-[#FAF8F3] rounded-[32px] border-2 border-black/5 shadow-sm p-6 relative overflow-hidden flex flex-col gap-4">
                  
                  {/* Top streak and level pill */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 bg-[#F0EDE4] text-[#C45B2D] px-3 py-1 rounded-lg border border-black/5">
                      <Flame className="w-3.5 h-3.5 fill-[#C45B2D] text-[#C45B2D]" />
                      <span className="text-[10px] font-serif font-bold">السلسلة: {streak}</span>
                    </div>

                    {mode === 'who_am_i' && (
                      <div className="flex gap-1">
                        <button 
                          onClick={() => { sounds.playClick(); setDifficulty('easy'); }}
                          className={`px-2.5 py-0.5 rounded-md text-[9px] font-serif font-bold border transition-all ${difficulty === 'easy' ? 'bg-[#C45B2D] border-[#C45B2D] text-white' : 'bg-[#F0EDE4] border-black/5 text-black/50'}`}
                        >سهل</button>
                        <button 
                          onClick={() => { sounds.playClick(); setDifficulty('medium'); }}
                          className={`px-2.5 py-0.5 rounded-md text-[9px] font-serif font-bold border transition-all ${difficulty === 'medium' ? 'bg-[#C45B2D] border-[#C45B2D] text-white' : 'bg-[#F0EDE4] border-black/5 text-black/50'}`}
                        >متوسط</button>
                        <button 
                          onClick={() => { sounds.playClick(); setDifficulty('hard'); }}
                          className={`px-2.5 py-0.5 rounded-md text-[9px] font-serif font-bold border transition-all ${difficulty === 'hard' ? 'bg-[#C45B2D] border-[#C45B2D] text-white' : 'bg-[#F0EDE4] border-black/5 text-black/50'}`}
                        >صعب</button>
                      </div>
                    )}
                  </div>

                  {/* QUESTION RENDERING BY MODE */}
                  
                  {/* Mode: Identify Country */}
                  {mode === 'identify_country' && (
                    <div className="text-center py-4 flex flex-col items-center gap-2">
                      <span className="text-xs font-serif font-bold text-black/40">تحدي تحديد الدول:</span>
                      <h3 className="text-xl font-serif font-bold text-[#1A1A1A] leading-tight">
                        أين تقع <span className="text-[#C45B2D] underline decoration-wavy decoration-[#F2A852]">{currentTargetCountry.nameAr}</span> ؟ 🗺️
                      </h3>
                      <p className="text-[10px] text-black/40 font-serif font-bold mt-1">ابحث عنها وانقر عليها على الخريطة مباشرة</p>
                    </div>
                  )}

                  {/* Mode: Who am I */}
                  {mode === 'who_am_i' && (
                    <div className="flex flex-col gap-2.5">
                      <span className="text-xs font-serif font-bold text-black/40 flex items-center gap-1 justify-end">
                        <span>لغز "من أكون؟":</span>
                        <HelpCircle className="w-3.5 h-3.5 text-[#C45B2D]" />
                      </span>
                      <div className="bg-[#F0EDE4] border border-black/5 p-4 rounded-xl text-xs text-[#2D2D2D] leading-relaxed font-serif font-bold text-justify">
                        {currentRiddle}
                      </div>
                    </div>
                  )}

                  {/* Mode: Guess Capital */}
                  {mode === 'guess_capital' && (
                    <div className="flex flex-col gap-3">
                      <div className="text-center pb-2 border-b border-black/5">
                        <span className="text-xs font-serif font-bold text-black/40">تخمين عاصمة الدولة أولاً:</span>
                        <h3 className="text-lg font-serif font-bold text-[#1A1A1A] mt-1">
                          ما هي عاصمة <span className="text-[#C45B2D]">{currentTargetCountry.nameAr}</span> ؟ {currentTargetCountry.flag}
                        </h3>
                      </div>

                      {capitalQuizStep === 'guess_text' ? (
                        /* Text buttons for capitals */
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          {capitalOptions.map((option, idx) => {
                            const isGuessed = guessedCapital === option;
                            const isCorrect = option === currentTargetCountry.capitalAr;
                            let btnStyle = 'bg-[#F0EDE4] border-black/5 text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white';
                            
                            if (guessedCapital) {
                              if (isCorrect) {
                                btnStyle = 'bg-[#1A1A1A] border-[#1A1A1A] text-white shadow-sm';
                              } else if (isGuessed) {
                                btnStyle = 'bg-red-500 border-red-500 text-white animate-shake';
                              } else {
                                btnStyle = 'bg-[#F0EDE4]/40 border-black/5 text-black/20 pointer-events-none';
                              }
                            }

                            return (
                              <button
                                key={`capital-opt-${idx}`}
                                onClick={() => handleCapitalGuess(option)}
                                disabled={!!guessedCapital}
                                className={`py-2.5 px-3 rounded-xl border text-xs font-serif font-bold transition-all ${btnStyle}`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        /* Locating Step on Map */
                        <div className="text-center bg-[#FAF8F3] border-r-4 border-[#C45B2D] border-y border-l border-black/5 p-3.5 rounded-xl animate-pulse-subtle">
                          <CheckCircle2 className="w-5 h-5 text-[#C45B2D] mx-auto mb-1" />
                          <p className="text-xs text-[#C45B2D] font-serif font-bold">إجابة صحيحة!</p>
                          <p className="text-[10px] text-black/50 font-serif font-bold mt-0.5">الآن، انقر على موقع {currentTargetCountry.nameAr} على الخريطة لتأكيد الإجابة!</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* GAME ACTIONS CARD (SUCCESS / FAILURE / HELP) */}
                  <div className="border-t border-black/5 pt-3">
                    
                    {/* State 1: Answered Correctly (Success Box) */}
                    {isAnswered ? (
                      <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex flex-col gap-3"
                      >
                        <div className="bg-[#FAF8F3] border-r-4 border-[#C45B2D] border-y border-l border-black/5 p-4 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="bg-[#C45B2D] text-white p-1 rounded-full">
                              <Check className="w-4 h-4" />
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-serif font-bold text-[#C45B2D] leading-none">مذهل! إجابة صحيحة</p>
                              <p className="text-[10px] text-black/40 font-serif font-bold mt-1">لقد حددت موقع {currentTargetCountry.nameAr} بنجاح</p>
                            </div>
                          </div>
                          <span className="text-lg">{currentTargetCountry.flag}</span>
                        </div>

                        {/* Facts underlay to read once identified */}
                        <CountryFacts country={currentTargetCountry} />

                        {/* Continue Button */}
                        <button
                          onClick={handleNextQuestion}
                          className="w-full py-3 bg-[#C45B2D] hover:bg-[#1A1A1A] text-white font-serif font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-1.5 animate-bounce"
                          style={{ animationDuration: '3s' }}
                        >
                          <span>الدولة التالية في التحدي</span>
                          <ArrowRight className="w-4 h-4 transform rotate-180" />
                        </button>
                      </motion.div>
                    ) : (
                      /* State 2: Waiting for Answer (Provide hints or skip) */
                      <div className="flex items-center gap-2">
                        {/* Help Hint */}
                        {wrongAttempts.length > 0 && (
                          <div className="flex-1 bg-[#FAF8F3] text-black/70 p-3 rounded-xl border border-black/5 text-[10px] font-serif font-bold leading-relaxed">
                            💡 تلميح: تقع هذه الدولة في منطقة "{currentTargetCountry.regionAr}". جرب البحث هناك!
                          </div>
                        )}
                        
                        {/* Reveal/Skip Button */}
                        <button
                          onClick={handleRevealAnswer}
                          className="px-4 py-2.5 bg-[#F0EDE4] hover:bg-black/5 border border-black/10 text-black/60 font-serif font-bold rounded-xl text-xs transition-colors whitespace-nowrap"
                        >
                          تخطي ومساعدة 🗺️
                        </button>
                      </div>
                    )}

                  </div>

                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </main>

      {/* VICTORY DIALOG COMPONENT */}
      <AnimatePresence>
        {showVictory && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#1A1A1A]/40 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-[#FAF8F3] rounded-[40px] border-2 border-black/5 shadow-2xl p-8 max-w-md w-full text-center relative overflow-hidden"
            >
              {/* Confetti celebration stars backdrops */}
              <div className="absolute inset-0 pointer-events-none opacity-10">
                <div className="absolute top-10 left-10 text-[#F2A852] animate-spin"><Star className="w-12 h-12 fill-[#F2A852]" /></div>
                <div className="absolute bottom-10 right-15 text-[#C45B2D] animate-bounce"><Star className="w-8 h-8 fill-[#C45B2D]" /></div>
              </div>

              <div className="bg-[#F2A852] text-black p-4 rounded-full w-16 h-16 mx-auto flex items-center justify-center shadow-md mb-4 animate-bounce">
                <Trophy className="w-8 h-8 text-[#FAF8F3]" />
              </div>

              <h2 className="text-2xl font-serif font-bold text-[#1A1A1A] mb-2">تهانينا يا بطل الجغرافيا! 🎉</h2>
              <p className="text-xs text-[#2D2D2D] font-serif font-bold mb-6">لقد أكملت التحدي بنجاح وتعرفت على دول الوطن العربي الشقيق!</p>

              {/* Score breakdown stats */}
              <div className="bg-[#F0EDE4] border border-black/5 rounded-2xl p-4 grid grid-cols-2 gap-3 mb-6">
                <div className="text-center">
                  <span className="text-[10px] font-sans font-bold text-black/40 block mb-1">النقاط الكلية</span>
                  <span className="text-lg font-bold text-[#C45B2D]">{score} ⭐</span>
                </div>
                <div className="text-center">
                  <span className="text-[10px] font-sans font-bold text-black/40 block mb-1">أعلى سلسلة إجابات</span>
                  <span className="text-lg font-bold text-[#F2A852]">{highestStreak} 🔥</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => handleModeChange(mode)}
                  className="w-full py-3 bg-[#C45B2D] hover:bg-[#1A1A1A] text-white font-serif font-bold rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>العب مجدداً للتحدي</span>
                </button>
                
                <button
                  onClick={() => { sounds.playClick(); setShowVictory(false); handleModeChange('explore'); }}
                  className="w-full py-2.5 bg-[#F0EDE4] hover:bg-black/5 border border-black/10 text-black/60 font-serif font-bold rounded-xl text-xs transition-all"
                >
                  العودة لاستكشاف الخريطة
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER SECTION */}
      <footer className="bg-[#FAF8F3] border-t border-black/5 py-6 px-4 text-center text-xs text-black/40 font-serif">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} أطلس الوطن العربي التفاعلي. صُمم بأسلوب كلاسيكي فاخر وشغف فني أصيل.</p>
          <div className="flex items-center gap-3">
            <span className="bg-[#F0EDE4] text-black/60 font-sans font-bold px-2.5 py-1 rounded-lg">اصدار 1.0.0</span>
            <span className="flex items-center gap-1 text-[#C45B2D] font-serif font-bold">
              <span>آمن وبدون إعلانات</span>
              <CheckCircle2 className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
