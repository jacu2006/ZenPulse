import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Dashboard from './components/Dashboard';
import TaskDeposit from './components/TaskDeposit';
import FocusView from './components/FocusView';
import Settings from './components/Settings';
import LevelDetails from './components/LevelDetails';
import RechargeMode from './components/RechargeMode';
import Onboarding from './components/Onboarding';
import Tour from './components/Tour';
import SummaryView from './components/SummaryView';
import BottomNav from './components/BottomNav';
import { useLanguage } from './context/LanguageContext';
import confetti from 'canvas-confetti';
import { X, Check, Bell, Trash2 } from 'lucide-react';
import { 
  scheduleTaskReminder, 
  requestNotificationPermission, 
  scheduleDailyReminder,
  clearRechargeNotification,
  clearFocusNotification
} from './utils/notifications';

const AVATARS = [
  { id: 'energia', src: '/assets/avatars/zenny-energia.png', labelKey: 'avatars.energia' },
  { id: 'enfoque', src: '/assets/avatars/zenny-enfoque.png', labelKey: 'avatars.enfoque' },
  { id: 'zen', src: '/assets/avatars/zenny-zen.png', labelKey: 'avatars.zen' },
  { id: 'cool', src: '/assets/avatars/zenny-cool.png', labelKey: 'avatars.cool' },
  { id: 'descanso', src: '/assets/avatars/zenny-descanso.png', labelKey: 'avatars.descanso' },
  { id: 'victoria', src: '/assets/avatars/zenny-victoria.png', labelKey: 'avatars.victoria' },
];

const INITIAL_TASKS = [
  { id: 1, text: "Preparar presentación estratégica", energy: 'high', status: 'pending', dueDate: new Date().toISOString().split('T')[0], isDefault: true },
  { id: 2, text: "Revisar correos y Slack", energy: 'medium', status: 'pending', dueDate: new Date().toISOString().split('T')[0], isDefault: true },
  { id: 3, text: "Organizar carpetas del proyecto", energy: 'low', status: 'pending', dueDate: new Date().toISOString().split('T')[0], isDefault: true },
];

const LEVEL_THRESHOLDS = [
  0, 150, 350, 600, 1000, 1500, 2100, 2800, 3600, 4500
];

const calculateLevel = (xp) => {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    } else {
      break;
    }
  }
  return level;
};

