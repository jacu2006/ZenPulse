import { UserData } from '../App';
import { Zap, Droplet, Leaf } from 'lucide-react';

interface HomeProps {
  userData: UserData;
  onEnergySelect: (level: 'high' | 'medium' | 'low') => void;
  onLevelClick: () => void;
}

export function Home({ userData, onEnergySelect, onLevelClick }: HomeProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 20) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <div className={`min-h-screen ${userData.darkMode ? 'bg-gray-900' : 'bg-white'}`}>
      {/* Header */}
      <div className="px-6 pt-8 pb-4 flex justify-between items-center">
        <button 
          onClick={onLevelClick}
          className={`px-4 py-2 rounded-full font-bold text-sm ${
            userData.darkMode 
              ? 'bg-orange-500/20 text-orange-400' 
              : 'bg-orange-100 text-orange-600'
          }`}
        >
          LVL {userData.level}
        </button>
        <div className={`px-4 py-2 rounded-full font-bold text-sm ${
          userData.darkMode 
            ? 'bg-blue-500/20 text-blue-400' 
            : 'bg-blue-100 text-blue-600'
        }`}>
          {userData.flowPoints} Flow Points
        </div>
      </div>

      {/* Hero Section */}
      <div className="px-6 pt-8 pb-6">
        <h1 className={`text-3xl font-bold mb-2 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
          {getGreeting()}, {userData.name}.
        </h1>
        <p className={`text-lg ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Hora de recargar
        </p>
      </div>

      {/* Mascot Illustration */}
      <div className="px-6 py-8 flex justify-center">
        <div className="relative">
          <img 
            src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop" 
            alt="ZenFlow Mascot"
            className="w-48 h-48 rounded-full object-cover shadow-2xl"
          />
          <div className={`absolute -bottom-2 -right-2 w-16 h-16 rounded-full ${
            userData.darkMode ? 'bg-orange-500' : 'bg-orange-400'
          } flex items-center justify-center text-3xl shadow-lg`}>
            ☕
          </div>
        </div>
      </div>

      {/* Energy Selectors */}
      <div className="px-6 py-8 space-y-4">
        <h2 className={`text-xl font-bold mb-6 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
          ¿Cómo está tu energía hoy?
        </h2>

        <button
          onClick={() => onEnergySelect('high')}
          className={`w-full p-6 rounded-3xl shadow-lg transition-all hover:scale-105 active:scale-95 ${
            userData.darkMode 
              ? 'bg-gradient-to-br from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400' 
              : 'bg-gradient-to-br from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
              <Zap className="w-8 h-8 text-white" fill="white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-white">Alta</h3>
              <p className="text-white/90">¡A por todas!</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onEnergySelect('medium')}
          className={`w-full p-6 rounded-3xl shadow-lg transition-all hover:scale-105 active:scale-95 ${
            userData.darkMode 
              ? 'bg-gradient-to-br from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400' 
              : 'bg-gradient-to-br from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
              <Droplet className="w-8 h-8 text-white" fill="white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-white">Media</h3>
              <p className="text-white/90">Fluyendo bien</p>
            </div>
          </div>
        </button>

        <button
          onClick={() => onEnergySelect('low')}
          className={`w-full p-6 rounded-3xl shadow-lg transition-all hover:scale-105 active:scale-95 ${
            userData.darkMode 
              ? 'bg-gradient-to-br from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400' 
              : 'bg-gradient-to-br from-emerald-400 to-emerald-500 hover:from-emerald-500 hover:to-emerald-600'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
              <Leaf className="w-8 h-8 text-white" fill="white" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-xl font-bold text-white">Baja</h3>
              <p className="text-white/90">Tareas suaves</p>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
