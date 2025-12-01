import React, { createContext, useContext, useState, useCallback } from 'react';
import Preloader from '../components/Preloader';

const LoadingContext = createContext();

export const useGlobalLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useGlobalLoading deve ser usado dentro de LoadingProvider');
  }
  return context;
};

export const LoadingProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Carregando...');
  const [loadingType, setLoadingType] = useState('page');

  const startLoading = useCallback((message = 'Carregando...', type = 'page') => {
    setLoadingMessage(message);
    setLoadingType(type);
    setIsLoading(true);
  }, []);

  const stopLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  const withLoading = useCallback(async (asyncFunction, message = 'Carregando...', type = 'page') => {
    try {
      startLoading(message, type);
      const result = await asyncFunction();
      return result;
    } finally {
      stopLoading();
    }
  }, [startLoading, stopLoading]);

  const value = {
    isLoading,
    loadingMessage,
    loadingType,
    startLoading,
    stopLoading,
    withLoading
  };

  return (
    <LoadingContext.Provider value={value}>
      {children}
      <Preloader 
        isVisible={isLoading} 
        message={loadingMessage} 
        type={loadingType} 
      />
    </LoadingContext.Provider>
  );
};




