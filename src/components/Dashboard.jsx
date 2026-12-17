import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Droplet, Leaf, Coffee, BatteryCharging, Flame, HelpCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const Dashboard = ({ onSelect, userData, onLevelClick, onProgressClick, onRechargeClick, onOpenAvatarSelector, LEVEL_THRESHOLDS, tasks = [] }) => {
  const { t, language } = useLanguage();
  const getTaskCount = (level) => tasks.filter(t => t.energy === level && t.status === 'pending').length;
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('dashboard.greetingMorning');
    if (hour < 20) return t('dashboard.greetingAfternoon');
    return t('dashboard.greetingEvening');
  };

  const [currentHour, setCurrentHour] = React.useState(new Date().getHours());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 30000); // Check every 30s for responsiveness
    return () => clearInterval(timer);
  }, []);

  const [zennyMessage, setZennyMessage] = React.useState(null);

  React.useEffect(() => {
    if (userData.currentStreak === 3) {
      setZennyMessage(`${t('dashboard.streak3')}${userData.name}!`);
    } else if (userData.currentStreak >= 7) {
      setZennyMessage(t('dashboard.streak7'));
    }
    
    if (userData.currentStreak === 3 || userData.currentStreak >= 7) {
      const timer = setTimeout(() => setZennyMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [userData.currentStreak, userData.name, t]);

  const currentLevel = userData?.level || 1;
  const thresholds = LEVEL_THRESHOLDS || [0, 150, 350, 600, 1000, 1500, 2100, 2800, 3600, 4500];
  
  const nextLevelXP = thresholds[currentLevel] || (thresholds[thresholds.length - 1] + 1000);
  const currentLevelXP = thresholds[currentLevel - 1] || 0;
  
  const xpRange = Math.max(1, nextLevelXP - currentLevelXP);
  const xpInLevel = Math.max(0, (userData?.xp || 0) - currentLevelXP);
  const progress = Math.min(100, (xpInLevel / xpRange) * 100);

  const isOcean = userData.activeTheme === 'ocean';
  const isSunset = userData.activeTheme === 'sunset';

  return (
    <div className="min-h-screen bg-transparent transition-colors duration-500">
      {/* Header */}
      <div className="px-6 pt-8 pb-4">
        <div className="flex justify-between items-center mb-4">
          <button 
            id="tour-level-info"
            onClick={onLevelClick}
            className={`px-4 py-2 rounded-full font-bold text-sm shadow-sm transition-transform active:scale-95 ${
              isOcean ? 'bg-cyan-500/20 text-cyan-400' :
              isSunset ? 'bg-rose-500/20 text-rose-400' :
              userData.darkMode 
                ? 'bg-orange-500/20 text-orange-400' 
                : 'bg-orange-100 text-orange-600'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <span>{t('dashboard.levelLabel')} {userData.level}</span>
              <HelpCircle size={14} strokeWidth={3} className="opacity-70" />
            </div>
          </button>
          <div className={`px-4 py-2 rounded-full font-bold text-sm shadow-sm ${
            isOcean ? 'bg-cyan-500/20 text-cyan-400' :
            isSunset ? 'bg-rose-500/20 text-rose-400' :
            userData.darkMode 
              ? 'bg-blue-500/20 text-blue-400' 
              : 'bg-blue-100 text-blue-600'
          }`}>
            {userData.xp} Flow Points
          </div>
        </div>
        
        {/* Subtitle Progress Bar */}
        <div 
          onClick={onProgressClick}
          className="w-full cursor-pointer group"
        >
           <div className="flex justify-between items-center mb-1.5 px-1">
              <span className={`text-[10px] font-black tracking-widest uppercase transition-colors ${
                isOcean ? 'text-cyan-500/60' :
                isSunset ? 'text-rose-500/60' :
                userData.darkMode ? 'text-gray-500 group-hover:text-blue-400' : 'text-gray-400 group-hover:text-blue-600'
              }`}>
                {t('dashboard.weeklyProgress')}
              </span>
              <span className={`text-[10px] font-black ${
                isOcean ? 'text-cyan-400' :
                isSunset ? 'text-rose-400' :
                userData.darkMode ? 'text-orange-400' : 'text-orange-600'
              }`}>
                {Math.round(progress)}%
              </span>
           </div>
           <div className={`h-2 w-full rounded-full ${userData.darkMode ? 'bg-gray-800' : 'bg-gray-100'} overflow-hidden shadow-inner`}>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-linear-to-r from-orange-400 to-orange-500 rounded-full"
              />
           </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="px-6 pt-8 pb-6 animate-bloom">
        <div 
          onClick={onOpenAvatarSelector}
          className="flex items-center gap-4 mb-2 cursor-pointer group"
        >
          <div id="tour-avatar" className={`w-12 h-12 rounded-full overflow-hidden shadow-lg ring-2 transition-transform group-active:scale-95 ${
            isOcean ? 'ring-cyan-500/30' : 
            isSunset ? 'ring-rose-500/30' : 
            'ring-orange-500/20'
          }`}>
            <img 
              src={userData.avatar || '/assets/avatars/zenny-energia.png'} 
              alt="Profile" 
              className="w-full h-full object-cover" 
            />
          </div>
          <h1 className={`text-3xl font-bold ${
            isOcean || isSunset || userData.darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            {t('dashboard.hello')}{language === 'en' ? ',' : ''} {userData.name}!
          </h1>
        </div>
        <p className={`text-lg transition-all duration-500 ${
          isOcean ? 'text-cyan-100/60' :
          isSunset ? 'text-rose-100/60' :
          userData.darkMode ? 'text-gray-400' : 'text-gray-600'
        }`}>
          {t('dashboard.howIsYourEnergy')}
        </p>

        {/* Zenny Reset Message */}
        <AnimatePresence>
          {userData.resetMessage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`mt-4 p-4 rounded-2xl flex items-center gap-3 border shadow-sm ${
                userData.darkMode ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300' : 'bg-indigo-50 border-indigo-100 text-indigo-700'
              }`}
            >
              <div className="text-2xl">🧘‍♂️</div>
              <p className="text-xs font-bold italic leading-relaxed">
                {userData.resetMessage}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mascot Illustration */}
      <div className="px-6 py-6 flex justify-center animate-bounce-custom relative group">
        <div className="relative">
          <AnimatePresence>
            {zennyMessage && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setZennyMessage(null)}
                className={`absolute -top-24 left-1/2 -translate-x-1/2 p-4 rounded-3xl shadow-2xl z-50 min-w-[200px] text-center cursor-pointer border-2 ${
                  isOcean ? 'bg-[#0B1A2C] border-cyan-500/30 text-white shadow-cyan-500/20' :
                  isSunset ? 'bg-[#1A1625] border-rose-500/30 text-white shadow-rose-500/20' :
                  userData.darkMode 
                    ? 'bg-slate-900 border-blue-500/30 text-white shadow-blue-500/20' 
                    : 'bg-white border-blue-100 text-gray-800 shadow-blue-500/10'
                }`}
              >
                <p className="text-xs font-black leading-relaxed tracking-wide">
                  {zennyMessage}
                </p>
                {/* Pointer Tip */}
                <div className={`absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 border-r-2 border-b-2 ${
                  isOcean ? 'bg-[#0B1A2C] border-cyan-500/30' :
                  isSunset ? 'bg-[#1A1625] border-rose-500/30' :
                  userData.darkMode ? 'bg-slate-900 border-blue-500/30' : 'bg-white border-blue-100'
                }`} />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative">
            <img 
              src={(currentHour >= 18 || currentHour < 6) ? "/assets/zenny-low.png" : "/assets/zenny-mid.png"} 
              alt="Mascota ZenPulse"
              className={`w-48 h-48 rounded-full object-cover shadow-2xl ring-4 ring-white/10 bg-slate-100 transition-all duration-700 ${
                isOcean ? 'ring-cyan-500/20 bg-cyan-950/20' :
                isSunset ? 'ring-rose-500/20 bg-rose-950/20' :
                userData.currentStreak >= 7 ? 'ring-8 ring-orange-400 shadow-[0_0_50px_rgba(251,146,60,0.5)]' : ''
              }`}
            />
            {userData.currentStreak >= 7 && (
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0.8, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-orange-400/20 blur-xl -z-1"
              />
            )}
            <div className={`absolute -bottom-2 -right-2 w-16 h-16 rounded-full ${
              userData.darkMode ? 'bg-orange-500' : 'bg-orange-400'
            } flex items-center justify-center text-3xl shadow-lg animate-pulse-slow`}>
              <Coffee className="text-white" size={28} />
            </div>
          </div>
        </div>
      </div>

      {/* Daily Balance Widget */}
      <div className="px-6 mb-6">
        <div className={`border rounded-3xl p-5 shadow-sm backdrop-blur-md transition-colors duration-500 ${
          userData.activeTheme === 'ocean' 
            ? 'bg-[#0B1A2C]/60 border-cyan-500/20' 
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/60 border-rose-500/20'
              : userData.darkMode 
                ? 'bg-slate-900/50 border-slate-800/50' 
                : 'bg-white/70 border-gray-100'
        }`}>
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <h3 className={`text-[10px] font-black tracking-widest uppercase ${
                isOcean ? 'text-cyan-500/60' :
                isSunset ? 'text-rose-500/60' :
                userData.darkMode ? 'text-gray-500' : 'text-gray-400'
              }`}>
                {t('dashboard.dailyBalance')}
              </h3>
              {userData.currentStreak > 0 && (
                <div className="flex items-center gap-1 bg-orange-500/10 px-2 py-0.5 rounded-full border border-orange-500/20">
                  <Flame size={10} className="text-orange-500 fill-orange-500" />
                  <span className="text-[10px] font-black text-orange-500">{userData.currentStreak}</span>
                </div>
              )}
            </div>
            {userData.lastBonusDate === new Date().toLocaleDateString() && (
              <span className="text-[10px] font-black text-blue-500 bg-blue-500/10 px-2 py-0.5 rounded-full">
                {t('dashboard.bonusOk')}
              </span>
            )}
          </div>
          <div className="flex justify-around items-center">
            <div className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                userData.dailyBalance?.high 
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30' 
                  : isOcean ? 'bg-cyan-500/10 text-cyan-500/30' : 
                    isSunset ? 'bg-rose-500/10 text-rose-500/30' :
                    userData.darkMode ? 'bg-slate-800 text-slate-700' : 'bg-white text-gray-200 shadow-xs'
              }`}>
                <Zap size={20} fill={userData.dailyBalance?.high ? "currentColor" : "none"} />
              </div>
              <span className={`text-[9px] font-black tracking-wider transition-colors duration-500 ${
                userData.dailyBalance?.high ? 'text-orange-500' : 
                isOcean ? 'text-cyan-500/40' : 
                isSunset ? 'text-rose-500/40' : 
                'text-gray-400'
              }`}>{t('dashboard.high')}</span>
            </div>
            
            <div className={`w-8 h-[2px] transition-colors duration-500 ${
              isOcean ? 'bg-cyan-500/10' : 
              isSunset ? 'bg-rose-500/10' : 
              'bg-gray-100 dark:bg-slate-800'
            }`} />

            <div className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                userData.dailyBalance?.medium 
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' 
                  : isOcean ? 'bg-cyan-500/10 text-cyan-500/30' : 
                    isSunset ? 'bg-rose-500/10 text-rose-500/30' :
                    userData.darkMode ? 'bg-slate-800 text-slate-700' : 'bg-white text-gray-200 shadow-xs'
              }`}>
                <Droplet size={20} fill={userData.dailyBalance?.medium ? "currentColor" : "none"} />
              </div>
              <span className={`text-[9px] font-black tracking-wider transition-colors duration-500 ${
                userData.dailyBalance?.medium ? 'text-blue-500' : 
                isOcean ? 'text-cyan-500/40' : 
                isSunset ? 'text-rose-500/40' : 
                'text-gray-400'
              }`}>{t('dashboard.medium')}</span>
            </div>

            <div className={`w-8 h-[2px] transition-colors duration-500 ${
              isOcean ? 'bg-cyan-500/10' : 
              isSunset ? 'bg-rose-500/10' : 
              'bg-gray-100 dark:bg-slate-800'
            }`} />

            <div className="flex flex-col items-center gap-2">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                userData.dailyBalance?.low 
                  ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' 
                  : isOcean ? 'bg-cyan-500/10 text-cyan-500/30' : 
                    isSunset ? 'bg-rose-500/10 text-rose-500/30' :
                    userData.darkMode ? 'bg-slate-800 text-slate-700' : 'bg-white text-gray-200 shadow-xs'
              }`}>
                <Leaf size={20} fill={userData.dailyBalance?.low ? "currentColor" : "none"} />
              </div>
              <span className={`text-[9px] font-black tracking-wider transition-colors duration-500 ${
                userData.dailyBalance?.low ? 'text-emerald-500' : 
                isOcean ? 'text-cyan-500/40' : 
                isSunset ? 'text-rose-500/40' : 
                'text-gray-400'
              }`}>{t('dashboard.low')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recharge Button (New) */}
      <div className="px-6 mb-6">
        <button 
          onClick={onRechargeClick}
          className={`w-full py-4 rounded-3xl font-black flex items-center justify-center gap-3 shadow-lg hover:scale-[1.02] active:scale-95 transition-all border backdrop-blur-md ${
             userData.activeTheme === 'ocean'
               ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
               : userData.activeTheme === 'sunset'
                 ? 'bg-linear-to-r from-orange-500/20 to-rose-500/20 text-rose-300 border-rose-500/30'
                 : userData.darkMode 
                   ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/30' 
                   : 'bg-indigo-50 text-indigo-600 border-indigo-100'
          }`}
        >
          <BatteryCharging className={
            userData.activeTheme === 'ocean' ? "text-cyan-400" : 
            userData.activeTheme === 'sunset' ? "text-rose-400" : 
            "animate-pulse"
          } size={22} />
          {t('dashboard.rechargeBattery')}
        </button>
      </div>

      {/* Energy Selectors */}
        <div id="tour-energy-selectors" className="px-6 py-2 space-y-4 pb-24">
          <h2 className={`text-xs font-black uppercase tracking-[0.3em] mb-6 px-2 ${
          userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 
          userData.activeTheme === 'sunset' ? 'text-rose-400/60' :
          userData.darkMode ? 'text-slate-500' : 'text-slate-400'
        }`}>
          {t('dashboard.focusOfTheMoment')}
        </h2>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect('high')}
          className={`w-full p-6 rounded-3xl shadow-lg transition-all ${
            userData.darkMode 
              ? 'bg-linear-to-br from-orange-600 to-orange-500' 
              : 'bg-linear-to-br from-orange-400 to-orange-500'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Zap className="w-8 h-8 text-white" fill="white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-white">{t('dashboard.highTitle')}</h3>
              <p className="text-white/90 font-medium">
                {getTaskCount('high')} {t('dashboard.pendingTasks')}
              </p>
            </div>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect('medium')}
          className={`w-full p-6 rounded-3xl shadow-lg transition-all ${
            userData.darkMode 
              ? 'bg-linear-to-br from-blue-600 to-blue-500' 
              : 'bg-linear-to-br from-blue-400 to-blue-500'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Droplet className="w-8 h-8 text-white" fill="white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-white">{t('dashboard.mediumTitle')}</h3>
              <p className="text-white/90 font-medium">
                {getTaskCount('medium')} {t('dashboard.pendingTasks')}
              </p>
            </div>
          </div>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelect('low')}
          className={`w-full p-6 rounded-3xl shadow-lg transition-all ${
            userData.darkMode 
              ? 'bg-linear-to-br from-emerald-600 to-emerald-500' 
              : 'bg-linear-to-br from-emerald-400 to-emerald-500'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Leaf className="w-8 h-8 text-white" fill="white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-white">{t('dashboard.lowTitle')}</h3>
              <p className="text-white/90 font-medium">
                {getTaskCount('low')} {t('dashboard.pendingTasks')}
              </p>
            </div>
          </div>
        </motion.button>
      </div>
    </div>
  );
};

export default Dashboard;
