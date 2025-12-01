import React from 'react';
import '../styles/preloader.css';

const PreloaderIA = ({ texto = "IA analisando..." }) => {
  return (
    <div className="preloader-container mt-4 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-300 rounded-xl shadow-lg p-4" style={{borderLeftWidth: 4, borderLeftColor: '#1976D2'}}>
      <div className="flex items-center gap-3 text-blue-700">
        {/* Spinner circular moderno com múltiplas camadas */}
        <div className="relative">
          {/* Círculo de fundo */}
          <div className="w-6 h-6 border-2 border-blue-200 rounded-full"></div>
          
          {/* Círculo animado principal */}
          <div className="absolute top-0 left-0 w-6 h-6 border-2 border-transparent border-t-blue-600 rounded-full spinner-smooth"></div>
          
          {/* Círculo interno com delay */}
          <div className="absolute top-1 left-1 w-4 h-4 border border-transparent border-t-blue-400 rounded-full spinner-reverse"></div>
          
          {/* Ponto central */}
          <div className="absolute top-2.5 left-2.5 w-1 h-1 bg-blue-600 rounded-full pulse-smooth"></div>
        </div>
        
        {/* Texto com animação de pontos */}
        <span className="text-sm font-medium">
          {texto}
          <span className="inline-block bounce-smooth ml-1">.</span>
          <span className="inline-block bounce-smooth ml-0.5" style={{animationDelay: '0.2s'}}>.</span>
          <span className="inline-block bounce-smooth ml-0.5" style={{animationDelay: '0.4s'}}>.</span>
        </span>
      </div>
    </div>
  );
};

// Versão compacta para usar em outros lugares
const PreloaderCompacto = ({ tamanho = "sm" }) => {
  const tamanhos = {
    xs: "w-4 h-4",
    sm: "w-5 h-5", 
    md: "w-6 h-6",
    lg: "w-8 h-8"
  };

  return (
    <div className="flex items-center justify-center">
      <div className="relative">
        <div className={`${tamanhos[tamanho]} border-2 border-blue-200 rounded-full`}></div>
        <div className={`absolute top-0 left-0 ${tamanhos[tamanho]} border-2 border-transparent border-t-blue-600 rounded-full animate-spin`}></div>
        <div className={`absolute top-0.5 left-0.5 ${tamanhos[tamanho === 'xs' ? 'xs' : 'sm']} border border-transparent border-t-blue-400 rounded-full animate-spin`} style={{animationDirection: 'reverse', animationDuration: '0.8s'}}></div>
      </div>
    </div>
  );
};

// Versão com gradiente animado
const PreloaderGradiente = () => {
  return (
    <div className="mt-4 bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-100 border border-blue-300 rounded-xl shadow-lg p-4" style={{borderLeftWidth: 4, borderLeftColor: '#1976D2'}}>
      <div className="flex items-center gap-3 text-blue-700">
        {/* Spinner com gradiente */}
        <div className="relative">
          <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-200 to-indigo-200"></div>
          <div className="absolute top-0 left-0 w-6 h-6 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 animate-spin opacity-75"></div>
          <div className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full"></div>
        </div>
        
        <span className="text-sm font-medium">
          IA analisando sintomas
          <span className="inline-block animate-bounce ml-1">.</span>
          <span className="inline-block animate-bounce ml-0.5" style={{animationDelay: '0.1s'}}>.</span>
          <span className="inline-block animate-bounce ml-0.5" style={{animationDelay: '0.2s'}}>.</span>
        </span>
      </div>
    </div>
  );
};

// Versão minimalista
const PreloaderMinimalista = () => {
  return (
    <div className="mt-4 flex items-center justify-center py-4">
      <div className="flex items-center gap-2 text-blue-600">
        <div className="relative">
          <div className="w-4 h-4 border-2 border-blue-300 rounded-full"></div>
          <div className="absolute top-0 left-0 w-4 h-4 border-2 border-transparent border-t-blue-600 rounded-full animate-spin"></div>
        </div>
        <span className="text-sm font-medium">Analisando...</span>
      </div>
    </div>
  );
};

// Versão com ondas
const PreloaderOndas = () => {
  return (
    <div className="mt-4 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-300 rounded-xl shadow-lg p-4" style={{borderLeftWidth: 4, borderLeftColor: '#1976D2'}}>
      <div className="flex items-center gap-3 text-blue-700">
        {/* Ondas animadas */}
        <div className="flex items-center gap-1">
          <div className="w-1 h-4 bg-blue-600 rounded-full animate-pulse"></div>
          <div className="w-1 h-6 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.1s'}}></div>
          <div className="w-1 h-4 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-1 h-6 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.3s'}}></div>
          <div className="w-1 h-4 bg-blue-600 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>
        
        <span className="text-sm font-medium">
          IA analisando sintomas
          <span className="inline-block animate-bounce ml-1">.</span>
          <span className="inline-block animate-bounce ml-0.5" style={{animationDelay: '0.1s'}}>.</span>
          <span className="inline-block animate-bounce ml-0.5" style={{animationDelay: '0.2s'}}>.</span>
        </span>
      </div>
    </div>
  );
};

export { PreloaderIA, PreloaderCompacto, PreloaderGradiente, PreloaderMinimalista, PreloaderOndas };
export default PreloaderIA;