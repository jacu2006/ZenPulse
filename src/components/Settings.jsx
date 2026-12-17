import React, { useState } from 'react';
import { User, Moon, Sun, ShieldAlert, Palette, X, Camera, Trash2, AlertTriangle, AlertCircle, CheckCircle, Lock, Bell, Zap, Droplet, ChevronRight, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';

const AVATARS = [
  { id: 'energia', src: '/assets/avatars/zenny-energia.png', label: 'Energía' },
  { id: 'enfoque', src: '/assets/avatars/zenny-enfoque.png', label: 'Enfoque' },
  { id: 'zen', src: '/assets/avatars/zenny-zen.png', label: 'Zen' },
  { id: 'cool', src: '/assets/avatars/zenny-cool.png', label: 'Cool' },
  { id: 'descanso', src: '/assets/avatars/zenny-descanso.png', label: 'Descanso' },
  { id: 'victoria', src: '/assets/avatars/zenny-victoria.png', label: 'Victoria' },
];

const Settings = ({
  userData,
  onUpdateUser,
  onClearData,
  onOpenAvatarSelector,
  onSimulateHistory,
  onStartTour
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(userData.name);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [devClicks, setDevClicks] = useState(0);
  const [showDevTools, setShowDevTools] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const { t, language, setLanguage } = useLanguage();

  const handleSaveName = () => {
    if (editName.trim()) {
      onUpdateUser({ ...userData, name: editName.trim() });
      setIsEditing(false);
    }
  };

  const handleToggle = (key) => {
    onUpdateUser({ ...userData, [key]: !userData[key] });
  };

  const handleThemeChange = (mode) => {
    let darkMode = userData.darkMode;
    if (mode === 'light') darkMode = false;
    else if (mode === 'dark') darkMode = true;
    else if (mode === 'system') {
      darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    onUpdateUser({ ...userData, themeMode: mode, darkMode });
  };

  const handleClearData = () => {
    onClearData();
    setShowDeleteModal(false);
  };

  const handleDevClick = () => {
    const newClicks = devClicks + 1;
    setDevClicks(newClicks);
    if (newClicks >= 5) {
      setShowDevTools(true);
      setDevClicks(0);
    }
  };

  const updateDevMode = (isDev) => {
    onUpdateUser({ ...userData, isDevMode: isDev });
  };

  return (
    <div className="min-h-screen bg-transparent px-6 pt-10 pb-32">
      <h1 className={`text-4xl font-black mb-10 tracking-tighter ${
        userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'
      }`}>
        {t('settings.title')}
      </h1>

      {/* Profile Section */}
      <div className={`border rounded-[32px] p-8 shadow-xl mb-6 backdrop-blur-md transition-all duration-500 ${
        userData.activeTheme === 'ocean'
          ? 'bg-[#152A42]/60 border-cyan-500/20'
          : userData.activeTheme === 'sunset'
            ? 'bg-[#2D1B36]/60 border-rose-500/20'
            : userData.darkMode 
              ? 'bg-slate-900 border-slate-800' 
              : 'bg-white border-gray-100'
      }`}>
        <div className="flex items-center gap-6 mb-8">
          <div 
            onClick={onOpenAvatarSelector}
            className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl ring-4 cursor-pointer relative group overflow-hidden ${
            userData.activeTheme === 'ocean'
              ? 'bg-cyan-600 ring-cyan-500/20'
              : userData.activeTheme === 'sunset'
                ? 'bg-rose-500 ring-rose-500/20'
                : userData.darkMode 
                  ? 'bg-orange-500 ring-slate-800' 
                  : 'bg-orange-400 ring-gray-50'
          }`}>
            {userData.avatar ? (
              <img src={userData.avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <User className="w-10 h-10 text-white" />
            )}
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="text-white w-6 h-6" />
            </div>
          </div>
          <div className="flex-1">
            <p className={`text-xs font-black uppercase tracking-widest mb-1 ${
              userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 
              userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
              userData.darkMode ? 'text-slate-500' : 'text-gray-400'
            }`}>
              {t('settings.identity')}
            </p>
            {isEditing ? (
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSaveName()}
                className={`w-full px-4 py-2 rounded-xl text-xl font-bold ${
                  userData.darkMode 
                    ? 'bg-slate-800 text-white border-2 border-orange-500' 
                    : 'bg-gray-50 text-gray-900 border-2 border-orange-400'
                } focus:outline-none`}
                autoFocus
              />
            ) : (
              <h3 className={`text-2xl font-black tracking-tight ${
                userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {userData.name}
              </h3>
            )}
          </div>
        </div>
        
        <div className="flex gap-3">
          {isEditing ? (
            <>
              <button
                onClick={handleSaveName}
                className="flex-1 py-4 bg-orange-500 text-white font-black rounded-3xl hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/20 active:scale-95"
              >
                {t('settings.save')}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditName(userData.name);
                }}
                className={`flex-1 py-4 ${
                  userData.darkMode ? 'bg-slate-800 text-white' : 'bg-gray-100 text-gray-700'
                } font-black rounded-3xl active:scale-95 transition-all`}
              >
                {t('settings.cancel')}
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className={`w-full py-4 text-white font-black rounded-3xl transition-all shadow-lg active:scale-95 ${
                userData.activeTheme === 'sunset' 
                  ? 'bg-linear-to-r from-orange-500 to-rose-600 shadow-rose-900/40 hover:from-orange-600 hover:to-rose-700' 
                  : 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20'
              }`}
            >
              {t('settings.editName')}
            </button>
          )}
        </div>
      </div>

      {/* Preferences Section */}
      <div className="space-y-4 mb-6">
        <h2 className={`text-xs font-black uppercase tracking-widest px-2 ${
          userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 
          userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
          userData.darkMode ? 'text-slate-500' : 'text-gray-400'
        }`}>
          {t('settings.preferences')}
        </h2>
        
        {/* Language Mode Selector */}
        <div className={`border rounded-[32px] p-6 shadow-lg backdrop-blur-md transition-all duration-500 mb-4 ${
          userData.activeTheme === 'ocean'
            ? 'bg-[#152A42]/40 border-cyan-500/20'
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/40 border-rose-500/20'
              : userData.darkMode 
                ? 'bg-slate-900 border-slate-800' 
                : 'bg-white border-gray-100'
        }`}>
          <button 
            id="tour-language-selector"
            onClick={() => setShowLanguageModal(true)}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-4 text-left">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                userData.activeTheme === 'ocean'
                  ? 'bg-cyan-500/10 text-cyan-400'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-rose-500/10 text-rose-400'
                    : userData.darkMode 
                      ? 'bg-blue-500/10 text-blue-400' 
                      : 'bg-blue-100 text-blue-600'
              }`}>
                <Globe size={20} />
              </div>
              <div>
                <h3 className={`font-bold text-sm leading-tight ${userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'}`}>{t('settings.languageBaseLabel')}</h3>
                <p className={`text-[10px] font-medium mt-1 ${
                   userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 
                   userData.activeTheme === 'sunset' ? 'text-rose-500/40' :
                   userData.darkMode ? 'text-slate-500' : 'text-gray-400'
                }`}>{t('settings.languageSubtitle')}</p>
              </div>
            </div>
            <div className={`px-4 py-2 rounded-2xl font-bold text-sm transition-all duration-300 ${
              userData.activeTheme === 'ocean' 
                ? 'bg-cyan-500/20 text-cyan-400' 
                : userData.activeTheme === 'sunset' 
                  ? 'bg-rose-500/20 text-rose-400'
                  : userData.darkMode 
                    ? 'bg-slate-800 text-slate-300' 
                    : 'bg-gray-100 text-gray-700'
            }`}>
              {language === 'es' ? '🇪🇸 Español' : '🇬🇧 English'}
            </div>
          </button>
        </div>

        {/* Theme Mode Selector */}
        <div className={`border rounded-[32px] p-6 shadow-lg backdrop-blur-md transition-all duration-500 ${
          userData.activeTheme === 'ocean'
            ? 'bg-[#152A42]/40 border-cyan-500/20'
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/40 border-rose-500/20'
              : userData.darkMode 
                ? 'bg-slate-900 border-slate-800' 
                : 'bg-white border-gray-100'
        }`}>
          <div className="flex items-center gap-4 mb-6">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              userData.activeTheme === 'ocean'
                ? 'bg-cyan-500/10 text-cyan-400'
                : userData.activeTheme === 'sunset'
                  ? 'bg-rose-500/10 text-rose-400'
                  : userData.darkMode 
                    ? 'bg-blue-500/10 text-blue-400' 
                    : 'bg-blue-100 text-blue-600'
            }`}>
              {userData.themeMode === 'light' ? <Sun size={20} /> : <Moon size={20} />}
            </div>
            <div>
              <h3 className={`font-bold text-sm leading-tight ${userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'}`}>{t('settings.themeTitle')}</h3>
              <p className={`text-[10px] font-medium mt-1 ${
                 userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 
                 userData.activeTheme === 'sunset' ? 'text-rose-500/40' :
                 userData.darkMode ? 'text-slate-500' : 'text-gray-400'
              }`}>{t('settings.themeSubtitle')}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'light', icon: Sun, label: t('settings.themeLight') },
              { id: 'dark', icon: Moon, label: t('settings.themeDark') },
              { id: 'system', icon: Palette, label: t('settings.themeSystem') }
            ].map((mode) => {
              const isActive = userData.themeMode === mode.id;
              const modeIcon = mode.icon;
              return (
                <button
                  key={mode.id}
                  onClick={() => handleThemeChange(mode.id)}
                  className={`flex flex-col items-center gap-2 p-3.5 rounded-2xl transition-all border-2 ${
                    isActive 
                      ? (userData.activeTheme === 'ocean' ? 'bg-cyan-500 border-cyan-400 text-white shadow-lg shadow-cyan-500/20' :
                         userData.activeTheme === 'sunset' ? 'bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/20' :
                         'bg-orange-500 border-orange-400 text-white shadow-lg shadow-orange-500/20')
                      : (userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset'
                          ? 'bg-white/5 border-white/5 text-slate-500 hover:bg-white/10' 
                          : 'bg-gray-50 border-transparent text-slate-400 hover:bg-gray-100')
                  }`}
                >
                  <mode.icon size={18} strokeWidth={isActive ? 3 : 2} />
                  <span className={`text-[9px] font-black uppercase tracking-wider ${isActive ? 'opacity-100' : 'opacity-60'}`}>{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Welcome Tour Link */}
        <div className={`border rounded-[32px] p-6 shadow-lg backdrop-blur-md transition-all duration-500 mb-4 ${
          userData.activeTheme === 'ocean'
            ? 'bg-[#152A42]/40 border-cyan-500/20'
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/40 border-rose-500/20'
              : userData.darkMode 
                ? 'bg-slate-900 border-slate-800' 
                : 'bg-white border-gray-100'
        }`}>
          <button 
            onClick={onStartTour}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-4 text-left">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                userData.activeTheme === 'ocean'
                  ? 'bg-cyan-500/10 text-cyan-400'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-rose-500/10 text-rose-400'
                    : userData.darkMode 
                      ? 'bg-amber-500/10 text-amber-400' 
                      : 'bg-amber-100 text-amber-600'
              }`}>
                <Zap size={20} />
              </div>
              <div>
                <h3 className={`font-bold text-sm leading-tight ${userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'}`}>{t('settings.viewTour')}</h3>
              </div>
            </div>
            <div className={`p-2 rounded-full transition-all duration-300 ${
              userData.activeTheme === 'ocean' 
                ? 'bg-cyan-500 text-white' 
                : userData.activeTheme === 'sunset' 
                  ? 'bg-rose-500 text-white'
                  : userData.darkMode 
                    ? 'bg-slate-800 text-slate-400' 
                    : 'bg-gray-100 text-gray-500'
            }`}>
              <ChevronRight size={16} strokeWidth={3} />
            </div>
          </button>
        </div>

        {/* Delete Confirmation Toggle */}
        <div className={`border rounded-[24px] p-3.5 shadow-lg backdrop-blur-md transition-all duration-500 ${
          userData.activeTheme === 'ocean'
            ? 'bg-[#152A42]/40 border-cyan-500/20'
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/40 border-rose-500/20'
              : userData.darkMode 
                ? 'bg-slate-900 border-slate-800' 
                : 'bg-white border-gray-100'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                userData.activeTheme === 'ocean'
                  ? 'bg-cyan-500/10 text-cyan-400'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-rose-500/10 text-rose-400'
                    : userData.darkMode 
                      ? 'bg-orange-500/10 text-orange-400' 
                      : 'bg-orange-100 text-orange-600'
              }`}>
                <ShieldAlert size={20} />
              </div>
              <div>
                <h3 className={`font-bold text-sm leading-tight ${userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'}`}>{t('settings.confirmDeleteTitle')}</h3>
                <p className={`text-[10px] font-medium ${
                   userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 
                   userData.activeTheme === 'sunset' ? 'text-rose-500/40' :
                   userData.darkMode ? 'text-slate-500' : 'text-gray-400'
                } mt-1`}>{t('settings.confirmDeleteSubtitle')}</p>
              </div>
            </div>
            <button
              onClick={() => handleToggle('confirmDeleteTasks')}
              className={`relative w-12 h-7 rounded-full transition-all duration-300 ${
                userData.confirmDeleteTasks 
                  ? (userData.activeTheme === 'ocean' ? 'bg-cyan-500' : userData.activeTheme === 'sunset' ? 'bg-rose-500' : 'bg-orange-500') 
                  : 'bg-gray-200'
              }`}
            >
              <div className={`absolute w-5 h-5 rounded-full bg-white top-1 shadow-md transition-all duration-300 ${
                userData.confirmDeleteTasks ? 'translate-x-[22px]' : 'translate-x-1'
              }`} />
            </button>
          </div>
        </div>

        {/* Notifications Sub-menu Link */}
        <div className={`border rounded-[24px] p-3.5 shadow-lg backdrop-blur-md transition-all duration-500 ${
          userData.activeTheme === 'ocean'
            ? 'bg-[#152A42]/40 border-cyan-500/20'
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/40 border-rose-500/20'
              : userData.darkMode 
                ? 'bg-slate-900 border-slate-800' 
                : 'bg-white border-gray-100'
        }`}>
          <button 
            onClick={() => setShowNotificationsModal(true)}
            className="flex items-center justify-between w-full"
          >
            <div className="flex items-center gap-4 text-left">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                userData.activeTheme === 'ocean'
                  ? 'bg-cyan-500/10 text-cyan-400'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-rose-500/10 text-rose-400'
                    : userData.darkMode 
                      ? 'bg-blue-500/10 text-blue-400' 
                      : 'bg-blue-100 text-blue-600'
              }`}>
                <Bell size={20} />
              </div>
              <div>
                <h3 className={`font-bold text-sm leading-tight ${userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'}`}>{t('settings.notificationsTitle')}</h3>
                <p className={`text-[10px] font-medium ${
                   userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 
                   userData.activeTheme === 'sunset' ? 'text-rose-500/40' :
                   userData.darkMode ? 'text-slate-500' : 'text-gray-400'
                } mt-1`}>{t('settings.notificationsSubtitle')}</p>
              </div>
            </div>
            <div className={`p-2 rounded-full transition-all duration-300 ${
              userData.activeTheme === 'ocean' 
                ? 'bg-cyan-500 text-white' 
                : userData.activeTheme === 'sunset' 
                  ? 'bg-rose-500 text-white'
                  : userData.darkMode 
                    ? 'bg-slate-800 text-slate-400' 
                    : 'bg-gray-100 text-gray-500'
            }`}>
              <ChevronRight size={16} strokeWidth={3} />
            </div>
          </button>
        </div>
      </div>

      {/* Rewards & Themes Section */}
      <div className="space-y-4 mb-6">
        <h2 className={`text-xs font-black uppercase tracking-widest px-2 ${
          userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 
          userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
          userData.darkMode ? 'text-slate-500' : 'text-gray-400'
        }`}>
          {t('settings.rewardsTitle')}
        </h2>
        
        <div className="grid grid-cols-1 gap-4">
          {[
            { id: 'default', name: t('settings.themeOriginal'), level: 1, desc: t('settings.themeOriginalDesc'), color: 'bg-orange-500' },
            { id: 'ocean', name: t('settings.themeOcean'), level: 5, desc: t('settings.themeOceanDesc'), color: 'bg-blue-600' },
            { id: 'sunset', name: t('settings.themeSunset'), level: 10, desc: t('settings.themeSunsetDesc'), color: 'bg-rose-600' }
          ].map((theme) => {
            const isUnlocked = userData.unlockAllThemes || (userData.level >= theme.level);
            const isActive = userData.activeTheme === theme.id;
            
            return (
              <motion.button
                key={theme.id}
                whileTap={isUnlocked ? { scale: 0.98 } : {}}
                onClick={() => isUnlocked && onUpdateUser({ ...userData, activeTheme: theme.id })}
                disabled={!isUnlocked}
                className={`relative w-full p-3.5 rounded-[24px] border transition-all text-left flex items-center justify-between shadow-lg overflow-hidden backdrop-blur-md ${
                  isActive 
                    ? (userData.activeTheme === 'ocean' 
                        ? 'border-cyan-500 bg-cyan-500/10' 
                        : userData.activeTheme === 'sunset'
                          ? 'border-rose-500 bg-rose-500/10'
                          : userData.darkMode ? 'border-orange-500 bg-orange-500/5' : 'border-orange-400 bg-orange-50') 
                    : (userData.activeTheme === 'ocean'
                        ? 'bg-[#152A42]/40 border-cyan-500/10'
                        : userData.activeTheme === 'sunset'
                          ? 'bg-[#2D1B36]/40 border-rose-500/10'
                          : userData.darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-100')
                } ${!isUnlocked ? 'opacity-50 grayscale' : ''}`}
              >
                <div className="flex items-center gap-4 relative z-10">
                  <div className={`w-10 h-10 rounded-xl ${theme.color} flex items-center justify-center text-white shadow-lg`}>
                    <Palette size={20} />
                  </div>
                  <div>
                    <h3 className={`font-black text-sm ${userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'}`}>{theme.name}</h3>
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${
                      userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 
                      userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
                      userData.darkMode ? 'text-slate-500' : 'text-gray-400'
                    }`}>
                      {isUnlocked ? t('settings.unlocked') : `${t('settings.levelRequiredPrefix')} ${theme.level} ${t('settings.levelRequiredSuffix')}`}
                    </p>
                  </div>
                </div>

                <div className="relative z-10">
                  {isUnlocked ? (
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white shadow-md ${
                      userData.activeTheme === 'ocean' ? 'bg-cyan-500' : 
                      userData.activeTheme === 'sunset' ? 'bg-rose-500' : 'bg-green-500'
                    }`}>
                      <CheckCircle size={16} weight="fill" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gray-700 flex items-center justify-center text-white/50 border border-white/10">
                      <Lock size={12} />
                    </div>
                  )}
                </div>

                {/* Theme Preview Stripe */}
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 ${theme.color} opacity-30`} />
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Danger Zone */}
      <div className={`border rounded-[28px] p-6 mt-10 backdrop-blur-md transition-all duration-500 ${
        userData.activeTheme === 'ocean'
          ? 'bg-red-950/20 border-red-900/30'
          : userData.darkMode 
            ? 'bg-red-950/20 border-red-900/50' 
            : 'bg-red-50 border-red-100'
      }`}>
        <h3 className={`font-black mb-1.5 flex items-center gap-2 ${userData.darkMode ? 'text-red-400' : 'text-red-600'}`}>
          <AlertCircle size={18} />
          {t('settings.dangerZone')}
        </h3>
        <p className={`text-[11px] mb-5 ${userData.darkMode ? 'text-slate-500' : 'text-gray-500'}`}>
          {t('settings.dangerDesc')}
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="w-full py-3.5 bg-red-500 text-white font-black text-sm rounded-[20px] hover:bg-red-600 transition-all active:scale-95 flex items-center justify-center gap-3 shadow-lg shadow-red-500/20"
        >
          <Trash2 size={18} />
          {t('settings.deleteAll')}
        </button>

      </div>

        {/* Language Modal */}
      <AnimatePresence>
        {showLanguageModal && (
          <div className="fixed inset-0 z-110 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLanguageModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl transition-all duration-500 ${
                userData.activeTheme === 'ocean'
                  ? 'bg-[#0B1A2C] border border-cyan-500/30'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-[#1A1625] border border-rose-500/30'
                    : userData.darkMode 
                      ? 'bg-slate-900 border border-slate-800' 
                      : 'bg-white border border-gray-100'
              }`}
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className={`text-2xl font-black tracking-tight ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'text-white' : 'text-gray-900'}`}>{t('settings.languageBaseLabel')}</h3>
                  <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${userData.activeTheme === 'ocean' ? 'text-cyan-500/50' : userData.activeTheme === 'sunset' ? 'text-rose-500/50' : 'opacity-40'}`}>{t('settings.languageSubtitle')}</p>
                </div>
                <button 
                   onClick={() => setShowLanguageModal(false)}
                   className={`p-2 rounded-full transition-colors ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'hover:bg-white/10 text-white/50' : 'hover:bg-gray-100 text-gray-400'}`}
                >
                   <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {[
                  { id: 'es', label: '🇪🇸 Español' },
                  { id: 'en', label: '🇬🇧 English' }
                ].map((lang) => (
                  <button
                    key={lang.id}
                    onClick={() => {
                      setLanguage(lang.id);
                      setShowLanguageModal(false);
                    }}
                    className={`w-full p-4 rounded-3xl border transition-all text-left font-bold ${
                      language === lang.id
                        ? (userData.activeTheme === 'ocean' ? 'bg-cyan-500 text-white border-cyan-400 shadow-lg shadow-cyan-500/20' :
                           userData.activeTheme === 'sunset' ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/20' :
                           'bg-orange-500 text-white border-orange-400 shadow-lg shadow-orange-500/20')
                        : (userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset'
                            ? 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10' 
                            : 'bg-gray-50 border-transparent text-gray-700 hover:bg-gray-100')
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications Modal */}
      <AnimatePresence>
        {showNotificationsModal && (
          <div className="fixed inset-0 z-110 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNotificationsModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl transition-all duration-500 ${
                userData.activeTheme === 'ocean'
                  ? 'bg-[#0B1A2C] border border-cyan-500/30'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-[#1A1625] border border-rose-500/30'
                    : userData.darkMode 
                      ? 'bg-slate-900 border border-slate-800' 
                      : 'bg-white border border-gray-100'
              }`}
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h3 className={`text-2xl font-black tracking-tight ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'text-white' : 'text-gray-900'}`}>{t('settings.notifTitle')}</h3>
                  <p className={`text-[10px] font-black uppercase tracking-widest mt-1 ${userData.activeTheme === 'ocean' ? 'text-cyan-500/50' : userData.activeTheme === 'sunset' ? 'text-rose-500/50' : 'opacity-40'}`}>{t('settings.notifManage')}</p>
                </div>
                <button 
                   onClick={() => setShowNotificationsModal(false)}
                   className={`p-2 rounded-full transition-colors ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'hover:bg-white/10 text-white/50' : 'hover:bg-gray-100 text-gray-400'}`}
                >
                   <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                {[
                  { id: 'wellnessNotifications', icon: Bell, label: t('settings.notifWellness'), desc: t('settings.notifWellnessDesc'), color: 'indigo' },
                  { id: 'rechargeNotifications', icon: Droplet, label: t('settings.notifRecharge'), desc: t('settings.notifRechargeDesc'), color: 'blue' },
                  { id: 'focusNotifications', icon: Zap, label: t('settings.notifFocus'), desc: t('settings.notifFocusDesc'), color: 'orange' }
                ].map((notif) => (
                  <div key={notif.id} className={`p-4 rounded-3xl border transition-all ${
                    userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset'
                      ? 'bg-white/5 border-white/10'
                      : 'bg-gray-50 border-transparent'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-left">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          userData.activeTheme === 'ocean'
                            ? `bg-cyan-500/10 text-cyan-400`
                            : userData.activeTheme === 'sunset'
                              ? `bg-rose-500/10 text-rose-400`
                              : `bg-${notif.color}-500/10 text-${notif.color}-400`
                        }`}>
                          <notif.icon size={20} />
                        </div>
                        <div>
                          <h4 className={`font-bold text-sm leading-tight ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'text-white' : 'text-gray-900'}`}>{notif.label}</h4>
                          <p className="text-[10px] opacity-40 font-medium">{notif.desc}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggle(notif.id)}
                        className={`relative w-12 h-7 rounded-full transition-all duration-300 ${
                          userData[notif.id] 
                            ? (userData.activeTheme === 'ocean' ? 'bg-cyan-500' : userData.activeTheme === 'sunset' ? 'bg-rose-500' : 'bg-orange-500') 
                            : 'bg-gray-200'
                        }`}
                      >
                        <div className={`absolute w-5 h-5 rounded-full bg-white top-1 shadow-md transition-all duration-300 ${
                          userData[notif.id] ? 'translate-x-[22px]' : 'translate-x-1'
                        }`} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setShowNotificationsModal(false)}
                className={`w-full py-4 mt-8 font-black rounded-3xl transition-all shadow-lg active:scale-95 ${
                  userData.activeTheme === 'ocean' ? 'bg-cyan-500 text-white shadow-cyan-500/20' :
                  userData.activeTheme === 'sunset' ? 'bg-rose-500 text-white shadow-rose-500/20' :
                  userData.darkMode ? 'bg-orange-500 text-white' : 'bg-gray-900 text-white'
                }`}
              >
                {t('settings.gotIt')}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteModal(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl text-center ${
                userData.activeTheme === 'ocean'
                  ? 'bg-[#0B1A2C] border border-cyan-500/30'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-[#1A1625] border border-rose-500/30'
                    : userData.darkMode 
                      ? 'bg-slate-900 border border-slate-800' 
                      : 'bg-white'
              }`}
            >
              <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={40} />
              </div>
              <h3 className={`text-2xl font-black mb-3 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
                {t('settings.deleteAllConfirmTitle')}
              </h3>
              <p className={`text-sm mb-8 ${userData.darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {t('settings.deleteAllConfirmDesc')}
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleClearData}
                  className={`w-full py-4 text-white font-black rounded-3xl shadow-lg active:scale-95 transition-all ${
                    userData.activeTheme === 'sunset' 
                      ? 'bg-linear-to-r from-red-500 to-rose-700 shadow-red-900/40' 
                      : 'bg-red-500 shadow-red-500/20'
                  }`}
                >
                  {t('settings.deletePermanently')}
                </button>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className={`w-full py-4 font-black rounded-3xl transition-all ${
                    userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'bg-slate-800 text-white' : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {t('settings.cancel')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dev Tools Modal */}
      <AnimatePresence>
        {showDevTools && (
          <div className="fixed inset-0 z-110 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDevTools(false)}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl transition-all duration-500 ${
                userData.activeTheme === 'ocean'
                  ? 'bg-[#0B1A2C] border border-cyan-500/30'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-[#1A1625] border border-rose-500/30'
                    : userData.darkMode 
                      ? 'bg-slate-900 border border-cyan-500/30' 
                      : 'bg-white border border-gray-100'
              }`}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-cyan-500 uppercase tracking-tighter">Dev Options</h3>
                <button 
                   onClick={() => setShowDevTools(false)}
                   className="p-2 rounded-full hover:bg-white/10"
                >
                   <Lock size={18} className="text-slate-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex gap-2">
                  <button
                    onClick={() => onUpdateUser({ ...userData, level: 10, xp: 5000, isDevMode: true })}
                    className="flex-1 py-3 bg-cyan-600 text-white font-black text-[10px] rounded-2xl shadow-lg shadow-cyan-600/20 active:scale-95 transition-all"
                  >
                    MAX LEVEL (10)
                  </button>
                  <button
                    onClick={() => onUpdateUser({ ...userData, level: 1, xp: 0, isDevMode: false, unlockAllThemes: false })}
                    className="flex-1 py-3 bg-slate-700 text-white font-black text-[10px] rounded-2xl active:scale-95 transition-all"
                  >
                    RESET XP
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-black/20 border border-white/5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">Manual Level: {userData.level}</p>
                  <input 
                    type="range" 
                    min="1" 
                    max="10" 
                    value={userData.level}
                    onChange={(e) => onUpdateUser({ ...userData, level: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                  />
                </div>

                <button
                  onClick={() => onUpdateUser({ ...userData, unlockAllThemes: !userData.unlockAllThemes, isDevMode: true })}
                  className={`w-full py-4 font-black rounded-2xl transition-all border-2 ${
                    userData.unlockAllThemes 
                      ? 'bg-yellow-500/10 border-yellow-500 text-yellow-500 shadow-lg shadow-yellow-500/20' 
                      : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  {userData.unlockAllThemes ? '⚡ UNLOCK ALL: ACTIVE' : '⚡ UNLOCK ALL THEMES'}
                </button>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-black/20">
                   <span className="text-xs font-bold text-slate-400 uppercase">Dev Mode Border</span>
                   <button
                    onClick={() => updateDevMode(!userData.isDevMode)}
                    className={`relative w-12 h-6 rounded-full transition-all ${
                      userData.isDevMode ? 'bg-cyan-500' : 'bg-slate-700'
                    }`}
                  >
                    <div className={`absolute w-4 h-4 rounded-full bg-white top-1 transition-all ${
                      userData.isDevMode ? 'translate-x-7' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
              </div>

              <p className="text-[9px] font-black text-center mt-8 text-slate-600 uppercase tracking-[0.2em]">
                ZenPulse Engineering Tools
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* App Version Footer */}
      <div className="mt-12 mb-8 text-center">
        <button 
          onClick={handleDevClick}
          className={`text-[10px] font-black tracking-[0.4em] uppercase transition-all duration-700 hover:opacity-100 ${
            userData.activeTheme === 'ocean' ? 'text-cyan-900 opacity-40' :
            userData.activeTheme === 'sunset' ? 'text-rose-950 opacity-40' :
            userData.darkMode ? 'text-slate-800 opacity-20' : 'text-slate-300 opacity-40'
          }`}
        >
          ZenPulse v1.0.4-beta
        </button>
      </div>
    </div>
  );
};

export default Settings;
