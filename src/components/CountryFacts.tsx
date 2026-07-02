/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArabCountry } from '../types';
import { sounds } from '../utils/audio';
import { 
  Sparkles, 
  MapPin, 
  Compass, 
  UtensilsCrossed, 
  Castle, 
  BookOpen, 
  HelpCircle, 
  Loader2, 
  Volume2, 
  VolumeX,
  Share2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CountryFactsProps {
  country: ArabCountry;
  onClose?: () => void;
}

interface AICountrySecrets {
  dish: string;
  landmark: string;
  story: string;
  riddle: string;
}

export default function CountryFacts({ country, onClose }: CountryFactsProps) {
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSecrets, setAiSecrets] = useState<AICountrySecrets | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [speechActive, setSpeechActive] = useState(false);

  // Reset AI secrets when country changes
  useEffect(() => {
    setAiSecrets(null);
    setAiError(null);
    if (speechActive) {
      window.speechSynthesis?.cancel();
      setSpeechActive(false);
    }
  }, [country]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const exploreWithAI = async () => {
    sounds.playClick();
    setIsAiLoading(true);
    setAiError(null);
    setAiSecrets(null);

    try {
      const response = await fetch(`/api/country-secrets?country=${encodeURIComponent(country.nameAr)}`);
      if (!response.ok) throw new Error('Failed to load AI content');
      
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiSecrets(data);
    } catch (err: any) {
      console.error(err);
      setAiError('لم نتمكن من الاتصال بذكاء الجغرافيا حالياً. الرجاء المحاولة مجدداً.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Text-To-Speech for country facts (using Web Speech API)
  const handleSpeak = () => {
    sounds.playClick();
    if (!window.speechSynthesis) return;

    if (speechActive) {
      window.speechSynthesis.cancel();
      setSpeechActive(false);
      return;
    }

    const textToSpeak = `${country.nameAr}. عاصمتها ${country.capitalAr}. تقع في ${country.regionAr}. معلومة مميزة: ${country.factAr}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'ar-SA';
    
    utterance.onend = () => {
      setSpeechActive(false);
    };
    utterance.onerror = () => {
      setSpeechActive(false);
    };

    setSpeechActive(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-[#FAF8F3] border-2 border-black/5 rounded-[32px] p-6 shadow-sm text-right flex flex-col gap-4 overflow-y-auto max-h-[500px]">
      
      {/* Header Info */}
      <div className="flex items-center justify-between border-b border-black/5 pb-3">
        {onClose && (
          <button 
            onClick={() => { sounds.playClick(); onClose(); }}
            className="text-xs text-black/40 hover:text-black font-serif bg-black/5 hover:bg-black/10 px-3 py-1 rounded-lg transition-colors"
          >
            إغلاق التفاصيل ×
          </button>
        )}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <h2 className="text-2xl font-serif font-bold text-[#1A1A1A] flex items-center gap-2 justify-end">
              <span>{country.nameAr}</span>
              <span className="text-3xl">{country.flag}</span>
            </h2>
            <p className="text-[10px] text-black/40 uppercase tracking-widest font-sans font-bold">{country.nameEn} • Geography Fact</p>
          </div>
        </div>
      </div>

      {/* Core details grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#F0EDE4] p-3 rounded-xl border border-black/5 flex flex-col items-end">
          <div className="flex items-center gap-1.5 text-[#C45B2D] mb-1">
            <span className="text-xs font-serif font-bold">العاصمة</span>
            <MapPin className="w-3.5 h-3.5" />
          </div>
          <span className="text-base font-serif font-bold text-[#1A1A1A]">{country.capitalAr}</span>
          <span className="text-[10px] text-black/40 font-sans tracking-wide">{country.capitalEn}</span>
        </div>

        <div className="bg-[#F0EDE4] p-3 rounded-xl border border-black/5 flex flex-col items-end">
          <div className="flex items-center gap-1.5 text-[#C45B2D] mb-1">
            <span className="text-xs font-serif font-bold">المنطقة الجغرافية</span>
            <Compass className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-serif font-bold text-[#1A1A1A] leading-tight">{country.regionAr}</span>
          <span className="text-[10px] text-black/40 font-sans tracking-wide">الوطن العربي</span>
        </div>
      </div>

      {/* Static Educational Fact Card */}
      <div className="bg-[#FAF8F3] border-r-4 border-[#C45B2D] border-y border-l border-black/5 rounded-xl p-4 relative overflow-hidden">
        <div className="absolute -left-3 -top-3 text-[#C45B2D]/5 transform -rotate-12">
          <Sparkles className="w-20 h-20" />
        </div>
        <div className="flex justify-between items-start mb-2 relative z-10">
          <button
            onClick={handleSpeak}
            className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-serif font-bold ${
              speechActive 
                ? 'bg-[#1A1A1A] text-white animate-pulse' 
                : 'bg-[#C45B2D] hover:bg-[#1A1A1A] text-white'
            }`}
            title={speechActive ? "إيقاف القراءة الصوتية" : "استمع للمعلومات بصوت واضح"}
          >
            {speechActive ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{speechActive ? "إيقاف" : "استمع للمعلومة"}</span>
          </button>
          <span className="text-xs font-serif font-bold text-[#C45B2D]">بطاقة جغرافية معرفية:</span>
        </div>
        <p className="text-xs text-[#2D2D2D] leading-relaxed text-justify font-serif relative z-10">
          {country.factAr}
        </p>
      </div>

      {/* AI Explorer Feature (Full-stack integrated) */}
      <div className="mt-1 border-t border-black/5 pt-4">
        {!aiSecrets && !isAiLoading && (
          <button
            onClick={exploreWithAI}
            className="w-full py-3 bg-[#C45B2D] hover:bg-[#1A1A1A] text-white font-serif font-bold uppercase tracking-wider rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 animate-pulse text-[#F2A852]" />
            <span>استكشف عادات وقصص {country.nameAr} بالذكاء الاصطناعي</span>
          </button>
        )}

        {isAiLoading && (
          <div className="py-8 flex flex-col items-center justify-center bg-[#F0EDE4] rounded-xl border border-black/5">
            <Loader2 className="w-6 h-6 text-[#C45B2D] animate-spin mb-2" />
            <p className="text-xs text-black/70 font-serif font-bold">جاري استدعاء مستشار الجغرافيا الاصطناعي...</p>
            <p className="text-[10px] text-black/40 font-sans mt-1">نجهز لك الأكلات الشعبية والمعالم الأثرية والقصص</p>
          </div>
        )}

        {aiError && (
          <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs text-center border border-red-100 font-serif">
            {aiError}
            <button 
              onClick={exploreWithAI}
              className="block mx-auto mt-2 text-[10px] font-bold text-[#C45B2D] underline"
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {/* Displaying AI Secrets with beautiful cards */}
        <AnimatePresence>
          {aiSecrets && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col gap-3"
            >
              <div className="flex items-center gap-1.5 justify-end text-xs font-serif font-bold text-[#C45B2D] mb-1">
                <span>أسرار {country.nameAr} المكتشفة بالذكاء الاصطناعي:</span>
                <Sparkles className="w-3.5 h-3.5 text-[#F2A852]" />
              </div>

              {/* Grid of AI Secrets */}
              <div className="grid grid-cols-1 gap-2.5">
                {/* Traditional Dish */}
                <motion.div 
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-[#FAF8F3] border-r-4 border-[#F2A852] border-y border-l border-black/5 p-3.5 rounded-xl flex gap-3 text-right"
                >
                  <div className="flex-1">
                    <h4 className="text-xs font-serif font-bold text-[#C45B2D] mb-1 flex items-center gap-1 justify-end">
                      <span>أشهر الأطباق والوجبات</span>
                      <UtensilsCrossed className="w-3.5 h-3.5 text-[#C45B2D]" />
                    </h4>
                    <p className="text-[11px] text-[#2D2D2D] font-serif leading-relaxed">{aiSecrets.dish}</p>
                  </div>
                </motion.div>

                {/* Famous Landmark */}
                <motion.div 
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="bg-[#FAF8F3] border-r-4 border-[#C45B2D] border-y border-l border-black/5 p-3.5 rounded-xl flex gap-3 text-right"
                >
                  <div className="flex-1">
                    <h4 className="text-xs font-serif font-bold text-[#C45B2D] mb-1 flex items-center gap-1 justify-end">
                      <span>أبرز معلم سياحي وتاريخي</span>
                      <Castle className="w-3.5 h-3.5 text-[#C45B2D]" />
                    </h4>
                    <p className="text-[11px] text-[#2D2D2D] font-serif leading-relaxed">{aiSecrets.landmark}</p>
                  </div>
                </motion.div>

                {/* Kid Story */}
                <motion.div 
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-[#FAF8F3] border-r-4 border-[#1A1A1A] border-y border-l border-black/5 p-3.5 rounded-xl flex gap-3 text-right"
                >
                  <div className="flex-1">
                    <h4 className="text-xs font-serif font-bold text-[#1A1A1A] mb-1 flex items-center gap-1 justify-end">
                      <span>حكاية جغرافية للأطفال</span>
                      <BookOpen className="w-3.5 h-3.5 text-[#1A1A1A]" />
                    </h4>
                    <p className="text-[11px] text-[#2D2D2D] font-serif leading-relaxed italic">{aiSecrets.story}</p>
                  </div>
                </motion.div>

                {/* Riddle */}
                <motion.div 
                  initial={{ x: 20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="bg-[#FAF8F3] border-r-4 border-[#F2A852] border-y border-l border-black/5 p-3.5 rounded-xl flex gap-3 text-right"
                >
                  <div className="flex-1">
                    <h4 className="text-xs font-serif font-bold text-[#C45B2D] mb-1 flex items-center gap-1 justify-end">
                      <span>لغز ذكي للتحدي</span>
                      <HelpCircle className="w-3.5 h-3.5 text-[#C45B2D]" />
                    </h4>
                    <p className="text-[11px] text-[#1A1A1A] font-serif font-bold mb-1">{aiSecrets.riddle}</p>
                  </div>
                </motion.div>
              </div>

              {/* Hide Secrets Button */}
              <button
                onClick={() => { sounds.playClick(); setAiSecrets(null); }}
                className="w-full mt-1 py-1.5 bg-[#F0EDE4] hover:bg-black/5 border border-black/10 text-black/60 rounded-lg text-[10px] font-serif font-bold transition-all text-center"
              >
                إخفاء أسرار الذكاء الاصطناعي
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