function App() {
  const { t } = useLanguage();
  const [userData, setUserData] = useState(() => {
    try {
      const savedUser = localStorage.getItem('zenflow_user_v2');
      const baseData = savedUser ? JSON.parse(savedUser) : {};
      
      const defaults = {
        name: localStorage.getItem('zenflow_user_name') || '',
        xp: Number(localStorage.getItem('zenflow_xp')) || 0,
        darkMode: false,
        confirmDeleteTasks: true,
        dailyBalance: { high: false, medium: false, low: false },
        currentStreak: Number(localStorage.getItem('zenflow_streak')) || 0,
        lastStreakDate: localStorage.getItem('zenflow_last_streak_date') || null,
        tasksCompletedToday: Number(localStorage.getItem('zenflow_tasks_today')) || 0,
        lastActiveDate: new Date().toLocaleDateString(),
        lastBonusDate: null,
        resetMessage: null,
        activeTheme: 'default',
        isDevMode: false,
        unlockAllThemes: false,
        avatar: '/assets/avatars/zenny-energia.png',
        themeMode: 'system',
        wellnessNotifications: true,
        rechargeNotifications: true,
        focusNotifications: true,
        streakShield: null, // { daysRemaining: 2, type: 1, earnedAt: 'ISO' }
        streakCompletions: { low: 0, medium: 0, high: 0 },
        hasCompletedTour: false
      };

      const merged = { ...defaults, ...baseData };
      return {
        ...merged,
        level: calculateLevel(merged.xp)
      };
    } catch (e) {
      console.error("Failed to load user data:", e);
      return {
        name: '',
        xp: 0,
        level: 1,
        darkMode: false,
        confirmDeleteTasks: true,
        dailyBalance: { high: false, medium: false, low: false },
        currentStreak: 0,
        tasksCompletedToday: 0,
        lastActiveDate: new Date().toLocaleDateString()
      };
    }
  });
  
  const [levelUpData, setLevelUpData] = useState(null);

  const [currentView, setCurrentView] = useState(() => {
    if (!userData.name) return 'onboarding';
    return 'home';
  });

  const [isTourActive, setIsTourActive] = useState(() => {
    return userData.name && !userData.hasCompletedTour && userData.hasPromptedNotifications;
  });

  useEffect(() => {
    if (userData.wellnessNotifications) {
      scheduleDailyReminder(true);
    }
  }, []);

  // System Theme Sync logic
  useEffect(() => {
    if (userData.themeMode === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleSystemThemeChange = (e) => {
        setUserData(prev => prev.themeMode === 'system' ? { ...prev, darkMode: e.matches } : prev);
      };
      
      // Sync initial state
      setUserData(prev => ({ ...prev, darkMode: mediaQuery.matches }));
      
      mediaQuery.addEventListener('change', handleSystemThemeChange);
      return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
    }
  }, [userData.themeMode]);

  const [showAvatarModal, setShowAvatarModal] = useState(false);

  const handleOpenAvatarSelector = () => setShowAvatarModal(true);
  
  const handleAvatarSelect = (avatarSrc) => {
    setUserData(prev => ({ ...prev, avatar: avatarSrc }));
    setShowAvatarModal(false);
  };

  const [showNotificationPrompt, setShowNotificationPrompt] = useState(false);

  useEffect(() => {
    if (userData.name && !userData.hasPromptedNotifications) {
      setTimeout(() => setShowNotificationPrompt(true), 2000);
    }
  }, [userData.name, userData.hasPromptedNotifications]);

  const handleAcceptNotifications = async () => {
    const granted = await requestNotificationPermission();
    setUserData(prev => ({ ...prev, hasPromptedNotifications: true, wellnessNotifications: granted }));
    setShowNotificationPrompt(false);
    if (!userData.hasCompletedTour) {
      setTimeout(() => setIsTourActive(true), 500);
    }
    if (granted) {
      scheduleDailyReminder(true);
    }
  };

  const handleDeclineNotifications = () => {
    setUserData(prev => ({ ...prev, hasPromptedNotifications: true, wellnessNotifications: false }));
    setShowNotificationPrompt(false);
    if (!userData.hasCompletedTour) {
      setTimeout(() => setIsTourActive(true), 500);
    }
  };

  useEffect(() => {
    const validViews = ['onboarding', 'tour', 'home', 'tasks', 'settings', 'focus', 'recharge', 'progress'];
    if (!validViews.includes(currentView)) {
      setCurrentView('home');
    }
  }, [currentView]);

  const handleTourComplete = () => {
    setUserData(prev => ({ ...prev, hasCompletedTour: true }));
    setIsTourActive(false);
    setCurrentView('home');
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#10b981', '#f59e0b']
    });
  };

  const [selectedEnergy, setSelectedEnergy] = useState(null);
  const [showLevelDetails, setShowLevelDetails] = useState(false);
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('zenflow_tasks_v3');
      return saved ? JSON.parse(saved) : INITIAL_TASKS;
    } catch (e) {
      return INITIAL_TASKS;
    }
  });

  const [showBalanceBonus, setShowBalanceBonus] = useState(false);
  const [showUndo, setShowUndo] = useState(false);
  const [lastDeletedTask, setLastDeletedTask] = useState(null);
  const [undoTimer, setUndoTimer] = useState(null);

  useEffect(() => {
    localStorage.setItem('zenflow_user_v2', JSON.stringify(userData));
    localStorage.setItem('zenflow_user_name', userData.name);
    localStorage.setItem('zenflow_xp', userData.xp.toString());
    localStorage.setItem('zenflow_streak', userData.currentStreak.toString());
    localStorage.setItem('zenflow_tasks_today', userData.tasksCompletedToday.toString());
    if (userData.lastStreakDate) localStorage.setItem('zenflow_last_streak_date', userData.lastStreakDate);
  }, [userData]);

  useEffect(() => {
    localStorage.setItem('zenflow_tasks_v3', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const today = new Date();
    const todayStr = today.toLocaleDateString();

    if (userData.lastActiveDate !== todayStr) {
      const lastActive = new Date(userData.lastActiveDate);
      const diffTime = Math.abs(today - lastActive);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      const isConsecutive = diffDays <= 1;
      const shieldDays = userData.streakShield?.daysRemaining || 0;
      const isProtected = diffDays <= (shieldDays + 1);

      setUserData(prev => {
        let newStreak = prev.currentStreak;
        let newShield = prev.streakShield;
        let newCompletions = prev.streakCompletions;

        if (isConsecutive) {
          // Normal flow
        } else if (isProtected) {
          // Shield used
          const daysToConsume = diffDays - 1;
          newShield = {
            ...prev.streakShield,
            daysRemaining: Math.max(0, prev.streakShield.daysRemaining - daysToConsume)
          };
          if (newShield.daysRemaining === 0) newShield = null;
        } else {
          newShield = null;
          newCompletions = { low: 0, medium: 0, high: 0 };
        }

        return {
          ...prev,
          lastActiveDate: todayStr,
          dailyBalance: { high: false, medium: false, low: false },
          tasksCompletedToday: 0,
          currentStreak: newStreak,
          streakShield: newShield,
          streakCompletions: newCompletions,
          resetMessage: !isConsecutive && !isProtected && prev.currentStreak > 0 
            ? t('app.streakBroken') 
            : (isProtected && !isConsecutive ? t('app.streakShieldProtected').replace('%', prev.currentStreak) : null)
        };
      });
    }
  }, [userData.lastActiveDate]);

  useEffect(() => {
    // Sync theme with body class
    const body = document.body;
    body.classList.remove('dark-mode', 'theme-ocean', 'theme-sunset');
    
    if (userData.activeTheme === 'ocean') {
      body.classList.add('theme-ocean');
    } else if (userData.activeTheme === 'sunset') {
      body.classList.add('theme-sunset');
    } else if (userData.darkMode) {
      body.classList.add('dark-mode');
    }
  }, [userData.activeTheme, userData.darkMode]);

  // Auto-delete tasks older than 21 days
  useEffect(() => {
    const cleanupOldTasks = () => {
      const limitDate = new Date();
      limitDate.setDate(limitDate.getDate() - 28); // Expanded to 4 weeks (28 days)
      
      setTasks(prev => prev.filter(task => {
        if (task.status !== 'completed' || !task.completedAt) return true;
        const completionDate = new Date(task.completedAt);
        return completionDate >= limitDate;
      }));
    };
    cleanupOldTasks();
  }, []);



  const handleOnboardingComplete = (name) => {
    setUserData(prev => ({ ...prev, name }));
    setCurrentView('home');
  };

  const addTask = (text, energy, recurrence, description, subtasks, remindAt, pomodoro) => {
    const newTask = {
      id: Date.now(),
      text,
      energy,
      recurrence,
      description,
      subtasks,
      remindAt,
      pomodoro,
      status: 'pending',
      dueDate: new Date().toISOString().split('T')[0]
    };
    setTasks(prev => [newTask, ...prev]);
    if (remindAt) {
      scheduleTaskReminder(newTask);
    }
  };

  const handleCompleteTask = (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    let multiplier = 1.0;
    if (userData.currentStreak >= 7) multiplier = 1.5;
    else if (userData.currentStreak >= 3) multiplier = 1.2;

    const basePoints = task.energy === 'high' ? 30 : task.energy === 'medium' ? 20 : 10;
    const isActuallyDefault = task.isDefault || task.id === 1 || task.id === 2 || task.id === 3;
    const points = isActuallyDefault ? 0 : Math.round(basePoints * multiplier);
    
    setUserData(prev => {
      const newDailyBalance = isActuallyDefault ? prev.dailyBalance : { ...prev.dailyBalance, [task.energy]: true };
      const newTasksCompletedToday = isActuallyDefault ? (prev.tasksCompletedToday || 0) : (prev.tasksCompletedToday || 0) + 1;
      const allDone = newDailyBalance.high && newDailyBalance.medium && newDailyBalance.low;
      const today = new Date().toLocaleDateString();
      
      let newStreak = prev.currentStreak || 0;
      let newLastStreakDate = prev.lastStreakDate;
      
      const metStreakCondition = (newTasksCompletedToday >= 3 || allDone);
      if (metStreakCondition && newLastStreakDate !== today) {
        newStreak += 1;
        newLastStreakDate = today;
      }

      const needsBonus = allDone && prev.lastBonusDate !== today;

      const newXP = prev.xp + points;
      const newLevel = calculateLevel(newXP);
      if (newLevel > prev.level) {
        setLevelUpData(newLevel);
      }

      // New streakCompletions and streakShield logic
      const newCompletions = {
        ...(prev.streakCompletions || { low: 0, medium: 0, high: 0 }), // Ensure initialized
        [task.energy]: (prev.streakCompletions?.[task.energy] || 0) + 1
      };

      let awardedShield = prev.streakShield;
      const checkShield = (streakReq, tasksReq, shieldDays, shieldType) => {
        if (newStreak >= streakReq && 
            newCompletions.low >= tasksReq && 
            newCompletions.medium >= tasksReq && 
            newCompletions.high >= tasksReq) {
          if (!prev.streakShield || prev.streakShield.type < shieldType) {
            awardedShield = {
              type: shieldType,
              daysRemaining: shieldDays,
              earnedAt: new Date().toISOString()
            };
            return true;
          }
        }
        return false;
      };

      // Check in descending order of power
      checkShield(30, 10, 16, 15) || 
      checkShield(7, 3, 6, 5) || 
      checkShield(5, 2, 4, 3) || 
      checkShield(3, 1, 2, 1);

      const nextData = { 
        ...prev, 
        xp: newXP,
        level: newLevel,
        dailyBalance: newDailyBalance,
        tasksCompletedToday: newTasksCompletedToday,
        currentStreak: newStreak,
        lastStreakDate: newLastStreakDate,
        resetMessage: null,
        lastBonusDate: needsBonus ? today : prev.lastBonusDate,
        streakCompletions: newCompletions,
        streakShield: awardedShield,
      };

      if (needsBonus) {
        setTimeout(() => {
          setShowBalanceBonus(true);
          setUserData(p => {
             const updatedXP = p.xp + 100;
             const updatedLevel = calculateLevel(updatedXP);
             if (updatedLevel > p.level) setLevelUpData(updatedLevel);
             return { ...p, xp: updatedXP, level: updatedLevel };
          });
          confetti({
             particleCount: 150,
             spread: 70,
             origin: { y: 0.6 }
          });
          setTimeout(() => setShowBalanceBonus(false), 4000);
        }, 500);
      }

      return nextData;
    });

    setTasks(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, status: 'completed', completedAt: new Date().toISOString(), awardedXP: points } : t);
      
      if (task.recurrence && task.recurrence.type !== 'none') {
        let nextDate = new Date();
        const type = task.recurrence.type;

        if (type === 'daily') {
          nextDate.setDate(nextDate.getDate() + 1);
        } else if (type === 'weekly') {
          nextDate.setDate(nextDate.getDate() + 7);
        } else if (type === 'monthly') {
          nextDate.setMonth(nextDate.getMonth() + 1);
        } else if (type === 'interval') {
          const interval = task.recurrence.interval || 1;
          nextDate.setDate(nextDate.getDate() + interval);
        } else if (type === 'days') {
          const targetDays = task.recurrence.days || [];
          if (targetDays.length > 0) {
            let found = false;
            // Look for the next available day in the week
            for (let i = 1; i <= 7; i++) {
              let checkDate = new Date();
              checkDate.setDate(checkDate.getDate() + i);
              if (targetDays.includes(checkDate.getDay())) {
                nextDate = checkDate;
                found = true;
                break;
              }
            }
          } else {
            nextDate.setDate(nextDate.getDate() + 1); // Fallback
          }
        }

        const newTask = {
          ...task,
          id: Date.now() + 1,
          status: 'pending',
          dueDate: nextDate.toISOString().split('T')[0],
          subtasks: task.subtasks ? task.subtasks.map(s => ({ ...s, completed: false })) : [],
          awardedXP: 0,
          completedAt: null
        };
        return [newTask, ...updated];
      }
      return updated;
    });
  };

  const handleSimulateHistory = () => {
    const today = new Date();
    const fakeTasks = [];
    const energies = ['high', 'medium', 'low'];
    
    for (let i = 0; i < 3; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const isoDate = date.toISOString();
      
      energies.forEach(eng => {
        fakeTasks.push({
          id: Date.now() + Math.random(),
          text: `Tarea Simulada ${eng} ${i}`,
          energy: eng,
          status: 'completed',
          completedAt: isoDate,
          dueDate: isoDate.split('T')[0],
          awardedXP: eng === 'high' ? 30 : eng === 'medium' ? 20 : 10
        });
      });
    }

    setTasks(prev => [...fakeTasks, ...prev]);
    setUserData(prev => ({
      ...prev,
      currentStreak: 3,
      streakCompletions: { low: 3, medium: 3, high: 3 },
      streakShield: {
        type: 1,
        daysRemaining: 2,
        earnedAt: new Date().toISOString()
      },
      lastActiveDate: today.toLocaleDateString()
    }));
    alert("¡Simulación completada! 3 días de actividad perfecta y Escudo de 1 día activado.");
  };

  const updateTask = (id, updates) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const handleDeleteTask = (id) => {
    const taskToDelete = tasks.find(t => t.id === id);
    if (taskToDelete) {
      setLastDeletedTask(taskToDelete);
      setShowUndo(true);
      if (undoTimer) clearTimeout(undoTimer);
      const timer = setTimeout(() => setShowUndo(false), 5000);
      setUndoTimer(timer);
    }
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleUndoDelete = () => {
    if (lastDeletedTask) {
      setTasks(prev => [lastDeletedTask, ...prev]);
      setShowUndo(false);
      setLastDeletedTask(null);
      if (undoTimer) clearTimeout(undoTimer);
    }
  };

  const handleReactivateTask = (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const pointsToSubtract = task.awardedXP || 0;
    
    if (pointsToSubtract > 0) {
      setUserData(prev => {
        const newXP = Math.max(0, prev.xp - pointsToSubtract);
        const newLevel = calculateLevel(newXP);
        return { ...prev, xp: newXP, level: newLevel };
      });
    }

    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'pending', awardedXP: 0 } : t));
  };

  const handleDeleteAllCompleted = () => {
    setTasks(prev => prev.filter(t => t.status !== 'completed'));
  };

  const handleUpdateUser = (updates) => {
    setUserData(prev => {
      const newData = { ...prev, ...updates };
      // If XP changed but level wasn't manually set, recalculate level
      if (updates.xp !== undefined && updates.level === undefined) {
        newData.level = calculateLevel(updates.xp);
      }
      // Handle daily notification scheduling change
      if (updates.wellnessNotifications !== undefined) {
        scheduleDailyReminder(updates.wellnessNotifications);
      }
      return newData;
    });
  };

  const handleClearData = () => {
    localStorage.clear();
    window.location.reload();
  };

  const handleEnergySelect = (level) => {
    setSelectedEnergy(level);
    setCurrentView('focus');
  };

  const handleRechargeFinish = (completed) => {
    if (completed) {
      setUserData(prev => {
        const nextXP = prev.xp + 50;
        const nextLevel = calculateLevel(nextXP);
        if (nextLevel > prev.level) setLevelUpData(nextLevel);
        return { ...prev, xp: nextXP, level: nextLevel };
      });
    }
    clearRechargeNotification();
    setCurrentView('home');
  };

  const todayVal = new Date().toISOString().split('T')[0];
  const tasksDueToday = tasks.filter(t => !t.dueDate || t.dueDate <= todayVal);

  const getThemeColors = () => {
    if (userData.activeTheme === 'ocean') return 'bg-[#0B1A2C] text-blue-50';
    if (userData.activeTheme === 'sunset') return 'bg-[#1A1625] text-rose-50';
    return userData.darkMode ? 'bg-[#0A0E17] text-white' : 'bg-white text-gray-900';
  };

  return (
    <div className={`min-h-screen ${getThemeColors()} transition-colors duration-500 font-sans overflow-x-hidden relative`}>
      {/* Dev Mode Indicator Overlay (Neon Border) */}
      {userData.isDevMode && (
        <div className="fixed inset-0 pointer-events-none z-100 border-4 border-cyan-500/20 shadow-[inset_0_0_20px_rgba(6,182,212,0.5)] animate-pulse" />
      )}
      
      {userData.isDevMode && (
        <div className="fixed top-0 left-0 right-0 z-101 pointer-events-none flex justify-center">
          <div className="bg-cyan-500 text-black text-[8px] font-black px-4 py-1 rounded-b-xl shadow-xl shadow-cyan-500/20 uppercase tracking-widest">
            {t('app.devMode')}
          </div>
        </div>
      )}

      <main className={`max-w-md mx-auto relative overflow-hidden min-h-screen shadow-2xl ${userData.isDevMode ? 'ring-1 ring-cyan-500/50' : ''}`}>
        
      {/* Main Views */}
      <AnimatePresence mode="wait">
        {currentView === 'onboarding' && (
          <Onboarding 
            key="onboarding"
            userData={userData}
            onComplete={(name) => {
              setUserData(prev => ({ ...prev, name }));
              setCurrentView('home');
            }}
          />
        )}

        {currentView === 'home' && (
          <Dashboard 
            key="home"
            userData={userData} 
            onSelect={(level) => {
              setSelectedEnergy(level);
              setCurrentView('focus');
            }}
            onLevelClick={() => setShowLevelDetails(true)}
            onProgressClick={() => setCurrentView('settings')}
            onRechargeClick={() => setCurrentView('recharge')}
            onOpenAvatarSelector={handleOpenAvatarSelector}
            LEVEL_THRESHOLDS={LEVEL_THRESHOLDS}
            tasks={tasksDueToday}
          />
        )}

        {currentView === 'tasks' && (
          <TaskDeposit 
            tasks={tasksDueToday}
            onAdd={addTask}
            onDelete={handleDeleteTask}
            onComplete={handleCompleteTask}
            onReactivate={handleReactivateTask}
            onDeleteAllCompleted={handleDeleteAllCompleted}
            userData={userData}
          />
        )}

        {currentView === 'progress' && (
          <SummaryView userData={userData} tasks={tasks} />
        )}

        {currentView === 'settings' && (
          <Settings 
            userData={userData} 
            onUpdateUser={handleUpdateUser} 
            onClearData={handleClearData} 
            onOpenAvatarSelector={handleOpenAvatarSelector}
            onSimulateHistory={handleSimulateHistory}
            onStartTour={() => {
              setCurrentView('home');
              setIsTourActive(true);
            }}
          />
        )}

        {currentView === 'focus' && (
          <FocusView
            tasks={tasksDueToday.filter(t => t.energy === selectedEnergy)}
            energyLevel={selectedEnergy}
            onComplete={handleCompleteTask}
            onUpdateTask={updateTask}
            onBack={(target) => setCurrentView(typeof target === 'string' ? target : 'home')}
            userData={userData}
          />
        )}

        {currentView === 'recharge' && (
          <RechargeMode onFinish={handleRechargeFinish} userData={userData} />
        )}
      </AnimatePresence>

      {/* Overlays */}
      <AnimatePresence>
          {showBalanceBonus && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="fixed inset-x-0 bottom-24 z-50 flex justify-center px-6 pointer-events-none"
            >
              <div className={`backdrop-blur-xl border p-6 rounded-[32px] shadow-2xl flex items-center gap-6 pointer-events-auto transition-all ${
                userData.activeTheme === 'ocean' ? 'bg-cyan-950/90 border-cyan-500/30' :
                userData.activeTheme === 'sunset' ? 'bg-[#2D1B36]/90 border-rose-500/30' :
                userData.darkMode ? 'bg-slate-900/90 border-orange-500/30' : 'bg-white border-orange-100'
              }`}>
                <img src="/assets/avatars/zenny-energia.png" alt="Zenny" className="w-16 h-16 rounded-full shadow-lg border-2 border-orange-500 bg-orange-500/10 p-1" />
                <div>
                  <h3 className={`text-xl font-black leading-tight ${
                    userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'text-white' : 'text-gray-900'
                  }`}>{t('app.perfectBalance')}</h3>
                  <p className="text-orange-500 font-extrabold text-sm">+100 XP</p>
                </div>
              </div>
            </motion.div>
          )}

          {levelUpData && (
             <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="fixed inset-0 z-100 flex items-center justify-center p-8 bg-black/20 backdrop-blur-sm pointer-events-auto"
            >
              <div className={`p-10 rounded-[40px] shadow-2xl flex flex-col items-center text-center max-w-xs w-full border ${
                userData.activeTheme === 'ocean'
                  ? 'bg-[#0B1A2C] border-cyan-500/30 text-white'
                  : userData.activeTheme === 'sunset'
                    ? 'bg-[#2D1B36] border-rose-500/30 text-white'
                    : 'bg-white text-gray-900'
              }`}>
                <img src="/assets/zenny-high.png" className={`w-40 h-40 rounded-full mb-6 ring-8 shadow-xl ${
                  userData.activeTheme === 'ocean' ? 'ring-cyan-500/20' : 
                  userData.activeTheme === 'sunset' ? 'ring-rose-500/20' : 'ring-indigo-50'
                }`} />
                <h2 className="text-2xl font-black mb-2">{t('app.levelUp').replace('%', levelUpData)}</h2>
                <button 
                  onClick={() => setLevelUpData(null)} 
                  className={`w-full py-4 text-white font-black rounded-3xl shadow-lg active:scale-95 transition-all ${
                    userData.activeTheme === 'sunset' 
                      ? 'bg-linear-to-r from-orange-400 to-rose-600' 
                      : 'bg-indigo-600'
                  }`}
                >
                  {t('app.continue')}
                </button>
              </div>
            </motion.div>
          )}

          {showLevelDetails && (
            <LevelDetails 
              userData={userData} 
              LEVEL_THRESHOLDS={LEVEL_THRESHOLDS} 
              onClose={() => setShowLevelDetails(false)} 
            />
          )}

          {showAvatarModal && (
            <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAvatarModal(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl text-center border backdrop-blur-xl transition-all duration-500 overflow-hidden ${
                  userData.activeTheme === 'ocean'
                    ? "bg-[#0B1A2C]/90 border-cyan-500/30 shadow-cyan-900/40"
                    : userData.activeTheme === 'sunset'
                      ? "bg-[#2D1B36]/90 border-rose-500/30 shadow-rose-900/40"
                      : userData.darkMode 
                        ? "bg-slate-900 border border-slate-800" 
                        : "bg-white border-transparent"
                }`}
              >
                <button 
                  onClick={() => setShowAvatarModal(false)}
                  className={`absolute top-6 right-6 p-2 rounded-full hover:bg-black/10 transition-colors z-10 ${
                    userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-500'
                  }`}
                >
                  <X size={24} />
                </button>

                <h2 className={`text-xl font-black mb-6 ${
                  userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' || userData.darkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  {t('app.chooseAvatar')}
                </h2>

                <div className="grid grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
                  {AVATARS.map((avatar) => {
                    const isSelected = userData.avatar === avatar.src;
                    return (
                      <button
                        key={avatar.id}
                        onClick={() => handleAvatarSelect(avatar.src)}
                        className={`relative p-4 rounded-3xl transition-all duration-300 group flex flex-col items-center gap-2 ${
                          isSelected 
                            ? (userData.activeTheme === 'ocean' ? 'bg-cyan-500/20 ring-2 ring-cyan-500' :
                               userData.activeTheme === 'sunset' ? 'bg-rose-500/20 ring-2 ring-rose-500' :
                               'bg-orange-500/20 ring-2 ring-orange-500')
                            : (userData.activeTheme === 'ocean' ? 'bg-cyan-500/5 hover:bg-cyan-500/10' :
                               userData.activeTheme === 'sunset' ? 'bg-rose-500/5 hover:bg-rose-500/10' :
                               userData.darkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-50 hover:bg-slate-100')
                        }`}
                      >
                        <div className={`w-20 h-20 rounded-full overflow-hidden bg-slate-200/20 transition-transform duration-300 ${isSelected ? 'scale-110 shadow-lg' : 'scale-100 group-hover:scale-105'}`}>
                          <img src={avatar.src} alt={t(avatar.labelKey)} className="w-full h-full object-cover" />
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-wider ${
                          isSelected 
                            ? (userData.activeTheme === 'ocean' ? 'text-cyan-400' :
                               userData.activeTheme === 'sunset' ? 'text-rose-400' :
                               'text-orange-500')
                            : (userData.activeTheme === 'ocean' ? 'text-cyan-500/60' :
                               userData.activeTheme === 'sunset' ? 'text-rose-500/60' :
                               userData.darkMode ? 'text-slate-500' : 'text-gray-400')
                        }`}>
                          {t(avatar.labelKey)}
                        </span>
                        {isSelected && (
                          <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-white shadow-md ${
                            userData.activeTheme === 'ocean' ? 'bg-cyan-500' :
                            userData.activeTheme === 'sunset' ? 'bg-rose-500' :
                            'bg-orange-500'
                          }`}>
                            <Check size={14} strokeWidth={4} />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          )}

          {showNotificationPrompt && (
            <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 50 }}
                className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl text-center border backdrop-blur-xl transition-all duration-500 ${
                  userData.activeTheme === 'ocean'
                    ? "bg-[#0B1A2C]/90 border-cyan-500/30 text-white"
                    : userData.activeTheme === 'sunset'
                      ? "bg-[#2D1B36]/90 border-rose-500/30 text-white"
                      : userData.darkMode 
                        ? "bg-slate-900 border-slate-800 text-white" 
                        : "bg-white border-transparent text-gray-900"
                }`}
              >
                <div className="w-24 h-24 mx-auto mb-6 bg-orange-500/10 rounded-full flex items-center justify-center relative">
                  <img src="/assets/avatars/zenny-energia.png" alt="Zenny" className="w-20 h-20 object-contain" />
                  <div className={`absolute -top-1 -right-1 p-2 rounded-full shadow-lg ${
                    userData.activeTheme === 'ocean' ? 'bg-cyan-500' :
                    userData.activeTheme === 'sunset' ? 'bg-rose-500' : 'bg-orange-500'
                  }`}>
                    <Bell size={16} className="text-white" />
                  </div>
                </div>
                
                <h2 className="text-2xl font-black mb-4">{t('app.notificationPromptTitle')}</h2>
                <p className={`text-sm mb-8 font-semibold opacity-70`}> 
                  {t('app.notificationPromptDesc')}
                </p>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleAcceptNotifications}
                    className={`w-full py-4 text-white font-black rounded-3xl shadow-lg active:scale-95 transition-all ${
                      userData.activeTheme === 'ocean' ? 'bg-cyan-500 shadow-cyan-500/20' :
                      userData.activeTheme === 'sunset' ? 'bg-rose-500 shadow-rose-500/20' :
                      'bg-orange-500 shadow-orange-500/20'
                    }`}
                  >
                    {t('app.notificationPromptYes')}
                  </button>
                  <button
                    onClick={handleDeclineNotifications}
                    className={`w-full py-4 font-black rounded-3xl transition-all ${
                      userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset'
                        ? 'bg-slate-800 text-white'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {t('app.notificationPromptNo')}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Undo Deletion Snackbar */}
        <AnimatePresence>
          {showUndo && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="fixed bottom-24 inset-x-6 z-100 flex justify-center pointer-events-none"
            >
              <div className={`p-4 rounded-3xl shadow-2xl flex items-center justify-between gap-6 pointer-events-auto min-w-[300px] border backdrop-blur-md ${
                userData.activeTheme === 'ocean' ? 'bg-[#0B1A2C]/90 border-cyan-500/30' :
                userData.activeTheme === 'sunset' ? 'bg-[#1A1625]/90 border-rose-500/30' :
                userData.darkMode ? 'bg-slate-900/90 border-slate-700' : 'bg-white/90 border-gray-100'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    userData.activeTheme === 'ocean' ? 'bg-cyan-500/10 text-cyan-400' :
                    userData.activeTheme === 'sunset' ? 'bg-rose-500/10 text-rose-400' : 'bg-red-500/10 text-red-500'
                  }`}>
                    <Trash2 size={18} />
                  </div>
                  <span className={`text-sm font-bold ${userData.darkMode || userData.activeTheme === 'ocean' || userData.activeTheme === 'sunset' ? 'text-white' : 'text-slate-900'}`}>
                    {t('app.taskDeleted')}
                  </span>
                </div>
                <button
                  onClick={handleUndoDelete}
                  className={`px-6 py-2 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                    userData.activeTheme === 'ocean' ? 'bg-cyan-500 text-white shadow-cyan-500/20' :
                    userData.activeTheme === 'sunset' ? 'bg-rose-500 text-white shadow-rose-500/20' :
                    'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  }`}
                >
                  {t('app.undo')}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Global Bottom Navigation */}
        {currentView !== 'focus' && currentView !== 'recharge' && currentView !== 'onboarding' && (
          <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-40">
            <BottomNav 
              activeTab={currentView} 
              setActiveTab={setCurrentView} 
              userData={userData}
            />
          </div>
        )}
      </main>

      {/* Global Tour Overlay */}
      {isTourActive && (
        <Tour
          userData={userData}
          onComplete={handleTourComplete}
          onStepChange={(view) => setCurrentView(view)}
        />
      )}
    </div>
  );
}

export default App;
