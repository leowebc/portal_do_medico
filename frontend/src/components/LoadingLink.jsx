import React from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useGlobalLoading } from '../contexts/LoadingContext';

const LoadingLink = ({ to, children, className, onClick, ...props }) => {
  const { withLoading } = useGlobalLoading();
  const navigate = useNavigate();

  const handleClick = async (e) => {
    if (onClick) {
      onClick(e);
    }
    
    // Se não for um link externo e não tiver preventDefault
    if (to && !e.defaultPrevented) {
      e.preventDefault();
      
      await withLoading(async () => {
        // Simular delay de navegação
        await new Promise(resolve => setTimeout(resolve, 800));
        navigate(to);
      }, "Carregando página...", "page");
    }
  };

  return (
    <RouterLink 
      to={to} 
      className={className}
      onClick={handleClick}
      {...props}
    >
      {children}
    </RouterLink>
  );
};

export default LoadingLink;




