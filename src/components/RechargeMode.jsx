import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BatteryCharging, CloudRain, Trees, Coffee, Volume2, VolumeX } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { scheduleRechargeNotification, clearRechargeNotification } from '../utils/notifications';
import { useLanguage } from '../context/LanguageContext';

const RechargeMode = ({ onFinish, userData }) => {
  const { t } = useLanguage();
  const [isStarted, setIsStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 300 seconds = 5 minutes
  const [phase, setPhase] = useState(t('recharge.inhale'));
  const [showCelebration, setShowCelebration] = useState(false);
  const [selectedSound, setSelectedSound] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  
  const audioRef = useRef(null);
  const fadeOutInterval = useRef(null);

  // Motivational messages rotation
  const messages = t('recharge.messages');
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  const ambientSounds = [
    { id: 'lluvia', icon: CloudRain, label: t('recharge.rain'), file: '/assets/sounds/ambient/lluvia.mp3' },
    { id: 'bosque', icon: Trees, label: t('recharge.forest'), file: '/assets/sounds/ambient/bosque.mp3' },
    { id: 'cafe', icon: Coffee, label: t('recharge.coffee'), file: '/assets/sounds/ambient/cafe.mp3' }
  ];

  // Sync phase translation if language changes before start
  useEffect(() => {
    if (!isStarted) {
      setPhase(t('recharge.inhale'));
    }
  }, [t, isStarted]);

  // Audio effect management
  useEffect(() => {
    if (isStarted && selectedSound) {
      const sound = ambientSounds.find(s => s.id === selectedSound);
      if (sound) {
        audioRef.current = new Audio(sound.file);
        audioRef.current.loop = true;
        audioRef.current.volume = isMuted ? 0 : volume;
        audioRef.current.play().catch(e => console.log("Audio playback failed:", e));
      }
    }

    return () => {
      stopAudioWithFade();
    };
  }, [isStarted]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [isMuted, volume]);

  const stopAudioWithFade = (duration = 50) => {
    if (audioRef.current) {
      const audio = audioRef.current;
      fadeOutInterval.current = setInterval(() => {
        if (audio.volume > 0.02) {
          audio.volume = Math.max(0, audio.volume - 0.02);
        } else {
          audio.pause();
          clearInterval(fadeOutInterval.current);
          audio.src = '';
        }
      }, duration);
    }
  };

  const playPreview = (soundId) => {
    setSelectedSound(soundId);
    const sound = ambientSounds.find(s => s.id === soundId);
    if (sound) {
      const preview = new Audio(sound.file);
      preview.volume = volume;
      preview.play().catch(e => console.log("Preview play failed:", e));
      setTimeout(() => {
        const previewFade = setInterval(() => {
          if (preview.volume > 0.1) {
            preview.volume -= 0.1;
          } else {
            preview.pause();
            clearInterval(previewFade);
          }
        }, 50);
      }, 1000);
    }
  };

  const handleCreateExit = () => {
    stopAudioWithFade(); // Stop any playing ambient audio
    clearRechargeNotification();
    const completedEnough = (300 - timeLeft) >= 180;
    onFinish(completedEnough);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!isStarted) return;
    const phaseTimer = setInterval(() => {
      setPhase(prev => (prev === t('recharge.inhale') ? t('recharge.exhale') : t('recharge.inhale')));
    }, 4000);
    return () => clearInterval(phaseTimer);
  }, [isStarted, t]);

  useEffect(() => {
     const messageIndex = Math.floor((300 - timeLeft) / 60) % messages.length;
     setCurrentMessageIndex(messageIndex);
  }, [timeLeft, messages.length]);

  const handleComplete = () => {
    // 1. Play Zen Bell (even if ambient is muted)
    const bell = new Audio('/assets/sounds/effects/campana-zen.mp3');
    bell.volume = volume;
    bell.play().catch(e => console.log("Bell sound failed:", e));

    // 1.5. Vibrate device (Long pulse)
    Haptics.vibrate({ duration: 800 }).catch(e => console.log("Haptics failed:", e));

    // 2. Fade out background audio over 2 seconds
    stopAudioWithFade(100); // Slower steps for 2s feel

    setShowCelebration(true);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#4ADE80', '#60A5FA', '#F472B6']
    });

    if (userData.rechargeNotifications) {
      scheduleRechargeNotification(true);
    }

    // Wait a moment before closing to show celebration
    setTimeout(() => {
      onFinish(true); // completed = true
    }, 4000);
  };

  // 1. Initial notification when started
  useEffect(() => {
    if (isStarted && userData.rechargeNotifications) {
      scheduleRechargeNotification();
    }
  }, [isStarted, userData.rechargeNotifications]);

  // 2. Main Timer logic (No notification updates here)
  useEffect(() => {
    if (!isStarted) return;
    if (timeLeft <= 0) {
      handleComplete();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isStarted]);

  if (showCelebration) {
    return (
      <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center text-white animate-in zoom-in duration-500 overflow-hidden ${
        userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C]' : 
        userData.activeTheme === 'sunset' ? 'bg-[#1A1625]' : 'bg-indigo-600'
      }`}>
        {/* Success Background Pulse */}
        <motion.div 
          animate={{ scale: [1, 2, 1], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-white rounded-full blur-3xl"
        />
        
        <div className="relative z-10 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1], rotate: [0, 10, 0] }}
            className="mb-8 inline-block"
          >
            <div className="relative">
              <img 
                src="/assets/zenny-recharge.png" 
                alt="Zenny Happy" 
                className={`w-48 h-48 rounded-full object-cover shadow-2xl ring-8 ${
                  userData.activeTheme === 'ocean' ? 'ring-cyan-500/20' : 
                  userData.activeTheme === 'sunset' ? 'ring-rose-500/20' : 'ring-white/20'
                }`}
              />
              <motion.div 
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`absolute inset-0 rounded-full border-4 ${
                  userData.activeTheme === 'ocean' ? 'border-cyan-500/40' : 
                  userData.activeTheme === 'sunset' ? 'border-rose-500/40' : 'border-white/40'
                }`}
              />
            </div>
          </motion.div>
          
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <h1 className="text-4xl font-black mb-4 px-6 leading-tight">{t('recharge.batteryFull')} <br/>{t('recharge.ready')}</h1>
            <div className={`flex items-center justify-center gap-2 ${
              userData.activeTheme === 'ocean' ? 'text-cyan-400' : 
              userData.activeTheme === 'sunset' ? 'text-rose-400' : 'text-blue-200'
            }`}>
              <BatteryCharging size={24} className="animate-pulse" />
              <span className="font-bold tracking-widest uppercase text-xs">{t('recharge.flowPoints')}</span>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`absolute inset-0 z-50 flex flex-col items-center justify-between p-8 overflow-hidden transition-colors duration-1000 ${
        userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C]' :
        userData.activeTheme === 'sunset' ? 'bg-[#1A1625]' :
        phase === t('recharge.inhale') 
          ? userData.darkMode ? 'bg-indigo-950' : 'bg-blue-50' 
          : userData.darkMode ? 'bg-gray-900' : 'bg-indigo-50'
      }`}
    >
      {/* Ambient Pulsing Background */}
      {isStarted && (
        <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none">
          <motion.div
            animate={{
              scale: phase === t('recharge.inhale') ? 1.5 : 1,
              opacity: phase === t('recharge.inhale') ? 0.3 : 0.1,
            }}
            transition={{ duration: 4, ease: "easeInOut" }}
            className={`rounded-full w-[300px] h-[300px] blur-3xl ${
              userData.activeTheme === 'ocean' ? 'bg-cyan-500' :
              userData.activeTheme === 'sunset' ? 'bg-rose-500' :
              userData.darkMode ? 'bg-blue-500' : 'bg-blue-300'
            }`}
          />
        </div>
      )}

      <header className="w-full flex justify-end relative z-20">
        <button 
          onClick={handleCreateExit}
          className={`p-3 rounded-full backdrop-blur-sm hover:scale-110 transition-transform ${
            userData.activeTheme === 'ocean' ? 'bg-cyan-500/10 text-cyan-400' :
            userData.activeTheme === 'sunset' ? 'bg-rose-500/10 text-rose-400' :
            userData.darkMode ? 'bg-white/10 text-white' : 'bg-white/50 text-gray-500'
          }`}
        >
          <X size={24} />
        </button>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center relative z-10 w-full max-w-md">
        
        {!isStarted ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center w-full"
          >
            <img src="/assets/zenny-recharge.png" className={`w-40 h-40 mx-auto mb-8 rounded-full shadow-xl ring-4 ${
              userData.activeTheme === 'ocean' ? 'ring-cyan-500/20' :
              userData.activeTheme === 'sunset' ? 'ring-rose-500/20' : 'ring-blue-500/20'
            }`} alt="Zenny" />
            <h2 className={`text-2xl font-black mb-2 ${
              userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-800'
            }`}>{t('recharge.title')}</h2>
            <p className={`text-sm mb-10 ${
              userData.activeTheme === 'ocean' ? 'text-cyan-500/60' :
              userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
              userData.darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>{t('recharge.subtitle')}</p>
            
            <div className="space-y-6 mb-12">
              <p className={`text-[10px] font-black uppercase tracking-widest ${
                userData.activeTheme === 'ocean' ? 'text-cyan-500' :
                userData.activeTheme === 'sunset' ? 'text-rose-500' :
                userData.darkMode ? 'text-blue-400' : 'text-indigo-400'
              }`}>
                {t('recharge.ambientSound')}
              </p>
              <div className="flex justify-center gap-6">
                {ambientSounds.map((sound) => {
                  const Icon = sound.icon;
                  return (
                    <button
                      key={sound.id}
                      onClick={() => playPreview(sound.id)}
                      className={`flex flex-col items-center gap-3 group transition-all`}
                    >
                      <div className={`p-5 rounded-2xl transition-all border-2 ${
                        selectedSound === sound.id 
                          ? userData.activeTheme === 'ocean' ? 'bg-cyan-500 border-cyan-500 text-white shadow-lg shadow-cyan-900/40' :
                            userData.activeTheme === 'sunset' ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-900/40' :
                            'bg-blue-500 border-blue-500 text-white shadow-lg' 
                          : userData.activeTheme === 'ocean' ? 'bg-[#152A42]/60 border-cyan-500/10 text-cyan-800' :
                            userData.activeTheme === 'sunset' ? 'bg-[#2D1B36]/60 border-rose-500/10 text-rose-800' :
                            userData.darkMode ? 'bg-slate-800 border-slate-800 text-slate-500' : 'bg-white border-gray-100 text-gray-400'
                      } group-hover:scale-110`}>
                        <Icon size={24} />
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-widest ${
                        selectedSound === sound.id 
                          ? userData.activeTheme === 'ocean' ? 'text-cyan-400' : userData.activeTheme === 'sunset' ? 'text-rose-400' : 'text-blue-500'
                          : userData.activeTheme === 'ocean' ? 'text-cyan-900' : userData.activeTheme === 'sunset' ? 'text-rose-950' : 'text-gray-400'
                      }`}>
                        {sound.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setIsStarted(true)}
              className={`w-full py-4 text-white font-black rounded-3xl shadow-xl active:scale-95 transition-all text-lg ${
                userData.activeTheme === 'ocean' ? 'bg-cyan-600 shadow-cyan-900/40' :
                userData.activeTheme === 'sunset' ? 'bg-linear-to-r from-orange-400 to-rose-600 shadow-rose-900/40' :
                'bg-blue-600 shadow-blue-600/30'
              }`}
            >
              {t('recharge.start')}
            </button>
          </motion.div>
        ) : (
          <>
            <div className="relative mb-12">
               <motion.div
                 animate={{
                    y: phase === t('recharge.inhale') ? -20 : 0,
                 }}
                 transition={{ duration: 4, ease: "easeInOut" }}
               >
                  <img 
                    src="/assets/zenny-recharge.png" 
                    alt="Zenny Chill"
                    className="w-48 h-48 rounded-full object-cover shadow-2xl ring-4 ring-white/20"
                  />
               </motion.div>
               <motion.div 
                  key={phase}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1 }}
                  className={`absolute -bottom-6 left-0 right-0 text-center text-3xl font-black ${userData.darkMode ? 'text-white' : 'text-indigo-600'} drop-shadow-sm`}
               >
                 {phase}...
               </motion.div>
            </div>

            <div className="text-center space-y-2 mb-12">
               <h2 className={`text-6xl font-black tabular-nums tracking-tight ${
                 userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-800'
               }`}>
                 {formatTime(timeLeft)}
               </h2>
               <p className={`text-lg font-medium transition-opacity duration-500 ${
                 userData.activeTheme === 'ocean' ? 'text-cyan-400' :
                 userData.activeTheme === 'sunset' ? 'text-rose-400' :
                 userData.darkMode ? 'text-blue-300' : 'text-indigo-400'
               }`}>
                 {messages[Math.min(currentMessageIndex, messages.length - 1)]}
               </p>
            </div>

            <div className={`w-full p-6 rounded-3xl backdrop-blur-md flex items-center gap-6 ${
              userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'bg-white/5' : 'bg-white/40'
            }`}>
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={`p-2 rounded-xl transition-all ${
                  userData.activeTheme === 'ocean' ? 'text-cyan-400' : 
                  userData.activeTheme === 'sunset' ? 'text-rose-400' : 
                  userData.darkMode ? 'text-blue-400' : 'text-indigo-600'
                }`}
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input 
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className={`flex-1 h-1 rounded-full cursor-pointer appearance-none ${
                  userData.activeTheme === 'ocean' ? 'accent-cyan-500 bg-cyan-500/20' : 
                  userData.activeTheme === 'sunset' ? 'accent-rose-500 bg-rose-500/20' : 
                  'accent-blue-500 bg-blue-500/20'
                }`}
              />
            </div>
          </>
        )}
      </div>

      <footer className="relative z-10 text-center opacity-60">
        <p className={`text-sm ${
          userData.activeTheme === 'ocean' ? 'text-cyan-500/60' :
          userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
          userData.darkMode ? 'text-gray-400' : 'text-gray-500'
        }`}>
          {t('recharge.rewardRequirement')}
        </p>
      </footer>
    </motion.div>
  );
};

export default RechargeMode;
