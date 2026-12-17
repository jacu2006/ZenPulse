import React, { useState, useLayoutEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, X, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Tour = ({ onComplete, onStepChange, userData }) => {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [coords, setCoords] = useState(null);

  const steps = [
    {
      target: '#tour-energy-selectors',
      view: 'home',
      title: t('tour.step1Title'),
      desc: t('tour.step1Desc')
    },
    {
      target: '#tour-level-info',
      view: 'home',
      title: t('tour.step2Title'),
      desc: t('tour.step2Desc')
    },
    {
      target: '#tour-add-task',
      view: 'tasks',
      title: t('tour.step3Title'),
      desc: t('tour.step3Desc')
    },
    {
      target: '#tour-progress-chart',
      view: 'progress',
      title: t('tour.step4Title'),
      desc: t('tour.step4Desc')
    },
    {
      target: '#tour-language-selector',
      view: 'settings',
      title: t('tour.step5Title'),
      desc: t('tour.step5Desc')
    }
  ];

  useLayoutEffect(() => {
    setCoords(null);
    if (onStepChange && steps[currentStep].view) {
      onStepChange(steps[currentStep].view);
    }

    let retries = 0;
    const maxRetries = 15;

    const updateCoords = () => {
      const el = document.querySelector(steps[currentStep].target);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          // Check if element is in viewport, otherwise scroll to it
          const isVisible = (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= window.innerHeight &&
            rect.right <= window.innerWidth
          );
          
          if (!isVisible && retries < 5) {
             el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          
          setCoords(rect);
          return;
        }
      }

      if (retries < maxRetries) {
        retries++;
        requestAnimationFrame(updateCoords);
      }
    };

    const timer = setTimeout(updateCoords, 200);
    window.addEventListener('resize', updateCoords);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', updateCoords);
    };
  }, [currentStep, onStepChange]);

  if (!coords) return null;

  const isBottom = coords.top < window.innerHeight / 2;
  const tooltipTop = isBottom ? coords.top + coords.height + 20 : coords.top - 220;
  const tooltipLeft = Math.max(16, Math.min(window.innerWidth - 316, coords.left + (coords.width / 2) - 150));

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Spotlight Overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-auto">
        <defs>
          <mask id="spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect 
              x={coords.left - 10} 
              y={coords.top - 10} 
              width={coords.width + 20} 
              height={coords.height + 20} 
              rx="20" 
              fill="black" 
            />
          </mask>
        </defs>
        <rect 
          width="100%" 
          height="100%" 
          fill="rgba(0,0,0,0.85)" 
          mask="url(#spotlight-mask)" 
          className="backdrop-blur-[2px] cursor-pointer"
          onClick={onComplete}
        />
      </svg>

      {/* Interactive Tooltip Container */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: isBottom ? 20 : -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="absolute w-[300px] pointer-events-auto drop-shadow-2xl"
          style={{ 
            top: Math.max(20, Math.min(window.innerHeight - 300, tooltipTop)), 
            left: tooltipLeft 
          }}
        >
          <div className={`p-6 rounded-[2.5rem] border-2 transition-all duration-500 relative ${
            userData.activeTheme === 'ocean'
              ? 'bg-[#0B1A2C]/95 border-cyan-500/30 text-white'
              : userData.activeTheme === 'sunset'
                ? 'bg-[#1A1625]/95 border-rose-500/30 text-white'
                : userData.darkMode 
                  ? 'bg-slate-900/95 border-slate-700/50 text-white' 
                  : 'bg-white/95 border-slate-100 text-slate-800'
          }`}>
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex gap-1">
                {steps.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentStep === i 
                        ? (userData.activeTheme === 'ocean' ? 'w-6 bg-cyan-500' :
                           userData.activeTheme === 'sunset' ? 'w-6 bg-rose-500' :
                           'w-6 bg-indigo-500')
                        : 'w-1.5 bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
              <button onClick={onComplete} className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <X size={16} className="text-slate-400" />
              </button>
            </div>

            <motion.div
              initial={{ x: 10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <h3 className="text-xl font-black mb-3 leading-tight">
                {steps[currentStep].title}
              </h3>
              <p className="text-sm font-medium opacity-70 leading-relaxed mb-8">
                {steps[currentStep].desc}
              </p>
            </motion.div>

            <div className="flex gap-3">
              {currentStep > 0 && (
                <button 
                  onClick={handleBack}
                  className={`flex-1 py-4 rounded-2xl font-bold transition-all active:scale-95 border-2 ${
                    userData.activeTheme === 'ocean' ? 'border-cyan-500/20 text-cyan-400 hover:bg-cyan-500/10' :
                    userData.activeTheme === 'sunset' ? 'border-rose-500/20 text-rose-400 hover:bg-rose-500/10' :
                    userData.darkMode 
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800' 
                      : 'border-slate-100 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {t('tour.back')}
                </button>
              )}
              <button 
                onClick={handleNext}
                className={`flex-2 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg ${
                  currentStep === steps.length - 1
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20'
                    : (userData.activeTheme === 'ocean' ? 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-cyan-500/20' :
                       userData.activeTheme === 'sunset' ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20' :
                       'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20')
                }`}
              >
                {currentStep === steps.length - 1 ? (
                  <>
                    {t('tour.finish')} <Check size={18} />
                  </>
                ) : (
                  <>
                    {t('onboarding.next')} <ChevronRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Pointer Arrow */}
          <div 
            className={`absolute w-5 h-5 rotate-45 border-l-2 border-t-2 transition-all duration-500 ${
              userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C] border-cyan-500/30' :
              userData.activeTheme === 'sunset' ? 'bg-[#1A1625] border-rose-500/30' :
              userData.darkMode ? 'bg-slate-900 border-slate-700/50' : 'bg-white border-slate-100'
            }`}
            style={{
              top: isBottom ? -10 : 'auto',
              bottom: isBottom ? 'auto' : -10,
              left: Math.max(40, Math.min(260, coords.left + (coords.width / 2) - tooltipLeft - 10))
            }}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default Tour;
