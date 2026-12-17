import { useState } from 'react';
import { Task } from '../App';
import { Trash2, Zap, Droplet, Leaf, Check } from 'lucide-react';

interface TaskViewProps {
  tasks: Task[];
  onAddTask: (title: string, energyLevel: 'high' | 'medium' | 'low') => void;
  onDeleteTask: (id: string) => void;
  onCompleteTask: (id: string) => void;
  darkMode: boolean;
}

export function TaskView({ tasks, onAddTask, onDeleteTask, onCompleteTask, darkMode }: TaskViewProps) {
  const [taskInput, setTaskInput] = useState('');
  const [selectedEnergy, setSelectedEnergy] = useState<'high' | 'medium' | 'low'>('medium');

  const handleAddTask = () => {
    if (taskInput.trim()) {
      onAddTask(taskInput.trim(), selectedEnergy);
      setTaskInput('');
    }
  };

  const getEnergyConfig = (level: 'high' | 'medium' | 'low') => {
    switch (level) {
      case 'high':
        return { label: 'HIGH ENERGY', color: 'orange', icon: Zap };
      case 'medium':
        return { label: 'MEDIUM ENERGY', color: 'blue', icon: Droplet };
      case 'low':
        return { label: 'LOW ENERGY', color: 'emerald', icon: Leaf };
    }
  };

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} px-6 pt-8`}>
      <h1 className={`text-3xl font-bold mb-8 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        Mis Tareas
      </h1>

      {/* Input Area */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-lg mb-6`}>
        <input
          type="text"
          value={taskInput}
          onChange={(e) => setTaskInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAddTask()}
          placeholder="¿Qué tienes en mente?"
          className={`w-full px-4 py-3 rounded-2xl mb-4 ${
            darkMode 
              ? 'bg-gray-700 text-white placeholder-gray-400' 
              : 'bg-gray-50 text-gray-900 placeholder-gray-500'
          } focus:outline-none focus:ring-2 focus:ring-orange-500`}
        />

        {/* Energy Level Selector */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setSelectedEnergy('high')}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              selectedEnergy === 'high'
                ? 'bg-orange-500 text-white'
                : darkMode
                ? 'bg-gray-700 text-gray-400'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Zap className="w-4 h-4 inline mr-1" />
            Alta
          </button>
          <button
            onClick={() => setSelectedEnergy('medium')}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              selectedEnergy === 'medium'
                ? 'bg-blue-500 text-white'
                : darkMode
                ? 'bg-gray-700 text-gray-400'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Droplet className="w-4 h-4 inline mr-1" />
            Media
          </button>
          <button
            onClick={() => setSelectedEnergy('low')}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              selectedEnergy === 'low'
                ? 'bg-emerald-500 text-white'
                : darkMode
                ? 'bg-gray-700 text-gray-400'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Leaf className="w-4 h-4 inline mr-1" />
            Baja
          </button>
        </div>

        <button
          onClick={handleAddTask}
          className="w-full py-3 bg-black text-white font-bold rounded-full hover:bg-gray-800 transition-all active:scale-95"
        >
          Añadir
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-3 pb-4">
        {tasks.length === 0 ? (
          <div className={`text-center py-12 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
            <p className="text-lg">No hay tareas aún</p>
            <p className="text-sm mt-2">¡Comienza añadiendo tu primera tarea!</p>
          </div>
        ) : (
          tasks.map((task) => {
            const energyConfig = getEnergyConfig(task.energyLevel);
            const Icon = energyConfig.icon;
            
            return (
              <div
                key={task.id}
                className={`${
                  darkMode ? 'bg-gray-800' : 'bg-white'
                } rounded-2xl p-5 shadow-md transition-all ${
                  task.completed ? 'opacity-50' : 'hover:shadow-lg'
                }`}
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() => !task.completed && onCompleteTask(task.id)}
                    className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                      task.completed
                        ? `bg-${energyConfig.color}-500 border-${energyConfig.color}-500`
                        : `border-gray-300 hover:border-${energyConfig.color}-500`
                    }`}
                  >
                    {task.completed && <Check className="w-4 h-4 text-white" />}
                  </button>
                  
                  <div className="flex-1">
                    <h3 className={`font-bold mb-2 ${
                      darkMode ? 'text-white' : 'text-gray-900'
                    } ${task.completed ? 'line-through' : ''}`}>
                      {task.title}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold bg-${energyConfig.color}-100 text-${energyConfig.color}-600 flex items-center gap-1`}>
                        <Icon className="w-3 h-3" />
                        {energyConfig.label}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className={`p-2 rounded-full transition-all ${
                      darkMode 
                        ? 'hover:bg-gray-700 text-gray-400 hover:text-red-400' 
                        : 'hover:bg-gray-100 text-gray-400 hover:text-red-500'
                    }`}
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
