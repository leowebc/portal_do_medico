// Configuração da API - Backend Python FastAPI
export const API_CONFIG = {
  // URL base do backend Python
  BASE_URL: 'http://localhost:8001',
  
  // Endpoints da API
  ENDPOINTS: {
    CARGOS: '/api/cargos',
    DEPARTAMENTOS: '/api/departamentos',
    PACIENTES: '/api/pacientes',
    MEDICOS: '/api/medicos',
    ESPECIALIDADES: '/api/especialidades',
    MEDICAMENTOS: '/api/medicamentos',
    FUNCIONARIOS: '/api/funcionarios',
    PESSOAS: '/api/pessoas',
    CONSULTAS: '/api/consultas',
    USUARIOS: '/api/usuarios',
    AUTH_LOGIN: '/api/usuarios/login',
    AUTH_ME: '/api/usuarios/me',
    CONFIG: '/api/config/clinic',
    PERMISSOES: '/api/permissoes',
    PAPEIS: '/api/papeis',
    PAPEIS_PERMISSOES: '/api/papeis-permissoes'
  }
};

// Função para obter a URL base atual
export const getBaseURL = () => {
  return API_CONFIG.BASE_URL;
};

// Função para obter endpoint completo
export const getEndpoint = (endpoint) => {
  const baseURL = getBaseURL();
  const endpoints = API_CONFIG.ENDPOINTS;
  
  return `${baseURL}${endpoints[endpoint]}`;
};

// URLs prontas para uso
export const API_URLS = {
  CARGOS: getEndpoint('CARGOS'),
  DEPARTAMENTOS: getEndpoint('DEPARTAMENTOS'),
  PACIENTES: getEndpoint('PACIENTES'),
  MEDICOS: getEndpoint('MEDICOS'),
  ESPECIALIDADES: getEndpoint('ESPECIALIDADES'),
  MEDICAMENTOS: getEndpoint('MEDICAMENTOS'),
  FUNCIONARIOS: getEndpoint('FUNCIONARIOS'),
  PESSOAS: getEndpoint('PESSOAS'),
  CONSULTAS: getEndpoint('CONSULTAS'),
  USUARIOS: getEndpoint('USUARIOS'),
  AUTH_LOGIN: getEndpoint('AUTH_LOGIN'),
  AUTH_ME: getEndpoint('AUTH_ME'),
  CONFIG: getEndpoint('CONFIG'),
  PERMISSOES: getEndpoint('PERMISSOES'),
  PAPEIS: getEndpoint('PAPEIS'),
  PAPEIS_PERMISSOES: getEndpoint('PAPEIS_PERMISSOES')
};

// Função para fazer requisições
export const AUTH_TOKEN_KEY = 'medic_auth_token';

export const authenticatedFetch = async (url, options = {}) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    },
    ...options
  };
  
  return fetch(url, defaultOptions);
};

// Função para buscar dados com paginação
export const fetchWithPagination = async (endpoint, params = {}) => {
  const url = new URL(endpoint, getBaseURL());
  
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== '') {
      url.searchParams.append(key, params[key]);
    }
  });
  
  const response = await authenticatedFetch(url.toString());
  
  if (!response.ok) {
    throw new Error('Erro ao buscar dados');
  }
  
  return response.json();
};

// Função para buscar dados de autocomplete
export const fetchAutocomplete = async (endpoint, query) => {
  const url = `${endpoint}/buscar?q=${encodeURIComponent(query)}`;
  const response = await authenticatedFetch(url);
  
  if (!response.ok) {
    throw new Error('Erro ao buscar dados');
  }
  
  return response.json();
};

