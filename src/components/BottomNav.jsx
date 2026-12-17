import React from 'react';
import { Home, CheckSquare, Settings, BarChart3 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const BottomNav = ({ activeTab, setActiveTab, userData }) => {
  const { t } = useLanguage();
  const isDark = userData?.darkMode;

  const tabs = [
    { id: 'home', icon: Home, label: t('nav.home') },
    { id: 'tasks', icon: CheckSquare, label: t('nav.tasks') },
    { id: 'progress', icon: BarChart3, label: t('nav.progress') },
    { id: 'settings', icon: Settings, label: t('nav.settings') },
  ];

  return (
    <nav className={`flex justify-around items-center h-20 pb-safe transition-all duration-500 border-t ${
      userData?.activeTheme === 'ocean'
        ? 'bg-[#050B14] border-cyan-950/20 shadow-[0_-8px_40px_rgba(0,0,0,0.8)]'
        : userData?.activeTheme === 'sunset'
          ? 'bg-[#0D0C14] border-rose-950/20 shadow-[0_-8px_40px_rgba(0,0,0,0.8)]'
          : isDark 
            ? 'bg-[#0F172A] border-slate-800/60 shadow-[0_-8px_40px_rgba(0,0,0,0.5)]' 
            : 'bg-white/80 backdrop-blur-xl border-slate-100 shadow-[0_-4px_20px_rgba(0,0,0,0.03)]'
    }`}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const isOcean = userData?.activeTheme === 'ocean';
        return (
          <button
            key={tab.id}
            id={`nav-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className="flex flex-col items-center justify-center w-full relative transition-all group"
          >
            <div className={`p-1 px-5 rounded-full mb-1 transition-all duration-300 ${
              isActive 
                ? (isOcean ? 'bg-cyan-500/20 text-cyan-400 scale-110' : userData?.activeTheme === 'sunset' ? 'bg-rose-500/20 text-rose-400 scale-110' : isDark ? 'bg-orange-500/20 text-orange-400 scale-110' : 'bg-orange-100 text-orange-600 scale-110')
                : (isOcean ? 'text-cyan-500/30 group-hover:text-cyan-400' : userData?.activeTheme === 'sunset' ? 'text-rose-500/30 group-hover:text-rose-400' : isDark ? 'text-slate-500 group-hover:text-slate-300' : 'text-gray-400 group-hover:text-gray-600')
            }`}>
              <tab.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            
            <span className={`text-[11px] font-bold transition-all duration-300 tracking-tight ${
              isActive 
                ? (isOcean ? 'text-cyan-100' : userData?.activeTheme === 'sunset' ? 'text-rose-100' : isDark ? 'text-white' : 'text-gray-900') 
                : (isOcean ? 'text-cyan-500/40 group-hover:text-cyan-300' : userData?.activeTheme === 'sunset' ? 'text-rose-500/40 group-hover:text-rose-300' : isDark ? 'text-slate-500' : 'text-gray-400')
            }`}>
              {tab.label}
            </span>
            
            {isActive && (
              <div className={`absolute top-0 w-8 h-1 rounded-b-full ${
                isDark ? 'bg-orange-500/40' : 'bg-orange-500'
              } hidden`} />
            )}
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;
