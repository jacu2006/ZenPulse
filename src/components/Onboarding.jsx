import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronRight, ChevronLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Onboarding = ({ onComplete, userData }) => {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const steps = [
    {
      img: '/assets/zenny-high.png',
      text: t('onboarding.step1'),
      color: 'bg-orange-500'
    },
    {
      img: '/assets/zenny-mid.png',
      text: t('onboarding.step2'),
      color: 'bg-blue-500'
    },
    {
      img: '/assets/zenny-low.png',
      text: t('onboarding.step3'),
      color: 'bg-emerald-500'
    },
    {
      img: '/assets/zenny-recharge.png',
      text: t('onboarding.step4'),
      color: 'bg-indigo-500'
    }
  ];

  const handleNextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      setIsSubmitting(true);
      setTimeout(() => {
        onComplete(name.trim());
      }, 1500);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`fixed inset-0 z-100 ${userData.darkMode ? 'bg-slate-950' : 'bg-white'} flex flex-col items-center justify-center p-8 text-center`}
    >
      <div className="w-full max-w-sm flex flex-col items-center">
        
        {/* Progress Dots */}
        <div className="flex gap-2 mb-8">
          {[...Array(steps.length + 1)].map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentStep === i ? 'w-8 bg-indigo-600' : (userData.darkMode ? 'w-2 bg-slate-800' : 'w-2 bg-gray-200')
              }`} 
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {currentStep < steps.length ? (
            <motion.div
              key={currentStep}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="flex flex-col items-center"
            >
              <div className="relative mb-8">
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                >
                  <img 
                    src={steps[currentStep].img} 
                    alt="Zenny Dynamic"
                    className={`w-56 h-56 rounded-full object-cover shadow-2xl ring-4 ${
                      userData.darkMode ? 'ring-slate-800 bg-slate-900/50' : 'ring-gray-50 bg-slate-50'
                    }`}
                  />
                </motion.div>
                <div className={`absolute -bottom-2 -right-2 w-12 h-12 rounded-full ${steps[currentStep].color} shadow-lg flex items-center justify-center`}>
                  <div className="w-6 h-6 border-4 border-white rounded-full animate-pulse" />
                </div>
              </div>

              <h1 className={`text-2xl font-black mb-12 min-h-20 flex items-center px-4 ${userData.darkMode ? 'text-white' : 'text-gray-800'}`}>
                {steps[currentStep].text}
              </h1>

              <div className="flex gap-4 w-full">
                {currentStep > 0 && (
                  <button
                    onClick={handlePrevStep}
                    className={`p-5 rounded-3xl transition-all active:scale-95 ${
                      userData.darkMode ? 'bg-slate-900 text-slate-400 hover:bg-slate-800' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    <ChevronLeft size={24} />
                  </button>
                )}
                <button
                  onClick={handleNextStep}
                  className={`flex-1 py-5 rounded-3xl text-white font-black flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${
                    userData.darkMode ? 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-900/20' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'
                  }`}
                >
                  {t('onboarding.next')} <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="name-capture"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="w-full flex flex-col items-center"
            >
              <div className="relative mb-8 text-center">
                <AnimatePresence mode="wait">
                  {!isSubmitting ? (
                    <motion.img 
                      key="mid"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ 
                        opacity: 1, 
                        scale: 1,
                        rotate: [0, -5, 5, 0],
                      }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ 
                        rotate: { repeat: Infinity, duration: 2, repeatDelay: 1 }
                      }}
                      src="/assets/zenny-mid.png" 
                      alt="Zenny Greeting"
                      className="w-48 h-48 rounded-full object-cover shadow-2xl mx-auto"
                    />
                  ) : (
                    <motion.img 
                      key="high"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1.2, rotate: [0, -10, 10, 0] }}
                      transition={{ duration: 0.5 }}
                      src="/assets/zenny-high.png" 
                      alt="Zenny Excited"
                      className="w-48 h-48 rounded-full object-cover shadow-2xl mx-auto"
                    />
                  )}
                </AnimatePresence>
              </div>
              
              <h1 className={`text-2xl font-black mb-4 ${userData.darkMode ? 'text-white' : 'text-gray-800'}`}>
                {t('onboarding.hello')}
              </h1>
              <p className={`mb-10 leading-relaxed font-medium ${userData.darkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                {t('onboarding.intro')}<br/>
                <span className={`font-bold ${userData.darkMode ? 'text-slate-200' : 'text-gray-800'}`}>{t('onboarding.question')}</span>
              </p>

              <form onSubmit={handleSubmit} className="space-y-6 w-full">
                <input 
                  autoFocus
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('onboarding.placeholder')}
                  className={`w-full p-5 rounded-3xl text-lg font-bold outline-none transition-all text-center shadow-sm border-2 ${
                    userData.darkMode 
                      ? 'bg-slate-900 border-slate-800 text-white focus:border-indigo-500 focus:bg-slate-800' 
                      : 'bg-gray-50 border-gray-100 text-gray-800 focus:border-indigo-500 focus:bg-white'
                  }`}
                />
                
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className={`p-5 rounded-3xl transition-all ${
                      userData.darkMode ? 'bg-slate-900 text-slate-400 hover:bg-slate-800' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                    }`}
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button 
                    type="submit"
                    disabled={!name.trim() || isSubmitting}
                    className={`flex-1 py-5 rounded-3xl font-black text-white flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${
                      name.trim() 
                        ? (userData.darkMode ? 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-900/20' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200')
                        : (userData.darkMode ? 'bg-slate-800 text-slate-600 cursor-not-allowed' : 'bg-gray-300 cursor-not-allowed')
                    }`}
                  >
                    {isSubmitting ? t('onboarding.starting') : t('onboarding.start')} 
                    {!isSubmitting && <ArrowRight size={20} />}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Onboarding;
