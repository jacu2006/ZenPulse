import React from 'react';
import { X, Lock, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

const LevelDetails = ({ userData, onClose, LEVEL_THRESHOLDS }) => {
  const { t } = useLanguage();
  const currentLevel = userData.level;
  const currentLevelMinXp = LEVEL_THRESHOLDS[currentLevel - 1] || 0;
  const nextLevelMaxXp = LEVEL_THRESHOLDS[currentLevel] || (currentLevelMinXp + 1000); 
  
  const xpInCurrentLevel = userData.xp - currentLevelMinXp;
  const xpNeededForNext = nextLevelMaxXp - currentLevelMinXp;
  const progressPercentage = Math.min(100, Math.max(0, (xpInCurrentLevel / xpNeededForNext) * 100));
  
  const isTheme = userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset';

  const themes = [
    { name: t('settings.themeLight'), level: 1, unlocked: true },
    { name: t('settings.themeOcean'), level: 5, unlocked: userData.level >= 5 || userData.unlockAllThemes },
    { name: t('settings.themeSunset'), level: 10, unlocked: userData.level >= 10 || userData.unlockAllThemes },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50 animate-in fade-in backdrop-blur-sm">
    <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className={`rounded-3xl p-8 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto border backdrop-blur-xl transition-all duration-500 ${
          userData.activeTheme === 'ocean'
            ? 'bg-[#0B1A2C]/90 border-cyan-500/30'
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/90 border-rose-500/30'
              : userData.darkMode 
                ? 'bg-gray-800 border-slate-700' 
                : 'bg-white border-transparent'
        }`}
      >
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className={`text-3xl font-black ${
              isTheme || userData.darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {t('level.title').replace('%', userData.level)}
            </h2>
            <p className={`${
              userData.activeTheme === 'ocean' ? 'text-cyan-400 font-bold' : 
              userData.activeTheme === 'sunset' ? 'text-rose-400 font-bold' :
              userData.darkMode ? 'text-gray-400' : 'text-gray-600'
            } mt-1`}>
              {t('level.system')}
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-full transition-all ${
              userData.activeTheme === 'ocean' 
                ? 'hover:bg-cyan-500/20 text-cyan-500' 
                : userData.activeTheme === 'sunset'
                  ? 'hover:bg-rose-500/20 text-rose-500'
                  : userData.darkMode 
                    ? 'hover:bg-gray-700 text-gray-400' 
                    : 'hover:bg-gray-100 text-gray-600'
            }`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* XP Progress */}
        <div className="mb-8 p-6 rounded-3xl bg-black/5">
          <div className="flex justify-between items-center mb-2">
            <span className={`text-xs font-black uppercase tracking-widest ${
              userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 
              userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
              userData.darkMode ? 'text-gray-500' : 'text-gray-400'
            }`}>
              {t('level.flowProgress')}
            </span>
            <span className={`text-sm font-black ${
              userData.activeTheme === 'ocean' ? 'text-cyan-400' : 
              userData.activeTheme === 'sunset' ? 'text-rose-400' :
              userData.darkMode ? 'text-orange-400' : 'text-orange-600'
            }`}>
              {xpInCurrentLevel}/{xpNeededForNext} XP
            </span>
          </div>
          <div className={`h-4 ${
            userData.activeTheme === 'ocean' ? 'bg-cyan-900/40' : 
            userData.activeTheme === 'sunset' ? 'bg-rose-900/40' :
            userData.darkMode ? 'bg-gray-700' : 'bg-gray-100'
          } rounded-full overflow-hidden mb-2`}>
            <div
              className={`h-full transition-all duration-1000 rounded-full ${
                userData.activeTheme === 'ocean' ? 'bg-linear-to-r from-cyan-500 to-blue-500' : 
                userData.activeTheme === 'sunset' ? 'bg-linear-to-r from-orange-400 to-rose-600' :
                'bg-linear-to-r from-orange-400 to-orange-600'
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <p className={`text-[10px] font-bold ${
            userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 
            userData.activeTheme === 'sunset' ? 'text-rose-500/40' :
            userData.darkMode ? 'text-gray-500' : 'text-gray-400'
          } uppercase tracking-tighter`}>
            {t('level.xpNeeded').replace('%', xpNeededForNext - xpInCurrentLevel)}
          </p>
        </div>

        {/* How to Earn XP */}
        <div className="mb-8">
          <h3 className={`text-lg font-black mb-4 ${
            isTheme || userData.darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            {t('level.howToEarn')}
          </h3>
          <div className="space-y-3">
            {[
              { energy: t('level.high'), xp: '30', config: 'high', iconBg: 'bg-orange-500' },
              { energy: t('level.medium'), xp: '20', config: 'medium', iconBg: 'bg-blue-500' },
              { energy: t('level.low'), xp: '10', config: 'low', iconBg: 'bg-emerald-500' }
            ].map((item) => (
              <div key={item.energy} className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                userData.activeTheme === 'ocean' 
                  ? 'bg-cyan-500/5 border-cyan-500/10' 
                  : userData.activeTheme === 'sunset'
                    ? 'bg-rose-500/5 border-rose-500/10'
                    : userData.darkMode ? 'bg-white/5 border-white/5' : 'bg-gray-50 border-gray-100'
              }`}>
                <div className={`w-10 h-10 rounded-full ${item.iconBg} flex items-center justify-center text-white font-black shadow-lg`}>
                  {item.xp}
                </div>
                <div className="flex-1">
                  <p className={`font-black text-sm ${userData.darkMode || isTheme ? 'text-white' : 'text-gray-900'}`}>
                    {t('level.taskEnergy').replace('%', item.energy)}
                  </p>
                  <p className={`text-[10px] font-bold uppercase tracking-widest ${
                    userData.activeTheme === 'ocean' ? 'text-cyan-500/50' : 
                    userData.activeTheme === 'sunset' ? 'text-rose-500/50' :
                    userData.darkMode ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    +{item.xp} {t('dashboard.flowPoints')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rewards */}
        <div>
          <h3 className={`text-lg font-black mb-4 ${
            isTheme || userData.darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            {t('level.rewards')}
          </h3>
          <div className="space-y-3">
            {themes.map((theme) => (
              <div
                key={theme.name}
                className={`flex items-center justify-between p-4 rounded-2xl transition-all border ${
                  theme.unlocked
                    ? userData.activeTheme === 'ocean'
                      ? 'bg-cyan-500/10 border-cyan-500/30'
                      : userData.activeTheme === 'sunset'
                        ? 'bg-rose-500/10 border-rose-500/30'
                        : userData.darkMode
                          ? 'bg-gray-700 border-gray-600'
                          : 'bg-emerald-50 border-emerald-100'
                    : userData.activeTheme === 'ocean'
                      ? 'bg-slate-900/40 border-slate-800 opacity-40'
                      : userData.activeTheme === 'sunset'
                        ? 'bg-rose-950/40 border-rose-900 opacity-40'
                        : userData.darkMode
                          ? 'bg-gray-700/50 border-transparent opacity-50'
                          : 'bg-gray-100 border-transparent opacity-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {theme.unlocked ? (
                    <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                      <Check className="w-6 h-6 text-white" strokeWidth={3} />
                    </div>
                  ) : (
                    <div className={`w-10 h-10 rounded-full ${
                      userData.activeTheme === 'ocean' ? 'bg-slate-800' : 
                      userData.activeTheme === 'sunset' ? 'bg-[#1A1625]' :
                      userData.darkMode ? 'bg-gray-600' : 'bg-gray-300'
                    } flex items-center justify-center`}>
                      <Lock className={`w-5 h-5 ${
                        userData.activeTheme === 'ocean' ? 'text-slate-600' : 
                        userData.activeTheme === 'sunset' ? 'text-rose-500/40' :
                        userData.darkMode ? 'text-gray-400' : 'text-white'
                      }`} />
                    </div>
                  )}
                  <div>
                    <p className={`font-black ${
                      theme.unlocked 
                        ? (userData.darkMode || isTheme ? 'text-white' : 'text-gray-900')
                        : (userData.darkMode || isTheme ? 'text-slate-600' : 'text-gray-400')
                    }`}>
                      {theme.name}
                    </p>
                    <p className={`text-[10px] font-black uppercase tracking-widest ${
                      theme.unlocked
                        ? 'text-emerald-500'
                        : userData.darkMode || isTheme ? 'text-slate-700' : 'text-gray-400'
                    }`}>
                      {theme.unlocked ? t('level.unlocked') : t('level.levelRequired').replace('%', theme.level)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className={`w-full mt-8 py-3 text-white font-bold rounded-full transition-all active:scale-95 shadow-lg ${
            userData.activeTheme === 'sunset' 
              ? 'bg-linear-to-r from-orange-400 to-rose-600 hover:from-orange-500 hover:to-rose-700' 
              : 'bg-linear-to-r from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700'
          }`}
        >
          {t('level.gotIt')}
        </button>
      </motion.div>
    </div>
  );
};

export default LevelDetails;
