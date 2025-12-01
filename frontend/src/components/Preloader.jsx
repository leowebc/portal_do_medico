import React from "react";

// Componente de Preloader Global Reutilizável
const Preloader = ({ isVisible, message = "Carregando...", type = "page" }) => {
  if (!isVisible) return null;
  
  // Preloader para navegação entre páginas
  if (type === "page") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-sm mx-4">
          <div className="flex flex-col items-center space-y-4">
            {/* Spinner Animado */}
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent rounded-full animate-ping border-t-blue-400 opacity-20"></div>
            </div>
            
            {/* Texto */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-800 mb-1">{message}</h3>
              <p className="text-sm text-gray-600">Aguarde um momento...</p>
            </div>
            
            {/* Pontos animados */}
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Preloader para formulários (menor)
  if (type === "form") {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-40">
        <div className="bg-white rounded-xl p-6 shadow-xl max-w-xs mx-4">
          <div className="flex flex-col items-center space-y-3">
            {/* Spinner Menor */}
            <div className="relative">
              <div className="w-12 h-12 border-3 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
            </div>
            
            {/* Texto */}
            <div className="text-center">
              <h3 className="text-base font-medium text-gray-800">{message}</h3>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Preloader para botões (inline)
  if (type === "button") {
    return (
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
        <span>{message}</span>
      </div>
    );
  }
  
  return null;
};

export default Preloader;




