import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, FastForward, Rewind, Coffee, Repeat, Square, CheckSquare } from 'lucide-react';
import { showFocusNotification, clearFocusNotification } from '../utils/notifications';
import { useLanguage } from '../context/LanguageContext';

const FocusView = ({ tasks, onComplete, onUpdateTask, onBack, userData, energyLevel }) => {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [completeState, setCompleteState] = React.useState(false);
  const [direction, setDirection] = useState(1); // 1 for next, -1 for previous
  const [showXP, setShowXP] = useState(false);
  const [zennyMessage, setZennyMessage] = useState(null);

  const prevAllDone = React.useRef(false);

  // Pomodoro State
  const [isPomoActive, setIsPomoActive] = useState(false);
  const [pomoTime, setPomoTime] = useState(0);
  const [isRestPhase, setIsRestPhase] = useState(false);
  const [currentSession, setCurrentSession] = useState(1);

  const playZenBell = () => {
    const audio = new Audio('/assets/sounds/effects/campana-zen.mp3');
    audio.play().catch(err => console.log("Audio play failed:", err));
  };

  // Filter tasks to only show pending ones and ensure we have a valid list
  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const currentTask = pendingTasks[currentIndex];
  
  useEffect(() => {
    if (userData.focusNotifications && currentTask && !completeState) {
      showFocusNotification();
    }
    return () => clearFocusNotification();
  }, [currentTask, completeState, userData.focusNotifications]);

  // Sync Pomodoro when task changes
  useEffect(() => {
    if (currentTask?.pomodoro?.enabled) {
      setPomoTime(currentTask.pomodoro.focusTime * 60);
      setIsPomoActive(false);
      setIsRestPhase(false);
      setCurrentSession(1);
    }
  }, [currentTask?.id]);

  // Pomodoro Timer Logic
  useEffect(() => {
    let interval = null;
    if (isPomoActive && pomoTime > 0) {
      interval = setInterval(() => {
        setPomoTime(prev => prev - 1);
      }, 1000);
    } else if (isPomoActive && pomoTime === 0) {
      playZenBell();
      if (!isRestPhase) {
        // Switch to rest
        setIsRestPhase(true);
        setPomoTime(currentTask.pomodoro.restTime * 60);
      } else {
        // End of rest, check if more sessions
        if (currentSession < currentTask.pomodoro.sessions) {
          setIsRestPhase(false);
          setCurrentSession(prev => prev + 1);
          setPomoTime(currentTask.pomodoro.focusTime * 60);
        } else {
          setIsPomoActive(false); // Finished all sessions
        }
      }
    }
    return () => clearInterval(interval);
  }, [isPomoActive, pomoTime, isRestPhase, currentSession, currentTask?.pomodoro]);

  const handleNext = () => {
    setDirection(1);
    if (currentIndex < pendingTasks.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const handleBackTask = () => {
    setDirection(-1);
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const toggleSubtask = (subtaskId) => {
    if (!currentTask || !currentTask.subtasks) return;
    const newSubtasks = currentTask.subtasks.map(st => 
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    onUpdateTask(currentTask.id, { subtasks: newSubtasks });
  };

  const allSubtasksDone = !currentTask?.subtasks?.length || currentTask.subtasks.every(st => st.completed);
  const subtasksCount = currentTask?.subtasks?.length || 0;
  const completedSubtasksCount = currentTask?.subtasks?.filter(st => st.completed).length || 0;
  const progressPercent = subtasksCount > 0 ? (completedSubtasksCount / subtasksCount) * 100 : 0;

  useEffect(() => {
    if (subtasksCount > 0 && allSubtasksDone && !prevAllDone.current) {
      setZennyMessage(t('focus.subtasksDone'));
      const timer = setTimeout(() => setZennyMessage(null), 4000);
      return () => clearTimeout(timer);
    }
    prevAllDone.current = allSubtasksDone;
  }, [allSubtasksDone, subtasksCount, t]);

  const handleTaskComplete = () => {
    if (!currentTask) return;
    
    // Show XP indicator
    setShowXP(true);
    
    // Process completion after a short delay for the XP indicator
    setTimeout(() => {
      onComplete(currentTask.id);
      setShowXP(false);
      
      // Check if there are more tasks in the filtered list (excluding the one we just completed)
      // Since 'pendingTasks' is derived from 'tasks' prop, we check if there's anything else.
      const remainingTasks = pendingTasks.filter(t => t.id !== currentTask.id);
      
      if (remainingTasks.length > 0) {
        // If there are more tasks, move to the next one or adjust index
        setDirection(1);
        if (currentIndex >= remainingTasks.length) {
          setCurrentIndex(0);
        }
        // If we staying at the same index, it will naturally point to the "next" item in the now-shorter list
      } else {
        // Only show success state if no tasks are left
        setCompleteState(true);
      }
    }, 800);
  };

  const handleDragEnd = (event, info) => {
    const swipeThreshold = 50;
    if (info.offset.x < -swipeThreshold) {
      handleNext();
    } else if (info.offset.x > swipeThreshold) {
      handleBackTask();
    }
  };

  const energyColors = {
    high: { bg: 'from-orange-500 to-amber-500', text: 'text-orange-600', border: 'border-orange-200', light: 'bg-orange-500/10', glow: 'shadow-orange-500/20' },
    medium: { bg: 'from-blue-500 to-indigo-500', text: 'text-blue-600', border: 'border-blue-200', light: 'bg-blue-500/10', glow: 'shadow-blue-500/20' },
    low: { bg: 'from-emerald-500 to-teal-500', text: 'text-emerald-600', border: 'border-emerald-200', light: 'bg-emerald-500/10', glow: 'shadow-emerald-500/20' }
  };

  const theme = energyColors[energyLevel] || energyColors.medium;

  return (
    <div className={`min-h-screen flex flex-col relative overflow-hidden transition-colors duration-500 ${
      userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C]' :
      userData.activeTheme === 'sunset' ? 'bg-[#1A1625]' :
      userData.darkMode ? 'bg-slate-950' : 'bg-gray-50'
    }`}>
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 p-6 z-10 flex items-center">
        <button 
          onClick={() => onBack('home')}
          className={`p-3 rounded-full shadow-sm transition-all ${
            userData.activeTheme === 'ocean' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
            userData.activeTheme === 'sunset' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
            userData.darkMode ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-white text-gray-800 hover:bg-gray-100'
          }`}
        >
          <ArrowLeft size={24} />
        </button>
        <span className={`ml-4 font-bold text-lg capitalize ${
          userData.activeTheme === 'ocean' ? 'text-cyan-100' :
          userData.activeTheme === 'sunset' ? 'text-rose-100' :
          userData.darkMode ? 'text-gray-300' : 'text-gray-500'
        }`}>
          {t('focus.modeTitle')} • {energyLevel === 'high' ? t('focus.energyHigh') : energyLevel === 'medium' ? t('focus.energyMedium') : t('focus.energyLow')}
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 pt-20">
        <AnimatePresence mode="wait">
          {!currentTask || completeState ? (
            /* Empty State / Success */
            <motion.div 
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center max-w-sm"
            >
              <div className="relative inline-block mb-8">
                <img 
                  src={completeState ? "/assets/zenny-high.png" : "/assets/zenny-low.png"} 
                  alt="ZenFlow Mascot"
                  className={`w-40 h-40 rounded-full object-cover shadow-2xl mx-auto ring-4 ${
                    userData.activeTheme === 'ocean' ? 'ring-cyan-500/20' :
                    userData.activeTheme === 'sunset' ? 'ring-rose-500/20' : 'ring-orange-500/20'
                  }`}
                />
                <div className={`absolute -bottom-2 -right-2 w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-lg animate-bounce ${
                  userData.activeTheme === 'ocean' ? 'bg-cyan-500' :
                  userData.activeTheme === 'sunset' ? 'bg-rose-500' :
                  userData.darkMode ? 'bg-emerald-500' : 'bg-emerald-400'
                }`}>
                  {completeState ? '🏆' : '✨'}
                </div>
              </div>
              <h2 className={`text-2xl font-bold mb-4 ${
                userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                {completeState ? t('focus.missionAccomplished') : t('focus.batteryOptimized')}
              </h2>
              <p className={`mb-8 ${
                userData.activeTheme === 'ocean' ? 'text-cyan-500/60' :
                userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
                userData.darkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {completeState 
                  ? t('focus.taskSuccess')
                  : t('focus.noTasksLevel')}
              </p>
              <div className="flex flex-col gap-4 items-center">
                  <button 
                    onClick={() => onBack('tasks')}
                    className={`w-full px-8 py-3 rounded-full font-bold shadow-lg transition-all active:scale-95 text-white flex items-center justify-center gap-2 ${
                      userData.activeTheme === 'sunset' ? 'bg-linear-to-r from-orange-400 to-rose-600 shadow-rose-900/40' :
                      userData.activeTheme === 'ocean' ? 'bg-cyan-600 shadow-cyan-900/40' :
                      'bg-linear-to-r from-orange-400 to-orange-600'
                    }`}
                  >
                    <span>{t('focus.addTask')}</span>
                  </button>
                  <button 
                    onClick={() => onBack()}
                    className={`w-full px-8 py-3 rounded-full font-bold shadow-lg transition-transform active:scale-95 ${
                      userData.activeTheme === 'ocean' ? 'bg-[#152A42] text-cyan-100 hover:bg-[#1C3A5A]' :
                      userData.activeTheme === 'sunset' ? 'bg-[#2D1B36] text-rose-100 hover:bg-[#3D2548]' :
                      userData.darkMode 
                        ? 'bg-gray-800 text-white hover:bg-gray-700' 
                        : 'bg-white text-gray-800 hover:bg-gray-100'
                    }`}
                  >
                    {t('focus.chooseAnother')}
                  </button>
              </div>
            </motion.div>
          ) : (
            /* Task Card */
            <motion.div
              key={currentTask.id}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={handleDragEnd}
              initial={{ x: direction * 160, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: direction * -160, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className={`w-full max-w-sm rounded-[40px] p-8 pt-12 shadow-2xl relative h-auto max-h-[85vh] flex flex-col ${
                userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C] border border-cyan-500/20' :
                userData.activeTheme === 'sunset' ? 'bg-[#1A1625] border border-rose-500/20' :
                userData.darkMode ? 'bg-gray-800' : 'bg-white'
              }`}
            >
              {/* XP Floating Indicator */}
              <AnimatePresence>
                {showXP && (
                  <motion.div
                    initial={{ y: 0, opacity: 0, scale: 0.5 }}
                    animate={{ y: -100, opacity: 1, scale: 1.5 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none"
                  >
                    <span className="text-4xl font-black text-orange-500 drop-shadow-[0_4px_12px_rgba(249,115,22,0.5)]">
                      +{energyLevel === 'high' ? '30' : energyLevel === 'medium' ? '20' : '10'} XP
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* Decorative Background Blur (Clipped) */}
              <div className="absolute inset-0 overflow-hidden rounded-[40px] pointer-events-none">
                <div className={`absolute -top-20 -right-20 w-64 h-64 bg-linear-to-br ${theme.bg} rounded-full opacity-20 blur-3xl`} />
              </div>
              
              <div className="relative z-10 flex flex-col h-full">
                <div className="mb-4 shrink-0">
                  <div className={`relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase ${
                    userData.darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-500'
                  }`}>
                    <AnimatePresence>
                      {zennyMessage && (
                         <motion.div
                           initial={{ opacity: 0, scale: 0.8, x: -20 }}
                           animate={{ opacity: 1, scale: 1, x: 0 }}
                           exit={{ opacity: 0, scale: 0.8 }}
                           onClick={() => setZennyMessage(null)}
                           className={`absolute -top-16 left-0 p-3 rounded-2xl shadow-xl z-50 min-w-[180px] border transition-colors cursor-pointer ${
                             userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C] border-cyan-500/30 text-white shadow-cyan-500/20' :
                             userData.activeTheme === 'sunset' ? 'bg-[#1A1625] border-rose-500/30 text-white shadow-rose-500/20' :
                             userData.darkMode ? 'bg-slate-900 border-indigo-500/30 text-white' : 'bg-white border-indigo-100 text-gray-800'
                           }`}
                         >
                           <p className="text-[10px] font-bold leading-relaxed">
                             {zennyMessage}
                           </p>
                           <div className={`absolute -bottom-1.5 left-6 w-3 h-3 rotate-45 border-r border-b ${
                             userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C] border-cyan-500/30' :
                             userData.activeTheme === 'sunset' ? 'bg-[#1A1625] border-rose-500/30' :
                             userData.darkMode ? 'bg-slate-900 border-indigo-500/30' : 'bg-white border-indigo-100'
                           }`} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    <img 
                      src={`/assets/zenny-${energyLevel === 'high' ? 'high' : energyLevel === 'medium' ? 'mid' : 'low'}.png`}
                      alt="Mini Zenny" 
                      className={`w-6 h-6 rounded-full ${
                        userData.activeTheme === 'ocean' ? 'ring-2 ring-cyan-500/20' :
                        userData.activeTheme === 'sunset' ? 'ring-2 ring-rose-500/20' : ''
                      }`}
                    />
                    {t('focus.taskNumber').replace('%', currentIndex + 1)}
                  </div>
                </div>

                <div className="shrink-0 mb-4">
                  <h3 className={`text-3xl font-black leading-tight mb-2 ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'text-white' : 'text-gray-800'}`}>
                    {currentTask.text}
                  </h3>

                  {currentTask.description && (
                    <p className={`text-sm ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'text-slate-100/60' : 'text-gray-500'} line-clamp-2`}>
                      {currentTask.description}
                    </p>
                  )}
                </div>

                {currentTask.subtasks && currentTask.subtasks.length > 0 && (
                  <div className="flex-1 flex flex-col min-h-0 mb-6">
                    <div className="flex justify-between items-center mb-2 shrink-0">
                      <span className={`text-[10px] font-black uppercase tracking-widest transition-colors duration-300 ${
                        progressPercent === 100 ? theme.text : (userData.darkMode ? 'text-slate-500' : 'text-gray-400')
                      }`}>
                        {t('focus.progress').replace('%', completedSubtasksCount).replace('%', subtasksCount)}
                      </span>
                      <span className={`text-[10px] font-bold ${theme.text}`}>
                        {Math.round(progressPercent)}%
                      </span>
                    </div>
                    <div className={`w-full h-1.5 rounded-full ${userData.darkMode ? 'bg-gray-700' : 'bg-gray-100'} overflow-hidden mb-4 shrink-0`}>
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        className={`h-full bg-linear-to-r ${theme.bg}`}
                      />
                    </div>
                    
                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2.5 pb-2">
                      {currentTask.subtasks.map(st => (
                        <button
                          key={st.id}
                          onClick={() => toggleSubtask(st.id)}
                          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 border ${
                            st.completed 
                              ? (userData.activeTheme === 'ocean' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' :
                                 userData.activeTheme === 'sunset' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                 userData.darkMode 
                                  ? `${theme.light} ${theme.text} border-transparent` 
                                  : 'bg-slate-50 border-transparent')
                              : (userData.activeTheme === 'ocean' ? 'bg-[#152A42]/40 border-cyan-500/10 text-cyan-800' :
                                 userData.activeTheme === 'sunset' ? 'bg-[#2D1B36]/40 border-rose-500/10 text-rose-800' :
                                 userData.darkMode 
                                  ? 'bg-gray-700/50 text-gray-400 border-gray-700' 
                                  : 'bg-white text-slate-700 border-slate-100 shadow-sm hover:border-slate-200')
                          }`}
                        >
                          <div className={`transition-colors duration-300 ${st.completed ? theme.text : (userData.darkMode ? 'text-slate-600' : 'text-slate-300')}`}>
                            {st.completed ? <CheckSquare size={20} /> : <Square size={20} />}
                          </div>
                          <span className={`text-sm font-bold text-left flex-1 ${
                            st.completed 
                              ? 'line-through opacity-50' 
                              : userData.darkMode ? 'text-slate-300' : 'text-slate-700'
                          }`}>
                            {st.text}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="shrink-0 mt-auto">
                  {currentTask.recurrence && currentTask.recurrence.type !== 'none' && (
                    <div className="flex items-center gap-2 mb-6 opacity-60">
                      <Repeat size={16} className="text-orange-500" />
                      <span className="text-xs font-bold uppercase tracking-widest">
                        {currentTask.recurrence.type === 'daily' ? t('tasks.repeatDaily') : 
                         currentTask.recurrence.type === 'weekly' ? t('tasks.repeatWeekly') : 
                         currentTask.recurrence.type === 'monthly' ? t('tasks.repeatMonthly') :
                         currentTask.recurrence.type === 'days' ? `${t('tasks.repeatDays')} (${currentTask.recurrence.days.length})` :
                         `${t('tasks.repeatEvery')} ${currentTask.recurrence.interval} ${t('tasks.repeatDaysLabel')}`}
                      </span>
                    </div>
                  )}

                  {/* Pomodoro Timer UI */}
                  {currentTask.pomodoro?.enabled && (
                    <div className={`mb-6 p-4 rounded-3xl border ${
                      isRestPhase 
                        ? (userData.darkMode ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-emerald-50 border-emerald-100')
                        : (userData.darkMode ? 'bg-orange-500/10 border-orange-500/20' : 'bg-orange-50 border-orange-100')
                    } transition-colors duration-500`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-[10px] font-black uppercase tracking-widest ${isRestPhase ? 'text-emerald-500' : 'text-orange-500'}`}>
                          {isRestPhase ? t('focus.pomoResting') : t('focus.pomoFocus').replace('%', currentSession).replace('%', currentTask.pomodoro.sessions)}
                        </span>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setIsPomoActive(!isPomoActive)}
                            className={`p-2 rounded-full ${isRestPhase ? 'bg-emerald-500' : 'bg-orange-500'} text-white shadow-lg active:scale-90 transition-all`}
                          >
                            {isPomoActive ? (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                            ) : (
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="flex items-baseline gap-1 justify-center">
                        <span className={`text-3xl font-black ${userData.darkMode ? 'text-white' : 'text-gray-800'}`}>
                          {Math.floor(pomoTime / 60)}:{String(pomoTime % 60).padStart(2, '0')}
                        </span>
                      </div>
                      
                      {/* Progress Bar inside Pomodoro */}
                      <div className="mt-3 w-full h-1 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className={`h-full ${isRestPhase ? 'bg-emerald-500' : 'bg-orange-500'}`}
                          initial={false}
                          animate={{ 
                            width: `${(pomoTime / ((isRestPhase ? currentTask.pomodoro.restTime : currentTask.pomodoro.focusTime) * 60)) * 100}%` 
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid gap-4">
                    <button
                      onClick={handleTaskComplete}
                      disabled={!allSubtasksDone}
                      className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg bg-linear-to-r ${theme.bg} flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:pointer-events-none`}
                    >
                      <Check size={24} />
                      {allSubtasksDone ? t('focus.done') : t('focus.completeSubtasks')}
                    </button>
                    
                    <div className="flex gap-3">
                      {currentIndex > 0 && (
                        <button
                          onClick={handleBackTask}
                          className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all border-2 ${
                            userData.darkMode 
                              ? 'bg-transparent border-gray-700 text-gray-400 hover:bg-gray-700' 
                              : 'bg-transparent border-gray-100 text-gray-400 hover:bg-gray-50'
                          }`}
                        >
                          <Rewind size={20} />
                          {t('focus.previous')}
                        </button>
                      )}
                      
                      {pendingTasks.length > 1 && (
                        <button
                          onClick={handleNext}
                          className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                            userData.darkMode 
                              ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          <FastForward size={20} />
                          {t('focus.next')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FocusView;
