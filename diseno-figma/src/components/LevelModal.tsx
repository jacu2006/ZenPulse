import { UserData } from '../App';
import { X, Lock, Check } from 'lucide-react';

interface LevelModalProps {
  userData: UserData;
  onClose: () => void;
}

export function LevelModal({ userData, onClose }: LevelModalProps) {
  const xpProgress = userData.xp % 100;
  const xpForNextLevel = 100;

  const themes = [
    { name: 'Tema Claro', level: 1, unlocked: true },
    { name: 'Tema Océano', level: 5, unlocked: userData.level >= 5 },
    { name: 'Tema Sunset', level: 10, unlocked: userData.level >= 10 },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50 animate-in fade-in">
      <div className={`${
        userData.darkMode ? 'bg-gray-800' : 'bg-white'
      } rounded-3xl p-8 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto`}>
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className={`text-3xl font-bold ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
              Nivel {userData.level}
            </h2>
            <p className={`${userData.darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
              Sistema de Gamificación
            </p>
          </div>
          <button
            onClick={onClose}
            className={`p-2 rounded-full ${
              userData.darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            } transition-all`}
          >
            <X className={`w-6 h-6 ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
          </button>
        </div>

        {/* XP Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className={`text-sm font-bold ${userData.darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Progreso XP
            </span>
            <span className={`text-sm font-bold ${userData.darkMode ? 'text-orange-400' : 'text-orange-600'}`}>
              {xpProgress}/{xpForNextLevel} XP
            </span>
          </div>
          <div className={`h-4 ${userData.darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full overflow-hidden`}>
            <div
              className="h-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-500 rounded-full"
              style={{ width: `${(xpProgress / xpForNextLevel) * 100}%` }}
            />
          </div>
          <p className={`text-xs ${userData.darkMode ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
            {100 - xpProgress} XP para el siguiente nivel
          </p>
        </div>

        {/* How to Earn XP */}
        <div className="mb-8">
          <h3 className={`text-lg font-bold mb-4 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
            Cómo Ganar XP
          </h3>
          <div className="space-y-3">
            <div className={`flex items-center gap-3 p-3 rounded-xl ${
              userData.darkMode ? 'bg-orange-500/10' : 'bg-orange-50'
            }`}>
              <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">
                30
              </div>
              <div className="flex-1">
                <p className={`font-bold text-sm ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Tarea de Alta Energía
                </p>
                <p className={`text-xs ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  +3 Flow Points
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-3 p-3 rounded-xl ${
              userData.darkMode ? 'bg-blue-500/10' : 'bg-blue-50'
            }`}>
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                20
              </div>
              <div className="flex-1">
                <p className={`font-bold text-sm ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Tarea de Media Energía
                </p>
                <p className={`text-xs ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  +2 Flow Points
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-3 p-3 rounded-xl ${
              userData.darkMode ? 'bg-emerald-500/10' : 'bg-emerald-50'
            }`}>
              <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-white font-bold">
                10
              </div>
              <div className="flex-1">
                <p className={`font-bold text-sm ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Tarea de Baja Energía
                </p>
                <p className={`text-xs ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  +1 Flow Point
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Rewards */}
        <div>
          <h3 className={`text-lg font-bold mb-4 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
            Recompensas
          </h3>
          <div className="space-y-3">
            {themes.map((theme) => (
              <div
                key={theme.name}
                className={`flex items-center justify-between p-4 rounded-2xl ${
                  theme.unlocked
                    ? userData.darkMode
                      ? 'bg-gray-700'
                      : 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-emerald-200'
                    : userData.darkMode
                    ? 'bg-gray-700/50'
                    : 'bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  {theme.unlocked ? (
                    <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center">
                      <Check className="w-6 h-6 text-white" />
                    </div>
                  ) : (
                    <div className={`w-10 h-10 rounded-full ${
                      userData.darkMode ? 'bg-gray-600' : 'bg-gray-300'
                    } flex items-center justify-center`}>
                      <Lock className={`w-5 h-5 ${userData.darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                    </div>
                  )}
                  <div>
                    <p className={`font-bold ${
                      theme.unlocked 
                        ? userData.darkMode ? 'text-white' : 'text-gray-900'
                        : userData.darkMode ? 'text-gray-500' : 'text-gray-500'
                    }`}>
                      {theme.name}
                    </p>
                    <p className={`text-xs ${
                      theme.unlocked
                        ? userData.darkMode ? 'text-emerald-400' : 'text-emerald-600'
                        : userData.darkMode ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {theme.unlocked ? 'Desbloqueado' : `Nivel ${theme.level} requerido`}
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
          className="w-full mt-8 py-3 bg-gradient-to-r from-orange-400 to-orange-600 text-white font-bold rounded-full hover:from-orange-500 hover:to-orange-700 transition-all active:scale-95"
        >
          ¡Entendido!
        </button>
      </div>
    </div>
  );
}
