import { useState, useEffect } from 'react';
import { Home } from './components/Home';
import { TaskView } from './components/TaskView';
import { Settings } from './components/Settings';
import { LevelModal } from './components/LevelModal';
import { HomeIcon, CheckSquare, Settings as SettingsIcon } from 'lucide-react';

export interface Task {
  id: string;
  title: string;
  energyLevel: 'high' | 'medium' | 'low';
  completed: boolean;
}

export interface UserData {
  name: string;
  level: number;
  flowPoints: number;
  xp: number;
  darkMode: boolean;
  theme: 'light' | 'ocean' | 'sunset';
}

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'tasks' | 'settings'>('home');
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [userData, setUserData] = useState<UserData>({
    name: 'Javier',
    level: 1,
    flowPoints: 0,
    xp: 0,
    darkMode: false,
    theme: 'light'
  });

  // Load data from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('zenflow_tasks');
    const savedUserData = localStorage.getItem('zenflow_user');
    
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedUserData) setUserData(JSON.parse(savedUserData));
  }, []);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('zenflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('zenflow_user', JSON.stringify(userData));
  }, [userData]);

  const addTask = (title: string, energyLevel: 'high' | 'medium' | 'low') => {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      energyLevel,
      completed: false
    };
    setTasks([...tasks, newTask]);
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const completeTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task && !task.completed) {
      const xpGain = task.energyLevel === 'high' ? 30 : task.energyLevel === 'medium' ? 20 : 10;
      const newXp = userData.xp + xpGain;
      const newLevel = Math.floor(newXp / 100) + 1;
      const newFlowPoints = userData.flowPoints + (task.energyLevel === 'high' ? 3 : task.energyLevel === 'medium' ? 2 : 1);

      setUserData({
        ...userData,
        xp: newXp,
        level: newLevel,
        flowPoints: newFlowPoints
      });

      setTasks(tasks.map(t => t.id === id ? { ...t, completed: true } : t));
    }
  };

  const clearAllData = () => {
    setTasks([]);
    setUserData({
      name: 'Javier',
      level: 1,
      flowPoints: 0,
      xp: 0,
      darkMode: false,
      theme: 'light'
    });
    localStorage.removeItem('zenflow_tasks');
    localStorage.removeItem('zenflow_user');
  };

  return (
    <div className={`min-h-screen ${userData.darkMode ? 'bg-gray-900' : 'bg-white'} transition-colors duration-300`}>
      {/* Main Content */}
      <div className="pb-20 max-w-md mx-auto">
        {currentView === 'home' && (
          <Home 
            userData={userData} 
            onEnergySelect={(level) => setCurrentView('tasks')}
            onLevelClick={() => setShowLevelModal(true)}
          />
        )}
        {currentView === 'tasks' && (
          <TaskView 
            tasks={tasks}
            onAddTask={addTask}
            onDeleteTask={deleteTask}
            onCompleteTask={completeTask}
            darkMode={userData.darkMode}
          />
        )}
        {currentView === 'settings' && (
          <Settings 
            userData={userData}
            onUpdateUser={setUserData}
            onClearData={clearAllData}
          />
        )}
      </div>

      {/* Bottom Navigation */}
      <nav className={`fixed bottom-0 left-0 right-0 ${userData.darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-t shadow-lg`}>
        <div className="max-w-md mx-auto flex justify-around items-center h-16">
          <button
            onClick={() => setCurrentView('home')}
            className={`flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-2xl transition-all ${
              currentView === 'home' 
                ? userData.darkMode ? 'text-orange-400' : 'text-orange-500' 
                : userData.darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            <HomeIcon className="w-6 h-6" />
            <span className="text-xs font-medium">Inicio</span>
          </button>
          <button
            onClick={() => setCurrentView('tasks')}
            className={`flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-2xl transition-all ${
              currentView === 'tasks' 
                ? userData.darkMode ? 'text-orange-400' : 'text-orange-500' 
                : userData.darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            <CheckSquare className="w-6 h-6" />
            <span className="text-xs font-medium">Tareas</span>
          </button>
          <button
            onClick={() => setCurrentView('settings')}
            className={`flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-2xl transition-all ${
              currentView === 'settings' 
                ? userData.darkMode ? 'text-orange-400' : 'text-orange-500' 
                : userData.darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}
          >
            <SettingsIcon className="w-6 h-6" />
            <span className="text-xs font-medium">Ajustes</span>
          </button>
        </div>
      </nav>

      {/* Level Modal */}
      {showLevelModal && (
        <LevelModal 
          userData={userData}
          onClose={() => setShowLevelModal(false)}
        />
      )}
    </div>
  );
}
