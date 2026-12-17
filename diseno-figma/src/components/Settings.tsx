import { useState } from 'react';
import { UserData } from '../App';
import { User, Moon, Sun, Trash2, AlertTriangle, X } from 'lucide-react';

interface SettingsProps {
  userData: UserData;
  onUpdateUser: (data: UserData) => void;
  onClearData: () => void;
}

export function Settings({ userData, onUpdateUser, onClearData }: SettingsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(userData.name);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleSaveName = () => {
    if (editName.trim()) {
      onUpdateUser({ ...userData, name: editName.trim() });
      setIsEditing(false);
    }
  };

  const handleToggleDarkMode = () => {
    onUpdateUser({ ...userData, darkMode: !userData.darkMode });
  };

  const handleClearData = () => {
    onClearData();
    setShowDeleteModal(false);
  };

  return (
    <div className={`min-h-screen ${userData.darkMode ? 'bg-gray-900' : 'bg-gray-50'} px-6 pt-8`}>
      <h1 className={`text-3xl font-bold mb-8 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
        Ajustes
      </h1>

      {/* Profile Section */}
      <div className={`${userData.darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-lg mb-4`}>
        <div className="flex items-center gap-4 mb-4">
          <div className={`w-16 h-16 rounded-full ${
            userData.darkMode ? 'bg-orange-500' : 'bg-orange-400'
          } flex items-center justify-center`}>
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <p className={`text-sm ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
              Perfil de Usuario
            </p>
            {isEditing ? (
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSaveName()}
                className={`w-full px-3 py-2 rounded-xl ${
                  userData.darkMode 
                    ? 'bg-gray-700 text-white' 
                    : 'bg-gray-100 text-gray-900'
                } focus:outline-none focus:ring-2 focus:ring-orange-500`}
                autoFocus
              />
            ) : (
              <h3 className={`text-xl font-bold ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
                {userData.name}
              </h3>
            )}
          </div>
        </div>
        {isEditing ? (
          <div className="flex gap-2">
            <button
              onClick={handleSaveName}
              className="flex-1 py-2 bg-orange-500 text-white font-bold rounded-full hover:bg-orange-600 transition-all"
            >
              Guardar
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditName(userData.name);
              }}
              className={`flex-1 py-2 ${
                userData.darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'
              } font-bold rounded-full hover:bg-gray-300 transition-all`}
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className={`w-full py-2 ${
              userData.darkMode ? 'bg-gray-700 text-white' : 'bg-gray-100 text-gray-700'
            } font-bold rounded-full hover:bg-gray-200 transition-all`}
          >
            Editar Nombre
          </button>
        )}
      </div>

      {/* Dark Mode Toggle */}
      <div className={`${userData.darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-lg mb-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full ${
              userData.darkMode ? 'bg-blue-500/20' : 'bg-blue-100'
            } flex items-center justify-center`}>
              {userData.darkMode ? (
                <Moon className={`w-6 h-6 ${userData.darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              ) : (
                <Sun className={`w-6 h-6 ${userData.darkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              )}
            </div>
            <div>
              <h3 className={`font-bold ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
                Modo Oscuro
              </h3>
              <p className={`text-sm ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {userData.darkMode ? 'Activado' : 'Desactivado'}
              </p>
            </div>
          </div>
          <button
            onClick={handleToggleDarkMode}
            className={`relative w-16 h-8 rounded-full transition-all ${
              userData.darkMode ? 'bg-orange-500' : 'bg-gray-300'
            }`}
          >
            <div className={`absolute w-6 h-6 rounded-full bg-white top-1 transition-all ${
              userData.darkMode ? 'right-1' : 'left-1'
            }`} />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className={`${userData.darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-6 shadow-lg mb-4`}>
        <h3 className={`font-bold mb-4 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
          Estadísticas
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className={`p-4 rounded-2xl ${userData.darkMode ? 'bg-gray-700' : 'bg-orange-50'}`}>
            <p className={`text-sm ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
              Nivel
            </p>
            <p className={`text-2xl font-bold ${userData.darkMode ? 'text-orange-400' : 'text-orange-600'}`}>
              {userData.level}
            </p>
          </div>
          <div className={`p-4 rounded-2xl ${userData.darkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
            <p className={`text-sm ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
              Flow Points
            </p>
            <p className={`text-2xl font-bold ${userData.darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
              {userData.flowPoints}
            </p>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className={`${userData.darkMode ? 'bg-red-900/20 border-2 border-red-500/30' : 'bg-red-50 border-2 border-red-200'} rounded-3xl p-6 shadow-lg`}>
        <h3 className={`font-bold mb-2 ${userData.darkMode ? 'text-red-400' : 'text-red-600'}`}>
          Zona Peligrosa
        </h3>
        <p className={`text-sm mb-4 ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          Esta acción eliminará todos tus datos de forma permanente.
        </p>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="w-full py-3 bg-red-500 text-white font-bold rounded-full hover:bg-red-600 transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <Trash2 className="w-5 h-5" />
          Borrar todos los datos
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-6 z-50 animate-in fade-in">
          <div className={`${userData.darkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl p-8 max-w-sm w-full shadow-2xl`}>
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-12 h-12 text-red-500" />
              </div>
            </div>
            <h3 className={`text-2xl font-bold text-center mb-2 ${userData.darkMode ? 'text-white' : 'text-gray-900'}`}>
              ¿Estás seguro?
            </h3>
            <p className={`text-center mb-6 ${userData.darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Se borrarán todas tus tareas, progreso y configuración. Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleClearData}
                className="flex-1 py-3 bg-red-500 text-white font-bold rounded-full hover:bg-red-600 transition-all active:scale-95"
              >
                BORRAR
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className={`flex-1 py-3 ${
                  userData.darkMode ? 'bg-gray-700 text-white' : 'bg-gray-200 text-gray-700'
                } font-bold rounded-full hover:bg-gray-300 transition-all active:scale-95`}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
