import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, TrendingUp, CheckCircle2, Battery, 
  AlertCircle, Quote, ChevronLeft, ChevronRight,
  Target, Zap, Flame, Clock, PieChart, Shield
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const SummaryView = ({ userData, tasks }) => {
  const { t, language } = useLanguage();
  const [weekOffset, setWeekOffset] = useState(0);
  const [activeSegment, setActiveSegment] = useState(null);

  const getWeekRange = (offset) => {
    const today = new Date();
    const currentDay = today.getDay() || 7;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - (currentDay - 1) + (offset * 7));
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);
    endDate.setHours(23, 59, 59, 999);
    return { startDate, endDate };
  };

  const getStatsForOffset = (offset) => {
    const { startDate, endDate } = getWeekRange(offset);
    const weekTasks = tasks.filter(t => {
      if (t.status !== 'completed' || !t.completedAt) return false;
      const completedDate = new Date(t.completedAt);
      return completedDate >= startDate && completedDate <= endDate;
    });
    
    const dist = weekTasks.reduce((acc, curr) => ({
      ...acc,
      [curr.energy]: acc[curr.energy] + 1
    }), { high: 0, medium: 0, low: 0 });
    
    const total = weekTasks.length;
    // Balance calculation: how close is it to 33/33/33
    const balanceScore = total === 0 ? 0 : 100 - (
      Math.abs(33.3 - (dist.high/total*100)) + 
      Math.abs(33.3 - (dist.medium/total*100)) + 
      Math.abs(33.3 - (dist.low/total*100))
    ) / 1.33;

    const xpEarned = weekTasks.reduce((acc, t) => {
      const base = t.energy === 'high' ? 30 : t.energy === 'medium' ? 20 : 10;
      return acc + base;
    }, 0);

    return { total, dist, balanceScore, xpEarned, startDate, endDate };
  };

  const currentStats = getStatsForOffset(weekOffset);
  const oldestTask = tasks.filter(t => t.status === 'completed' && t.completedAt)
    .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt))[0];
  
  // Cap history at 4 weeks (offset -3) as per requirements
  const canGoBack = weekOffset > -3 && oldestTask && new Date(oldestTask.completedAt) < currentStats.startDate;
  const prevStats = getStatsForOffset(weekOffset - 1);

  const days = t('summary.days');
  
  const generateWeeklyData = () => {
    return days.map((day, index) => {
      const targetDate = new Date(currentStats.startDate);
      targetDate.setDate(currentStats.startDate.getDate() + index);
      const dateStr = targetDate.toISOString().split('T')[0];
      
      const dayTasks = tasks.filter((t) => {
        if (t.status !== "completed" || !t.completedAt) return false;
        // Convert the stored ISO string to a local Date object
        const completedDate = new Date(t.completedAt);
        // Format to YYYY-MM-DD in LOCAL time
        const localDateStr = `${completedDate.getFullYear()}-${String(completedDate.getMonth() + 1).padStart(2, "0")}-${String(completedDate.getDate()).padStart(2, "0")}`;
        return localDateStr === dateStr;
      });

      return {
        day,
        high: dayTasks.filter(t => t.energy === 'high').length,
        medium: dayTasks.filter(t => t.energy === 'medium').length,
        low: dayTasks.filter(t => t.energy === 'low').length,
        date: targetDate
      };
    });
  };

  const weeklyData = generateWeeklyData();
  const maxTasks = Math.max(5, ...weeklyData.map(d => d.high + d.medium + d.low));

  // Dynamic Insight Logic
  const getZennyInsight = () => {
    if (currentStats.total === 0) return t('summary.insightStart');
    
    const balanceDiff = currentStats.balanceScore - prevStats.balanceScore;
    
    if (balanceDiff > 10) return t('summary.insightBalance').replace('%', Math.round(balanceDiff));
    
    if ((currentStats.dist.high / currentStats.total) > 0.6) return t('summary.insightBurnout');
    
    if (userData.currentStreak >= 3) return t('summary.insightStreak').replace('%', `${userData.currentStreak} ${language === 'es' ? 'días' : 'days'}`);
    
    if (currentStats.total > 10) return t('summary.insightVolume');
    
    return t('summary.insightDefault');
  };

  const donutData = [
    { label: t('dashboard.high'), value: currentStats.dist.high, color: '#f97316', id: 'high' },
    { label: t('dashboard.medium'), value: currentStats.dist.medium, color: '#3b82f6', id: 'medium' },
    { label: t('dashboard.low'), value: currentStats.dist.low, color: '#10b981', id: 'low' }
  ].filter(d => d.value > 0);

  const totalSegments = donutData.reduce((acc, d) => acc + d.value, 0);
  let cumulativeValue = 0;

  const getWeekLabel = () => {
    if (weekOffset === 0) return t('summary.thisWeek');
    if (weekOffset === -1) return t('summary.lastWeek');
    return t('summary.weeksAgo').replace('%', Math.abs(weekOffset));
  };

  const getWeekDateRange = () => {
    const options = { month: 'short', day: 'numeric' };
    return `${currentStats.startDate.toLocaleDateString(undefined, options)} - ${currentStats.endDate.toLocaleDateString(undefined, options)}`;
  };

  return (
    <div className="min-h-screen bg-transparent px-6 pt-8 pb-32 overflow-x-hidden">
      <header className="mb-6">
        <h1 className="text-4xl font-black tracking-tighter mb-1">{t('summary.title')}</h1>
        <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${userData.darkMode ? 'text-slate-500' : 'text-gray-400'}`}>{t('summary.subtitle')}</p>
      </header>

      {/* Zenny Smart Insight - New Location */}
      <motion.div 
        key={weekOffset}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`mb-8 p-5 rounded-[32px] border flex gap-4 items-center transition-all duration-500 ${
          userData.activeTheme === 'ocean'
            ? 'bg-cyan-500/5 border-cyan-500/10'
            : userData.activeTheme === 'sunset'
              ? 'bg-rose-500/5 border-rose-500/10'
              : userData.darkMode 
                ? 'bg-indigo-500/5 border-indigo-500/10' 
                : 'bg-white shadow-sm border-gray-100'
        }`}
      >
        <div className="relative shrink-0">
          <img src="/assets/zenny-mid.png" className={`w-12 h-12 rounded-full border-2 ${
            userData.activeTheme === 'ocean' ? 'border-cyan-500/20' : 
            userData.activeTheme === 'sunset' ? 'border-rose-500/20' : 'border-indigo-500/20'
          }`} alt="Zenny" />
          <div className={`absolute -top-1 -right-1 rounded-full p-1 shadow-lg ${
            userData.activeTheme === 'ocean' ? 'bg-cyan-500' : 
            userData.activeTheme === 'sunset' ? 'bg-rose-500' : 'bg-indigo-500'
          }`}>
            <Quote size={8} className="text-white" />
          </div>
        </div>
        <p className={`text-xs font-medium leading-relaxed ${
          userData.activeTheme === 'ocean' ? 'text-cyan-100/70' : 
          userData.activeTheme === 'sunset' ? 'text-rose-100/70' :
          userData.darkMode ? 'text-slate-300' : 'text-slate-600'
        }`}>
          {getZennyInsight()}
        </p>
      </motion.div>

      {/* Bar Chart Section */}
      <div id="tour-progress-chart" className={`mb-8 p-6 rounded-[32px] border shadow-sm backdrop-blur-md transition-all duration-500 ${
        userData.activeTheme === 'ocean'
          ? 'bg-[#152A42]/60 border-cyan-500/20'
          : userData.activeTheme === 'sunset'
            ? 'bg-[#2D1B36]/60 border-rose-500/20'
            : userData.darkMode 
              ? 'bg-slate-900 border-slate-800' 
              : 'bg-white border-gray-100'
      }`}>
        <div className="flex flex-col gap-4 mb-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              {canGoBack && (
                <button 
                  onClick={() => setWeekOffset(prev => prev - 1)}
                  className={`p-1 rounded-full transition-all ${
                    userData.activeTheme === 'ocean'
                      ? 'bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20'
                      : userData.activeTheme === 'sunset'
                        ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                        : userData.darkMode 
                          ? 'bg-slate-800' 
                          : 'bg-slate-100'
                  } hover:scale-110 active:scale-90`}
                >
                  <ChevronLeft size={16} strokeWidth={3} />
                </button>
              )}
              <div className="flex flex-col">
                <h3 className={`text-[11px] font-black uppercase tracking-[0.2em] ${
                   userData.activeTheme === 'ocean' ? 'text-cyan-400/80' : 
                   userData.activeTheme === 'sunset' ? 'text-rose-400/80' : ''
                }`}>{getWeekLabel()}</h3>
                <span className={`text-[9px] font-bold opacity-30 ${
                   userData.activeTheme === 'ocean' ? 'text-cyan-100' : 
                   userData.activeTheme === 'sunset' ? 'text-rose-100' : ''
                }`}>{getWeekDateRange()}</span>
              </div>
              {weekOffset < 0 && (
                <button 
                  onClick={() => setWeekOffset(prev => prev + 1)}
                  className={`p-1 rounded-full transition-all ${
                    userData.activeTheme === 'ocean'
                      ? 'bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20'
                      : userData.activeTheme === 'sunset'
                        ? 'bg-rose-500/10 text-rose-400 hover:bg-rose-500/20'
                        : userData.darkMode 
                          ? 'bg-slate-800' 
                          : 'bg-slate-100'
                  } hover:scale-110 active:scale-90`}
                >
                  <ChevronRight size={16} strokeWidth={3} />
                </button>
              )}
            </div>
            
            <div className="flex gap-2.5">
               <div className="flex items-center gap-1">
                 <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                 <span className="text-[8px] font-black opacity-40">{t('dashboard.high')}</span>
               </div>
               <div className="flex items-center gap-1">
                 <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                 <span className="text-[8px] font-black opacity-40">{t('dashboard.medium')}</span>
               </div>
               <div className="flex items-center gap-1">
                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                 <span className="text-[8px] font-black opacity-40">{t('dashboard.low')}</span>
               </div>
            </div>
          </div>
        </div>

        <div className="h-48 flex items-end justify-between gap-2 px-1 relative">
          <AnimatePresence mode="wait">
            <motion.div 
              key={weekOffset}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, { offset, velocity }) => {
                const swipe = offset.x;
                if (swipe < -50 && weekOffset < 0) {
                  // Swipe Left -> Go Forward
                  setWeekOffset(prev => prev + 1);
                } else if (swipe > 50 && canGoBack) {
                  // Swipe Right -> Go Backward
                  setWeekOffset(prev => prev - 1);
                }
              }}
              className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 cursor-grab active:cursor-grabbing touch-none px-2"
            >
              {weeklyData.map((day, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full flex flex-col-reverse gap-0.5 rounded-t-lg overflow-hidden h-32">
                     <div 
                       style={{ height: `${(day.low / maxTasks) * 100}%` }}
                       className="bg-emerald-500 w-full transition-all duration-500" 
                     />
                     <div 
                       style={{ height: `${(day.medium / maxTasks) * 100}%` }}
                       className="bg-blue-500 w-full transition-all duration-500" 
                     />
                     <div 
                       style={{ height: `${(day.high / maxTasks) * 100}%` }}
                       className="bg-orange-500 w-full transition-all duration-500" 
                     />
                  </div>
                  <span className={`text-[10px] font-bold ${day.date.toLocaleDateString() === new Date().toLocaleDateString() ? 'text-blue-500' : 'opacity-40'}`}>
                    {day.day}
                  </span>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Distribution Section (SVG Donut + KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className={`p-6 rounded-[32px] border shadow-sm flex flex-col items-center backdrop-blur-md transition-all duration-500 ${
          userData.activeTheme === 'ocean'
            ? 'bg-[#152A42]/60 border-cyan-500/20'
            : userData.activeTheme === 'sunset'
              ? 'bg-[#2D1B36]/60 border-rose-500/20'
              : userData.darkMode 
                ? 'bg-slate-900 border-slate-800' 
                : 'bg-white border-gray-100'
        }`}>
           <h3 className={`text-[10px] font-black uppercase tracking-widest mb-6 self-start ${
             userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 
             userData.activeTheme === 'sunset' ? 'text-rose-500/60' : 'opacity-40'
           }`}>{t('summary.energyDistribution')}</h3>
           
           <div className="relative w-40 h-40 mb-6 group">
             <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
               {totalSegments === 0 ? (
                 <circle cx="50" cy="50" r="40" fill="none" strokeWidth="12" className={userData.darkMode ? 'stroke-slate-800' : 'stroke-gray-100'} />
               ) : (
                 donutData.map((seg, i) => {
                   const segmentLength = (seg.value / totalSegments) * 251.2; // 2 * PI * R
                   const dashOffset = 251.2 - segmentLength;
                   const rotation = (cumulativeValue / totalSegments) * 360;
                   cumulativeValue += seg.value;

                   return (
                     <motion.circle
                       key={seg.id}
                       initial={{ strokeDashoffset: 251.2 }}
                       animate={{ strokeDashoffset: dashOffset }}
                       transition={{ duration: 1, delay: i * 0.2 }}
                       cx="50" cy="50" r="40"
                       fill="none"
                       stroke={seg.color}
                       strokeWidth={activeSegment === seg.id ? "16" : "12"}
                       strokeDasharray="251.2"
                       style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '50% 50%' }}
                       className="cursor-pointer transition-all"
                       onClick={() => setActiveSegment(activeSegment === seg.id ? null : seg.id)}
                     />
                   );
                 })
               )}
             </svg>
             <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-2xl font-black">{currentStats.total}</span>
               <span className="text-[8px] font-black opacity-40 uppercase tracking-widest">{t('summary.tasksLabel')}</span>
             </div>
           </div>

           <div className="grid grid-cols-3 gap-2 w-full">
             {donutData.map(seg => (
               <button 
                 key={seg.id}
                 onClick={() => setActiveSegment(activeSegment === seg.id ? null : seg.id)}
                 className={`flex flex-col items-center p-2 rounded-2xl transition-all ${
                   activeSegment === seg.id ? (userData.darkMode ? 'bg-slate-800' : 'bg-gray-50') : ''
                 }`}
               >
                 <div className="w-2 h-2 rounded-full mb-1" style={{ backgroundColor: seg.color }} />
                 <span className="text-[10px] font-black">{Math.round((seg.value / totalSegments) * 100)}%</span>
                 <AnimatePresence>
                   {activeSegment === seg.id && (
                     <motion.span 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="text-[8px] font-bold opacity-50"
                      >
                        {seg.value} {t('summary.tasksLabel')}
                      </motion.span>
                   )}
                 </AnimatePresence>
               </button>
             ))}
           </div>
        </div>

        {/* Improved KPI Grid */}
        <div className="grid grid-cols-1 gap-4">
           {/* Streak Shield Card */}
           {userData.streakShield && (
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className={`p-5 rounded-[32px] border transition-all duration-500 backdrop-blur-md flex items-center justify-between col-span-full ${
                 userData.activeTheme === 'ocean'
                   ? 'bg-cyan-500/10 border-cyan-400/30 shadow-[0_0_20px_rgba(6,182,212,0.1)]'
                   : userData.activeTheme === 'sunset'
                     ? 'bg-rose-500/10 border-rose-400/30 shadow-[0_0_20px_rgba(244,63,94,0.1)]'
                     : userData.darkMode 
                       ? 'bg-indigo-500/10 border-indigo-500/20' 
                       : 'bg-indigo-50 border-indigo-100 shadow-sm'
               }`}
             >
               <div className="flex items-center gap-4">
                 <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                   userData.activeTheme === 'ocean' ? 'bg-cyan-500 text-white' : 
                   userData.activeTheme === 'sunset' ? 'bg-rose-500 text-white' : 
                   'bg-indigo-500 text-white'
                 }`}>
                   <Shield size={24} />
                 </div>
                 <div>
                   <p className={`text-[9px] font-black uppercase tracking-widest mb-0.5 ${userData.activeTheme === 'ocean' ? 'text-cyan-500/60' : 'opacity-40'}`}>{t('summary.streakShieldTitle')}</p>
                   <h4 className={`text-sm font-black ${
                     userData.activeTheme === 'ocean' ? 'text-cyan-400' : 
                     userData.activeTheme === 'sunset' ? 'text-rose-400' : 
                     'text-indigo-600'
                   }`}>{t('summary.protection')}: {userData.streakShield.daysRemaining}d</h4>
                 </div>
               </div>
               <div className={`px-4 py-2 rounded-2xl text-[10px] font-black animate-pulse ${
                  userData.activeTheme === 'ocean' ? 'bg-cyan-500/20 text-cyan-400' : 
                  userData.activeTheme === 'sunset' ? 'bg-rose-500/20 text-rose-400' : 
                  'bg-indigo-100 text-indigo-600'
               }`}>
                 {t('summary.active')}
               </div>
             </motion.div>
           )}

           {/* Focus Time Card (Mocked based on activity) */}
           <div className={`p-5 rounded-[32px] border transition-all duration-500 backdrop-blur-md flex items-center gap-4 ${
             userData.activeTheme === 'ocean'
               ? 'bg-[#152A42]/60 border-cyan-500/20'
               : userData.activeTheme === 'sunset'
                 ? 'bg-[#2D1B36]/60 border-rose-500/20'
                 : userData.darkMode 
                   ? 'bg-slate-900 border-slate-800' 
                   : 'bg-white border-gray-100 shadow-sm'
           }`}>
             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
               userData.activeTheme === 'ocean' ? 'bg-indigo-500/20 text-indigo-300' : userData.darkMode ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'
             }`}>
               <Clock size={24} />
             </div>
             <div>
               <p className={`text-[9px] font-black uppercase tracking-widest mb-0.5 ${userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 'opacity-40'}`}>{t('summary.totalFocus')}</p>
               <h4 className="text-lg font-black">{Math.floor(currentStats.total * 25 / 60)}h {currentStats.total * 25 % 60}m</h4>
             </div>
           </div>

           <div className={`p-5 rounded-[32px] border transition-all duration-500 backdrop-blur-md flex items-center gap-4 ${
             userData.activeTheme === 'ocean'
               ? 'bg-[#152A42]/60 border-cyan-500/20'
               : userData.activeTheme === 'sunset'
                 ? 'bg-[#2D1B36]/60 border-rose-500/20'
                 : userData.darkMode 
                   ? 'bg-slate-900 border-slate-800' 
                   : 'bg-white border-gray-100 shadow-sm'
           }`}>
             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
               userData.activeTheme === 'ocean' ? 'bg-orange-500/20 text-orange-400' : userData.darkMode ? 'bg-orange-500/10 text-orange-400' : 'bg-orange-50 text-orange-600'
             }`}>
               <Flame size={24} />
             </div>
             <div>
               <p className={`text-[9px] font-black uppercase tracking-widest mb-0.5 ${userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 'opacity-40'}`}>{t('summary.currentStreak')}</p>
               <h4 className="text-lg font-black">{userData.currentStreak} {language === 'es' ? 'Días' : 'Days'}</h4>
             </div>
           </div>

           <div className={`p-5 rounded-[32px] border transition-all duration-500 backdrop-blur-md flex items-center gap-4 ${
             userData.activeTheme === 'ocean'
               ? 'bg-[#152A42]/60 border-cyan-500/20'
               : userData.activeTheme === 'sunset'
                 ? 'bg-[#2D1B36]/60 border-rose-500/20'
                 : userData.darkMode 
                   ? 'bg-slate-900 border-slate-800' 
                   : 'bg-white border-gray-100 shadow-sm'
           }`}>
             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
               userData.activeTheme === 'ocean' ? 'bg-emerald-500/20 text-emerald-300' : userData.darkMode ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'
             }`}>
               <TrendingUp size={24} />
             </div>
             <div>
               <p className={`text-[9px] font-black uppercase tracking-widest mb-0.5 ${userData.activeTheme === 'ocean' ? 'text-cyan-500/40' : 'opacity-40'}`}>{t('summary.weeklyXP')}</p>
               <h4 className="text-lg font-black">+{currentStats.xpEarned} Flow</h4>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SummaryView;
