import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trash2,
  Zap,
  Droplet,
  Leaf,
  Check,
  Plus,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  ListTodo,
  RotateCcw,
  AlertTriangle,
  Info,
  X,
  Edit3,
  Bell,
  Clock
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const TaskDeposit = ({
  tasks,
  onAdd,
  onDelete,
  onComplete,
  onReactivate,
  onDeleteAllCompleted,
  userData,
}) => {
  const { t, language } = useLanguage();
  const [taskInput, setTaskInput] = useState("");
  const [selectedEnergy, setSelectedEnergy] = useState("medium");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Advanced fields
  const [description, setDescription] = useState("");
  const [subtasks, setSubtasks] = useState([]);
  const [subtaskInput, setSubtaskInput] = useState("");
  const [repeat, setRepeat] = useState("none");
  const [recurrenceDays, setRecurrenceDays] = useState([]); // [0,1,2,3,4,5,6] (Sun-Sat)
  const [recurrenceInterval, setRecurrenceInterval] = useState(1);
  const [remindAtTime, setRemindAtTime] = useState("");

  // Pomodoro
  const [pomodoroEnabled, setPomodoroEnabled] = useState(false);
  const [pomodoroFocus, setPomodoroFocus] = useState(25);
  const [pomodoroRest, setPomodoroRest] = useState(5);
  const [pomodoroSessions, setPomodoroSessions] = useState(4);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("pending"); // 'all', 'pending', 'completed'
  const [filterEnergy, setFilterEnergy] = useState("all"); // 'all', 'high', 'medium', 'low'

  // Delete confirmation
  const [deleteConfirm, setDeleteConfirm] = useState(null); // { type: 'task' | 'all', id?: number }
  const [clearAllConfirm, setClearAllConfirm] = useState(false);

  // Task details modal
  const [selectedTask, setSelectedTask] = useState(null);
  const [isCompletedExpanded, setIsCompletedExpanded] = useState(false);

  const handleAddTask = () => {
    if (taskInput.trim()) {
      let remindAt = null;
      if (remindAtTime) {
        const [hours, minutes] = remindAtTime.split(':');
        const date = new Date();
        date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        // If it's already past this time today, assume tomorrow
        if (date < new Date()) {
          date.setDate(date.getDate() + 1);
        }
        remindAt = date.toISOString();
      }

      onAdd(
        taskInput.trim(),
        selectedEnergy,
        {
          type: repeat,
          days: repeat === 'days' ? recurrenceDays : [],
          interval: repeat === 'interval' ? parseInt(recurrenceInterval) : 1
        },
        description,
        subtasks,
        remindAt,
        {
          enabled: pomodoroEnabled,
          focusTime: parseInt(pomodoroFocus),
          restTime: parseInt(pomodoroRest),
          sessions: parseInt(pomodoroSessions)
        }
      );
      setTaskInput("");
      setDescription("");
      setSubtasks([]);
      setSubtaskInput("");
      setRepeat("none");
      setRecurrenceDays([]);
      setRecurrenceInterval(1);
      setRemindAtTime("");
      setPomodoroEnabled(false);
      setPomodoroFocus(25);
      setPomodoroRest(5);
      setPomodoroSessions(4);
      setShowAdvanced(false);
    }
  };

  const addSubtask = () => {
    if (subtaskInput.trim()) {
      setSubtasks([
        ...subtasks,
        { id: Date.now(), text: subtaskInput.trim(), completed: false },
      ]);
      setSubtaskInput("");
    }
  };

  const toggleSubtask = (id) => {
    setSubtasks(
      subtasks.map((s) =>
        s.id === id ? { ...s, completed: !s.completed } : s,
      ),
    );
  };

  const removeSubtask = (id) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const handleDeleteTask = (id) => {
    if (userData.confirmDeleteTasks) {
      setDeleteConfirm({ type: "task", id });
    } else {
      onDelete(id);
    }
  };

  const handleClearAll = () => {
    if (userData.confirmDeleteTasks) {
      setClearAllConfirm(true);
    } else {
      onDeleteAllCompleted();
    }
  };

  const confirmDelete = () => {
    if (deleteConfirm?.type === "task") {
      onDelete(deleteConfirm.id);
    }
    setDeleteConfirm(null);
  };

  const confirmClearAll = () => {
    onDeleteAllCompleted();
    setClearAllConfirm(false);
  };

  const getEnergyConfig = (energy) => {
    switch (energy) {
      case "high":
        return {
          color: "orange",
          icon: Zap,
          label: t('dashboard.high'),
          bg: "bg-orange-500",
          shadow: "shadow-orange-500/30",
        };
      case "low":
        return {
          color: "emerald",
          icon: Leaf,
          label: t('dashboard.low'),
          bg: "bg-emerald-500",
          shadow: "shadow-emerald-500/30",
        };
      default:
        return {
          color: "blue",
          icon: Droplet,
          label: t('dashboard.medium'),
          bg: "bg-blue-500",
          shadow: "shadow-blue-500/30",
        };
    }
  };

  const isDark = userData.darkMode;
  const currentEnergyConfig = getEnergyConfig(selectedEnergy);

  const isOcean = userData.activeTheme === 'ocean';
  const isSunset = userData.activeTheme === 'sunset';

  return (
    <div
      className="min-h-screen bg-transparent px-6 pt-12 pb-32 overflow-y-auto font-sans"
    >
      <div className="flex justify-between items-center mb-10 px-2">
        <div>
          <h1 className={`text-4xl font-black tracking-tighter leading-none mb-1 ${isOcean || isSunset ? 'text-white' : ''}`}>
            {t('tasks.title')}
          </h1>
          <p className={`text-[15px] font-bold opacity-30 mt-1 ${isOcean ? 'text-cyan-200' : isSunset ? 'text-rose-200' : ''}`}>
            {t('tasks.subtitle')}
          </p>
        </div>
        <button
          className={`p-4 rounded-[24px] border shadow-sm active:scale-95 transition-all ${
            isOcean 
              ? "bg-[#0B1A2C]/60 border-cyan-500/20 text-cyan-500" 
              : isSunset
                ? "bg-[#2D1B36]/60 border-rose-500/20 text-rose-400"
                : isDark 
                  ? "bg-slate-900 border-slate-800 text-slate-400" 
                  : "bg-white border-slate-100 text-slate-400"
          }`}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
        </button>
      </div>

      {/* Input Area */}
      <div
        className={`border rounded-[32px] p-5 mb-8 backdrop-blur-md transition-all duration-500 ${
          isOcean 
            ? "bg-[#0B1A2C]/80 border-cyan-500/20 shadow-2xl shadow-cyan-900/20" 
            : isSunset
              ? "bg-[#2D1B36]/80 border-rose-500/20 shadow-2xl shadow-rose-900/40"
              : isDark 
                ? "bg-[#0F172A] border-slate-800/80 shadow-2xl shadow-black/20" 
                : "bg-white border-slate-100 shadow-[0_10px_40px_rgba(0,0,0,0.03)]"
        }`}
      >
        <div className="relative mb-6">
          <input
            type="text"
            value={taskInput}
            onChange={(e) => setTaskInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddTask()}
            placeholder={t('tasks.inputPlaceholder')}
            className={`w-full px-4 py-2.5 rounded-2xl text-center focus:outline-none transition-all font-black text-base ${
              isOcean
                ? "bg-cyan-500/10 text-white placeholder-cyan-500/40"
                : isSunset
                  ? "bg-rose-500/10 text-white placeholder-rose-500/40"
                  : isDark
                    ? "bg-slate-800/40 text-white placeholder-slate-600"
                    : "bg-slate-50/80 text-slate-900 placeholder-slate-300"
            }`}
          />
        </div>

        <div className="mb-6">
          <label className="text-[9px] font-black uppercase tracking-[0.3em] opacity-30 mb-3 block text-center">
            {t('tasks.energyLevel')}
          </label>
          <div className="flex gap-2.5">
            {["high", "medium", "low"].map((energy) => {
              const config = getEnergyConfig(energy);
              const Icon = config.icon;
              const isActive = selectedEnergy === energy;
              return (
                <button
                  key={energy}
                  onClick={() => setSelectedEnergy(energy)}
                  className={`flex-1 py-3 rounded-[20px] flex flex-col items-center justify-center gap-1.5 border-2 transition-all duration-500 ${
                    isActive
                      ? (isSunset 
                          ? `${energy === 'high' ? 'bg-linear-to-r from-orange-400 to-orange-600 shadow-orange-900/40' : 
                             energy === 'medium' ? 'bg-linear-to-r from-blue-400 to-blue-600 shadow-blue-900/40' : 
                             'bg-linear-to-r from-emerald-400 to-emerald-600 shadow-emerald-900/40'} border-transparent text-white scale-105`
                          : `${config.bg} border-transparent text-white shadow-xl ${config.shadow} scale-105`)
                      : isOcean
                        ? "bg-cyan-900/40 border-transparent text-cyan-800"
                        : isSunset
                          ? `bg-[#1A1625]/40 border-transparent ${
                              energy === 'high' ? 'text-orange-500/40' : 
                              energy === 'medium' ? 'text-blue-500/40' : 
                              'text-emerald-500/40'
                            }`
                          : isDark
                            ? "bg-slate-800/30 border-transparent text-slate-600"
                            : "bg-slate-50 border-transparent text-slate-300 hover:text-slate-400"
                  }`}
                >
                  <Icon
                    size={18}
                    className={isActive ? "animate-pulse" : ""}
                    strokeWidth={isActive ? 3 : 2.5}
                  />
                  <span className="text-[9px] font-black uppercase tracking-widest">
                    {config.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Advanced Toggle */}
        <div className="flex justify-center mb-6">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.25em] transition-all py-3 px-8 rounded-full ${
              showAdvanced
                ? "text-orange-500 bg-orange-500/10"
                : "opacity-30 hover:opacity-100"
            }`}
          >
            {showAdvanced ? (
              <ChevronUp size={20} strokeWidth={3} />
            ) : (
              <ChevronDown size={20} strokeWidth={3} />
            )}
            {t('tasks.advancedOptionsPv')}
          </button>
        </div>

        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-6 mb-6"
              style={{ overflow: showAdvanced ? "visible" : "hidden" }}
            >
              {/* Recurrence (First) */}
              <div className="space-y-4">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-30 flex items-center gap-2 ml-1">
                  <RefreshCw size={14} strokeWidth={3} /> {t('tasks.repeatTask')}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {["none", "daily", "weekly", "monthly", "days", "interval"].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setRepeat(opt)}
                      className={`py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest border-2 transition-all duration-300 ${
                        repeat === opt
                          ? `${currentEnergyConfig.bg} border-transparent text-white shadow-xl ${currentEnergyConfig.shadow}`
                          : isDark
                            ? "bg-slate-800/40 border-transparent text-slate-500"
                            : "bg-slate-50 border-transparent text-slate-400"
                      }`}
                    >
                      {opt === "none" ? t('tasks.repeatNone') :
                       opt === "daily" ? t('tasks.repeatDaily') :
                       opt === "weekly" ? t('tasks.repeatWeekly') :
                       opt === "monthly" ? t('tasks.repeatMonthly') :
                       opt === "days" ? t('tasks.repeatDays') : t('tasks.repeatInterval')}
                    </button>
                  ))}
                </div>

                {/* Specific Days Selector */}
                {repeat === 'days' && (
                  <div className="flex justify-between gap-1 animate-in fade-in slide-in-from-top-2 duration-300">
                    {(language === 'es' ? ['D', 'L', 'M', 'M', 'J', 'V', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((day, idx) => {
                      const isSelected = recurrenceDays.includes(idx);
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (isSelected) setRecurrenceDays(recurrenceDays.filter(d => d !== idx));
                            else setRecurrenceDays([...recurrenceDays, idx]);
                          }}
                          className={`w-10 h-10 rounded-full text-[10px] font-black transition-all ${
                            isSelected 
                              ? `${currentEnergyConfig.bg} text-white shadow-lg` 
                              : isDark ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Interval Input */}
                {repeat === 'interval' && (
                  <div className="flex items-center gap-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <span className="text-[10px] font-black uppercase opacity-40">{t('tasks.repeatEvery')}</span>
                    <input
                      type="number"
                      min="1"
                      value={recurrenceInterval}
                      onChange={(e) => setRecurrenceInterval(e.target.value)}
                      className={`w-20 px-4 py-2 rounded-xl text-center font-black ${
                        isDark ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-900'
                      }`}
                    />
                    <span className="text-[10px] font-black uppercase opacity-40">{t('tasks.repeatDaysLabel')}</span>
                  </div>
                )}
              </div>

              {/* Pomodoro Timer Option */}
              <div className="space-y-4">
                <div className="flex items-center justify-between p-1">
                  <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-30 flex items-center gap-2">
                    <Clock size={14} strokeWidth={3} /> {t('tasks.pomodoroTimer')}
                  </label>
                  <button
                    onClick={() => setPomodoroEnabled(!pomodoroEnabled)}
                    className={`relative w-12 h-6 rounded-full transition-all ${
                      pomodoroEnabled ? currentEnergyConfig.bg : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  >
                    <div className={`absolute w-4 h-4 rounded-full bg-white top-1 transition-all ${
                      pomodoroEnabled ? 'translate-x-7' : 'translate-x-1'
                    }`} />
                  </button>
                </div>
                
                {pomodoroEnabled && (
                  <div className="grid grid-cols-3 gap-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="space-y-2">
                      <span className="text-[8px] font-black uppercase opacity-40 block text-center">{t('tasks.pomoFocus')}</span>
                      <input
                        type="number"
                        value={pomodoroFocus}
                        onChange={(e) => setPomodoroFocus(e.target.value)}
                        className={`w-full px-2 py-3 rounded-xl text-center text-xs font-black ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-100'}`}
                      />
                    </div>
                    <div className="space-y-2">
                      <span className="text-[8px] font-black uppercase opacity-40 block text-center">{t('tasks.pomoRest')}</span>
                      <input
                        type="number"
                        value={pomodoroRest}
                        onChange={(e) => setPomodoroRest(e.target.value)}
                        className={`w-full px-2 py-3 rounded-xl text-center text-xs font-black ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-100'}`}
                      />
                    </div>
                    <div className="space-y-2">
                      <span className="text-[8px] font-black uppercase opacity-40 block text-center">{t('tasks.pomoSessions')}</span>
                      <input
                        type="number"
                        value={pomodoroSessions}
                        onChange={(e) => setPomodoroSessions(e.target.value)}
                        className={`w-full px-2 py-3 rounded-xl text-center text-xs font-black ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-100'}`}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Reminder Time */}
              <div className="space-y-4">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-30 flex items-center gap-2 ml-1">
                  <Bell size={14} strokeWidth={3} /> {t('tasks.reminder')}
                </label>
                <div className="relative">
                  <Clock className="absolute left-6 top-1/2 -translate-y-1/2 opacity-30" size={18} />
                  <input
                    type="time"
                    value={remindAtTime}
                    onChange={(e) => setRemindAtTime(e.target.value)}
                    className={`w-full pl-16 pr-6 py-4 rounded-[24px] text-sm focus:outline-none border-2 transition-all ${
                      isOcean
                        ? "bg-cyan-500/10 border-cyan-500/10 text-white"
                        : isSunset
                          ? "bg-rose-500/10 border-rose-500/10 text-white"
                          : isDark
                            ? "bg-slate-800/30 border-transparent text-white"
                            : "bg-slate-50/60 border-transparent text-slate-900"
                    }`}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-4">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-30 flex items-center gap-2 ml-1">
                  <MessageSquare size={14} strokeWidth={3} /> {t('tasks.notes')}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t('tasks.notesPlaceholder')}
                  className={`w-full p-7 rounded-[32px] h-32 text-sm resize-none focus:outline-none transition-all ${
                    isDark
                      ? "bg-slate-800/30 text-white border-transparent"
                      : "bg-slate-50/60 text-slate-700 border-transparent focus:bg-white focus:shadow-inner"
                  } border-2 focus:ring-4 focus:ring-indigo-500/5 font-semibold placeholder:opacity-30`}
                />
              </div>

              {/* Subtasks */}
              <div className="space-y-4">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] opacity-30 flex items-center gap-2 ml-1">
                  <ListTodo size={14} strokeWidth={3} /> {t('tasks.subtasks')}
                </label>
                <div className="flex gap-4 items-center">
                  <input
                    type="text"
                    value={subtaskInput}
                    onChange={(e) => setSubtaskInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addSubtask()}
                    placeholder={t('tasks.addSubtask')}
                    className={`flex-1 px-7 py-4 rounded-[24px] text-sm focus:outline-none ${
                      isOcean
                        ? "bg-cyan-500/10 border-cyan-500/10 text-white"
                        : isSunset
                          ? "bg-rose-500/10 border-rose-500/10 text-white"
                          : isDark
                            ? "bg-slate-800/30 border-transparent"
                            : "bg-slate-50/60 border-transparent"
                    } border-2`}
                  />
                  <button
                    onClick={addSubtask}
                    className={`shrink-0 h-[58px] w-[58px] flex items-center justify-center rounded-[24px] hover:scale-105 active:scale-95 transition-all shadow-sm ${
                      isOcean || isSunset || isDark
                        ? (selectedEnergy === 'high' ? 'bg-orange-500/20 text-orange-400' : selectedEnergy === 'medium' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400')
                        : (selectedEnergy === 'high' ? 'bg-orange-50 text-orange-500' : selectedEnergy === 'medium' ? 'bg-blue-50 text-blue-500' : 'bg-emerald-50 text-emerald-500')
                    }`}
                  >
                    <Plus size={26} strokeWidth={3} />
                  </button>
                </div>

                <div className="space-y-3 mt-6">
                  {subtasks.map((st) => (
                    <div
                      key={st.id}
                      className={`flex items-center justify-between p-5 rounded-[24px] ${
                      isOcean 
                        ? "bg-cyan-950/20 border-cyan-500/10" 
                        : isSunset 
                          ? "bg-rose-950/20 border-rose-500/10" 
                          : isDark ? "bg-slate-800/20 border-slate-800/50" : "bg-white border-slate-100"
                    } border shadow-sm transition-all hover:scale-[1.01]`}
                    >
                      <div className="flex items-center gap-5">
                        <button
                          onClick={() => toggleSubtask(st.id)}
                          className="shrink-0 transition-transform active:scale-90"
                        >
                          {st.completed ? (
                            <Check
                              size={22}
                              className={isOcean ? "text-cyan-400" : isSunset ? "text-rose-400" : "text-emerald-500"}
                              strokeWidth={3.5}
                            />
                          ) : (
                            <div className={`w-6 h-6 rounded-full border-2 ${
                              isOcean ? "border-cyan-500/30" : isSunset ? "border-rose-500/30" : "border-slate-200 dark:border-slate-700 hover:border-emerald-200"
                            }`} />
                          )}
                        </button>
                        <span
                          className={`text-[16px] font-bold ${isDark || isOcean || isSunset ? "text-slate-100" : "text-slate-700"} ${st.completed ? "line-through opacity-30" : ""}`}
                        >
                          {st.text}
                        </span>
                      </div>
                      <button
                        onClick={() => removeSubtask(st.id)}
                        className="text-slate-200 hover:text-red-500 p-2 transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          id="tour-add-task"
          onClick={handleAddTask}
          disabled={!taskInput.trim()}
          className={`w-full py-4 text-white font-black rounded-[24px] shadow-[0_12px_35px_rgba(0,0,0,0.12)] active:scale-95 transition-all duration-500 disabled:opacity-20 disabled:scale-100 text-base tracking-widest ${
            isSunset 
              ? (selectedEnergy === 'high' ? 'bg-linear-to-r from-orange-400 to-orange-600 shadow-orange-900/40' : 
                 selectedEnergy === 'medium' ? 'bg-linear-to-r from-blue-400 to-blue-600 shadow-blue-900/40' : 
                 'bg-linear-to-r from-emerald-400 to-emerald-600 shadow-emerald-900/40')
              : `${currentEnergyConfig.bg} ${currentEnergyConfig.shadow}`
          }`}
        >
          {t('tasks.addTask')}
        </button>
      </div>

      {/* Search & Filters */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('tasks.searchPlaceholder')}
            className={`w-full pl-12 pr-6 py-3.5 rounded-2xl text-sm font-bold border-2 transition-all ${
              isOcean ? 'bg-cyan-500/10 border-cyan-500/20 text-white placeholder-cyan-500/40' :
              isSunset ? 'bg-rose-500/10 border-rose-500/20 text-white placeholder-rose-500/40' :
              isDark 
                ? 'bg-slate-900/50 border-slate-800/80 text-white placeholder-slate-600' 
                : 'bg-slate-50 border-slate-100 text-slate-900 placeholder-slate-300'
            } focus:border-blue-500/50 focus:shadow-lg`}
          />
          <svg
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        </div>

        {/* Filters Row */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {/* Status Filter */}
          <div className={`flex rounded-xl p-1 shrink-0 ${
            isOcean ? 'bg-cyan-950/40' :
            isSunset ? 'bg-rose-950/40' :
            isDark ? 'bg-slate-900/50' : 'bg-slate-100'
          }`}>
            {['all', 'pending', 'completed'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                  filterStatus === status 
                    ? (isOcean ? 'bg-cyan-500 text-white shadow-sm' :
                       isSunset ? 'bg-rose-500 text-white shadow-sm' :
                       isDark ? 'bg-slate-800 text-blue-400 shadow-sm' : 'bg-white text-blue-500 shadow-sm')
                    : (isOcean ? 'text-cyan-500/40' :
                       isSunset ? 'text-rose-500/40' :
                       'text-slate-400')
                }`}
              >
                {status === 'all' ? t('tasks.filterAll') : status === 'pending' ? t('tasks.filterToday') : t('tasks.filterDone')}
              </button>
            ))}
          </div>

          {/* Energy Filter */}
          <div className={`flex rounded-xl p-1 shrink-0 ${
            isOcean ? 'bg-cyan-950/40' :
            isSunset ? 'bg-rose-950/40' :
            isDark ? 'bg-slate-900/50' : 'bg-slate-100'
          }`}>
            {['all', 'high', 'medium', 'low'].map((energy) => (
              <button
                key={energy}
                onClick={() => setFilterEnergy(energy)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  filterEnergy === energy 
                    ? (energy === 'high' ? 'bg-orange-500 text-white' : 
                       energy === 'medium' ? 'bg-blue-500 text-white' : 
                       energy === 'low' ? 'bg-emerald-500 text-white' : 
                       (isOcean ? 'bg-cyan-500 text-white' :
                        isSunset ? 'bg-rose-500 text-white' :
                        isDark ? 'bg-slate-800 text-white' : 'bg-white text-slate-900'))
                    : (isOcean ? 'text-cyan-500/40' :
                       isSunset ? 'text-rose-500/40' :
                       'text-slate-400')
                }`}
              >
                {energy === 'all' ? t('tasks.filterEnergy') : (
                   energy === 'high' ? <Zap size={12} /> : 
                   energy === 'medium' ? <Droplet size={12} /> : 
                   <Leaf size={12} />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List Area */}
      <div className="space-y-3">
        <div className="mb-2 flex justify-between items-center px-4">
          <h2 className={`text-[12px] font-black uppercase tracking-[0.3em] ${isOcean || isSunset || isDark ? "text-white/40" : "opacity-30"}`}>
            {t('tasks.listHeader').replace('%', tasks.filter(t => {
                const matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesStatus = filterStatus === 'all' ? true : 
                                     filterStatus === 'pending' ? t.status !== 'completed' : 
                                     t.status === 'completed';
                const matchesEnergy = filterEnergy === 'all' ? true : t.energy === filterEnergy;
                return matchesSearch && matchesStatus && matchesEnergy;
              }).length)}
          </h2>
        </div>

        <AnimatePresence mode="popLayout">
          {tasks.filter(t => {
            const matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = filterStatus === 'all' ? true : 
                                 filterStatus === 'pending' ? t.status !== 'completed' : 
                                 t.status === 'completed';
            const matchesEnergy = filterEnergy === 'all' ? true : t.energy === filterEnergy;
            return matchesSearch && matchesStatus && matchesEnergy;
          }).length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className={`py-8 text-center rounded-[40px] border-2 border-dashed ${
                isOcean 
                  ? "border-cyan-500/20 bg-cyan-950/10" 
                  : isSunset
                    ? "border-rose-500/20 bg-rose-950/10"
                    : isDark ? "border-slate-800/50 bg-slate-900/10" : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div className="text-3xl mb-3">{isSunset ? "🌄" : isOcean ? "🌊" : "✨"}</div>
              <p className={`font-black text-lg mb-1 ${isOcean ? "text-cyan-200" : isSunset ? "text-rose-200" : "text-slate-400"}`}>
                {t('tasks.emptyTasks')}
              </p>
              <p className={`text-[10px] font-black uppercase tracking-[0.35em] ${isOcean ? "text-cyan-500/40" : isSunset ? "text-rose-500/40" : "text-slate-400/40"}`}>
                {t('tasks.emptyTasksDesc')}
              </p>
            </motion.div>
          ) : (
            tasks
              .filter(t => {
                const matchesSearch = t.text.toLowerCase().includes(searchQuery.toLowerCase());
                const matchesStatus = filterStatus === 'all' ? true : 
                                     filterStatus === 'pending' ? t.status !== 'completed' : 
                                     t.status === 'completed';
                const matchesEnergy = filterEnergy === 'all' ? true : t.energy === filterEnergy;
                return matchesSearch && matchesStatus && matchesEnergy;
              })
              .map((task) => {
                const config = getEnergyConfig(task.energy);
                const Icon = config.icon;
                return (
                  <motion.div
                    layout
                    key={task.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`border rounded-3xl p-4 relative group backdrop-blur-md transition-all duration-500 ${
                      isOcean
                        ? "bg-[#152A42]/60 border-cyan-500/10 shadow-lg shadow-cyan-900/10"
                        : isSunset
                          ? "bg-[#2D1B36]/60 border-rose-500/10 shadow-lg shadow-rose-900/10"
                          : isDark
                            ? "bg-[#0F172A] border-slate-800 shadow-lg shadow-black/5"
                            : "bg-white border-slate-100 shadow-sm"
                    } ${task.status === 'completed' ? 'opacity-50' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Checkbox */}
                      <button
                        onClick={() => onComplete(task.id)}
                        className={`shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                          task.status === 'completed'
                            ? (isOcean ? 'bg-cyan-500 border-cyan-500' : isSunset ? 'bg-rose-500 border-rose-500' : 'bg-emerald-500 border-emerald-500')
                            : `border-slate-200 dark:border-slate-700 hover:border-${config.color}-500`
                        } hover:scale-110 active:scale-90`}
                      >
                        {task.status === 'completed' ? (
                          <Check size={12} className="text-white" strokeWidth={3.5} />
                        ) : (
                          <div
                            className={`w-3 h-3 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-20 bg-${config.color}-500`}
                          />
                        )}
                      </button>

                      {/* Content - Clickable to open details */}
                      <div
                        className="flex-1 min-w-0 cursor-pointer"
                        onClick={() => setSelectedTask(task)}
                      >
                        {/* Task name and metadata in one line */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3
                            className={`font-black text-base tracking-tight leading-none ${isDark || isOcean || isSunset ? "text-white" : "text-slate-900"} ${task.status === 'completed' ? 'line-through' : ''}`}
                          >
                            {task.text}
                          </h3>
                          <span
                            className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                              isDark
                                ? `${config.bg}/10 text-${config.color}-400`
                                : `${config.bg}/10 text-${config.color}-600`
                            }`}
                          >
                            {config.label}
                          </span>
                          {task.recurrence && task.recurrence.type !== "none" && (
                            <div className="flex items-center gap-1 opacity-40 text-[8px] font-black uppercase tracking-wider shrink-0">
                              <RefreshCw size={9} strokeWidth={3} />
                              {task.recurrence.type === "daily" ? t('tasks.repeatDaily') :
                               task.recurrence.type === "weekly" ? t('tasks.repeatWeekly') :
                               task.recurrence.type === "monthly" ? t('tasks.repeatMonthly') :
                               task.recurrence.type === "days" ? `${t('tasks.repeatDays')} (${task.recurrence.days.length})` :
                               `${t('tasks.repeatEvery')} ${task.recurrence.interval}d`}
                            </div>
                          )}
                          {task.pomodoro && task.pomodoro.enabled && (
                            <div className="flex items-center gap-1 opacity-40 text-[8px] font-black uppercase tracking-wider shrink-0">
                               <Clock size={9} strokeWidth={3} />
                               POMO {task.pomodoro.sessions} x {task.pomodoro.focusTime}m
                            </div>
                          )}
                            {task.remindAt && (
                              <div className={`flex items-center gap-1.5 text-[9px] font-black shrink-0 px-2.5 py-1 rounded-full transition-colors ${
                                isOcean ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/20' :
                                isSunset ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20' :
                                isDark ? 'bg-slate-800 text-slate-400 border border-slate-700/50' : 'bg-slate-50 text-slate-500 border border-slate-100'
                              }`}>
                                <Bell size={10} strokeWidth={3} className="animate-pulse" />
                                {new Date(task.remindAt).toLocaleTimeString(language === 'es' ? 'es-ES' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            )}
                        </div>

                        {/* Description - Truncated at 60 chars */}
                        {task.description && (
                          <p
                            className={`text-[11px] mt-2 opacity-50 leading-relaxed font-medium ${isDark || isOcean || isSunset ? "text-slate-100" : "text-slate-600"}`}
                          >
                            {task.description.length > 60
                              ? `${task.description.substring(0, 60)}...`
                              : task.description}
                          </p>
                        )}

                        {/* Subtasks - Show only first 2 */}
                        {task.subtasks && task.subtasks.length > 0 && (
                          <div className={`mt-3 space-y-2 border-l-2 pl-3 ${
                            isOcean ? 'border-cyan-500/20' : isSunset ? 'border-rose-500/20' : 'border-slate-100 dark:border-slate-800/60'
                          }`}>
                            {task.subtasks.slice(0, 2).map((st) => (
                              <div
                                key={st.id}
                                className="flex items-center gap-2"
                              >
                                {st.completed ? (
                                  <Check
                                    size={12}
                                    className={isOcean ? "text-cyan-400" : isSunset ? "text-rose-400" : "text-emerald-500"}
                                    strokeWidth={3}
                                  />
                                ) : (
                                  <div className={`w-3 h-3 rounded-full border-2 ${isOcean ? 'border-cyan-500/20' : isSunset ? 'border-rose-500/20' : 'border-slate-200 dark:border-slate-700'}`} />
                                )}
                                <span
                                  className={`text-[11px] font-semibold ${st.completed ? "line-through opacity-20" : (isOcean || isSunset || isDark ? "text-slate-300" : "text-slate-500")}`}
                                >
                                  {st.text}
                                </span>
                              </div>
                            ))}
                            {task.subtasks.length > 2 && (
                              <div className="text-[10px] font-bold opacity-40 italic pl-5">
                                {t('tasks.plusTasks').replace('%', task.subtasks.length - 2)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 transition-all text-slate-300 dark:text-slate-700 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-full shrink-0 hover:scale-110 active:scale-95"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </motion.div>
                );
              })
          )}
        </AnimatePresence>

        {/* Completed Tasks Section */}
        {tasks.some((t) => t.status === "completed") && (
          <div className="mt-16 bg-transparent">
            <div className="flex justify-between items-center mb-4 px-2">
              <div
                className="flex items-center gap-2 cursor-pointer group"
                onClick={() => setIsCompletedExpanded(!isCompletedExpanded)}
              >
                <div
                  className={`p-1.5 rounded-full transition-all ${
                    isOcean 
                      ? "bg-cyan-500/20 text-cyan-400" 
                      : isSunset 
                        ? "bg-rose-500/20 text-rose-400" 
                        : isDark 
                          ? "bg-slate-800/50 text-slate-400" 
                          : "bg-slate-100 text-slate-500"
                  } group-hover:scale-110 flex items-center justify-center`}
                >
                  {isCompletedExpanded ? (
                    <ChevronUp size={14} strokeWidth={3.5} />
                  ) : (
                    <ChevronDown size={14} strokeWidth={3.5} />
                  )}
                </div>
                <h2 className={`text-[10px] font-black uppercase tracking-[0.3em] transition-opacity ${
                  isOcean ? "text-cyan-500/50 group-hover:text-cyan-400" :
                  isSunset ? "text-rose-500/50 group-hover:text-rose-400" :
                  "opacity-30 group-hover:opacity-60"
                }`}>
                  {t('tasks.completedHeader').replace('%', tasks.filter((t) => t.status === "completed").length)}
                </h2>
              </div>

              {isCompletedExpanded && (
                <button
                  onClick={handleClearAll}
                  className="text-[9px] font-black uppercase tracking-widest text-red-400 hover:text-red-500 transition-colors px-3 py-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  {t('tasks.clearHistory')}
                </button>
              )}
            </div>

            <AnimatePresence>
              {isCompletedExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 opacity-60 pt-2">
                    {tasks
                      .filter((t) => t.status === "completed")
                      .map((task) => {
                        const config = getEnergyConfig(task.energy);
                        return (
                          <motion.div
                            key={task.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            className={`p-3 rounded-2xl border backdrop-blur-sm transition-all duration-500 ${
                              isOcean
                                ? "bg-[#152A42]/30 border-cyan-500/10"
                                : isSunset
                                  ? "bg-[#2D1B36]/30 border-rose-500/10"
                                  : isDark 
                                    ? "bg-slate-900/40 border-slate-800" 
                                    : "bg-slate-50 border-slate-100"
                            } flex items-center justify-between group hover:opacity-100 transition-all`}
                          >
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                isOcean ? "bg-cyan-500" :
                                isSunset ? "bg-rose-500" :
                                "bg-emerald-500"
                              }`}>
                                <Check
                                  size={12}
                                  className="text-white"
                                  strokeWidth={3}
                                />
                              </div>
                              <span className="font-black text-sm line-through text-slate-400 truncate">
                                {task.text}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 transition-all shrink-0">
                              <button
                                onClick={() => onReactivate(task.id)}
                                className={`p-2 rounded-full transition-all duration-300 text-slate-400 
                                  hover:text-${config.color}-500 active:text-${config.color}-600 
                                  ${isDark ? 'hover:bg-white/5' : 'hover:bg-slate-100'} 
                                  shadow-sm hover:shadow-md 
                                  hover:scale-110 active:scale-95`}
                                title="Restaurar tarea"
                              >
                                <RotateCcw size={14} strokeWidth={2.5} />
                              </button>
                              <button
                                onClick={() => handleDeleteTask(task.id)}
                                className={`p-2 rounded-full transition-all duration-300 text-slate-400 
                                  hover:text-red-500 active:text-red-600 
                                  ${isDark ? 'hover:bg-white/5' : 'hover:bg-red-50'} 
                                  shadow-sm hover:shadow-md 
                                  hover:scale-110 active:scale-95`}
                                title="Eliminar definitivamente"
                              >
                                <Trash2 size={14} strokeWidth={2.5} />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteConfirm(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl text-center border backdrop-blur-xl transition-all duration-500 ${
                isOcean
                  ? "bg-[#0B1A2C]/90 border-cyan-500/30 shadow-cyan-900/40"
                  : isSunset
                    ? "bg-[#2D1B36]/90 border-rose-500/30 shadow-rose-900/40"
                    : isDark 
                      ? "bg-slate-900 border border-slate-800" 
                      : "bg-white border-transparent"
              }`}
            >
              <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={40} strokeWidth={2.5} />
              </div>
              <h3
                className={`text-2xl font-black mb-3 ${isOcean || isSunset || isDark ? "text-white" : "text-gray-900"}`}
              >
                {t('tasks.deleteConfirmTitle')}
              </h3>
              <p className={`text-sm mb-8 font-semibold ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                {t('tasks.deleteConfirmDesc')}
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={confirmDelete}
                  className="w-full py-4 bg-red-500 text-white font-black rounded-3xl shadow-lg shadow-red-500/20 active:scale-95 transition-all hover:bg-red-600"
                >
                  {t('tasks.deleteConfirmAction')}
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className={`w-full py-4 font-black rounded-3xl transition-all ${
                    isDark
                      ? "bg-slate-800 text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {t('tasks.cancel')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Clear All Confirmation Modal */}
      <AnimatePresence>
        {clearAllConfirm && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setClearAllConfirm(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`relative w-full max-w-sm p-8 rounded-[40px] shadow-2xl text-center border backdrop-blur-xl transition-all duration-500 ${
                isOcean
                  ? "bg-[#0B1A2C]/90 border-cyan-500/30 shadow-cyan-900/40"
                  : isDark 
                    ? "bg-slate-900 border-slate-800" 
                    : "bg-white border-transparent"
              }`}
            >
              <div className="w-20 h-20 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={40} strokeWidth={2.5} />
              </div>
              <h3
                className={`text-2xl font-black mb-3 ${isOcean || isSunset || isDark ? "text-white" : "text-gray-900"}`}
              >
                {t('tasks.clearAllConfirmTitle')}
              </h3>
              <p
                className={`text-sm mb-8 font-semibold ${isDark ? "text-slate-400" : "text-slate-500"}`}
              >
                {t('tasks.clearAllConfirmDesc')}
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={confirmClearAll}
                  className="w-full py-4 bg-red-500 text-white font-black rounded-3xl shadow-lg shadow-red-500/20 active:scale-95 transition-all hover:bg-red-600"
                >
                  {t('tasks.clearAllConfirmAction')}
                </button>
                <button
                  onClick={() => setClearAllConfirm(false)}
                  className={`w-full py-4 font-black rounded-3xl transition-all ${
                    isDark
                      ? "bg-slate-800 text-white"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {t('tasks.cancel')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Task Details Modal */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-100 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTask(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={`relative w-full max-w-lg max-h-[80vh] overflow-y-auto rounded-3xl shadow-2xl transition-all duration-500 ${
                isOcean
                  ? "bg-[#0B1A2C]/95 border border-cyan-500/30 backdrop-blur-xl"
                  : isSunset
                    ? "bg-[#2D1B36]/95 border border-rose-500/30 backdrop-blur-xl"
                    : isDark
                      ? "bg-slate-900/95 border border-slate-800 backdrop-blur-xl"
                      : "bg-white/95 backdrop-blur-xl"
              }`}
            >
              {/* Header */}
              <div
                className={`sticky top-0 z-10 p-6 border-b ${
                  isOcean 
                    ? "bg-[#0B1A2C]/95 border-cyan-500/10 backdrop-blur-xl" 
                    : isSunset 
                      ? "bg-[#2D1B36]/95 border-rose-500/10 backdrop-blur-xl" 
                      : isDark 
                        ? "bg-slate-900/95 border-slate-800 backdrop-blur-xl" 
                        : "bg-white/95 border-slate-100 backdrop-blur-xl"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isOcean
                            ? "bg-cyan-500/20 text-cyan-400"
                            : isDark
                              ? `${getEnergyConfig(selectedTask.energy).bg}/10 text-${getEnergyConfig(selectedTask.energy).color}-400`
                              : `${getEnergyConfig(selectedTask.energy).bg}/10 text-${getEnergyConfig(selectedTask.energy).color}-600`
                        }`}
                      >
                        {getEnergyConfig(selectedTask.energy).label}
                      </span>
                      {selectedTask.repeat && (
                        <div className="flex items-center gap-1 opacity-40 text-[9px] font-black uppercase tracking-wider">
                          <RefreshCw size={10} strokeWidth={3} />
                          {selectedTask.repeat === "daily"
                            ? t('tasks.repeatDaily')
                            : selectedTask.repeat === "weekly"
                              ? t('tasks.repeatWeekly')
                              : t('tasks.repeatMonthly')}
                        </div>
                      )}
                    </div>
                    <h2
                      className={`text-2xl font-black tracking-tight leading-tight ${isDark ? "text-white" : "text-slate-900"}`}
                    >
                      {selectedTask.text}
                    </h2>
                  </div>
                  <button
                    onClick={() => setSelectedTask(null)}
                    className={`p-2 rounded-full transition-all ${isDark ? "hover:bg-slate-800" : "hover:bg-slate-100"}`}
                  >
                    <X size={20} className="opacity-50" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* Description */}
                {selectedTask.description && (
                  <div>
                    <h3 className="text-[11px] font-black uppercase tracking-wider opacity-30 mb-3 flex items-center gap-2">
                      <MessageSquare size={12} strokeWidth={3} /> {t('tasks.detailsDescription')}
                    </h3>
                    <p
                      className={`text-sm leading-relaxed font-medium ${isDark ? "text-slate-300" : "text-slate-700"}`}
                    >
                      {selectedTask.description}
                    </p>
                  </div>
                )}

                {/* Subtasks */}
                {selectedTask.subtasks && selectedTask.subtasks.length > 0 && (
                  <div>
                    <h3 className="text-[11px] font-black uppercase tracking-wider opacity-30 mb-3 flex items-center gap-2">
                      <ListTodo size={12} strokeWidth={3} /> {t('tasks.detailsSubtasks').replace('%', selectedTask.subtasks.filter((st) => st.completed).length).replace('%', selectedTask.subtasks.length)}
                    </h3>
                    <div className="space-y-2.5">
                      {selectedTask.subtasks.map((st) => (
                        <div
                          key={st.id}
                          className={`flex items-center gap-3 p-3 rounded-2xl transition-all ${
                            isDark
                              ? "bg-slate-800/40 hover:bg-slate-800/60"
                              : "bg-slate-50 hover:bg-slate-100"
                          }`}
                        >
                          {st.completed ? (
                            <Check
                              size={16}
                              className="text-emerald-500 shrink-0"
                              strokeWidth={3}
                            />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600 shrink-0" />
                          )}
                          <span
                            className={`text-sm font-semibold flex-1 ${
                              st.completed
                                ? "line-through opacity-40"
                                : isDark
                                  ? "text-slate-200"
                                  : "text-slate-800"
                            }`}
                          >
                            {st.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* No additional content message */}
                {!selectedTask.description &&
                  (!selectedTask.subtasks ||
                    selectedTask.subtasks.length === 0) && (
                    <div
                      className={`text-center py-8 ${isDark ? "text-slate-600" : "text-slate-400"}`}
                    >
                      <AlertCircle
                        size={32}
                        className="mx-auto mb-3 opacity-30"
                      />
                      <p className="text-sm font-semibold">
                        {t('tasks.detailsNoDetails')}
                      </p>
                    </div>
                  )}
              </div>

              {/* Footer Actions */}
              <div
                className={`sticky bottom-0 p-6 border-t ${
                  isOcean 
                    ? "bg-[#0B1A2C]/95 border-cyan-500/10 backdrop-blur-xl" 
                    : isSunset 
                      ? "bg-[#2D1B36]/95 border-rose-500/10 backdrop-blur-xl" 
                      : isDark 
                        ? "bg-slate-900/95 border-slate-800 backdrop-blur-xl" 
                        : "bg-white/95 border-slate-100 backdrop-blur-xl"
                }`}
              >
                <div className="flex gap-3">
                  <button
                    onClick={() => setSelectedTask(null)}
                    className={`flex-1 py-3 font-black rounded-2xl transition-all ${
                      isDark
                        ? "bg-slate-800 text-white hover:bg-slate-700"
                        : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                    }`}
                  >
                    {t('tasks.detailsClose')}
                  </button>
                  <button
                    onClick={() => {
                      handleDeleteTask(selectedTask.id);
                      setSelectedTask(null);
                    }}
                    className="px-6 py-3 bg-red-500 text-white font-black rounded-2xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/20"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TaskDeposit;
