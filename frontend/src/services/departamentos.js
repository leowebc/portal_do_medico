/**
 * SERVIÇO DE DEPARTAMENTOS
 * 
 * Serviço para gerenciar departamentos conectado ao backend Python
 */

import { API_URLS, authenticatedFetch as fetchAPI } from '../config/api.js';

const BASE_URL = API_URLS.DEPARTAMENTOS;

// Garantir que a URL termine com barra para evitar redirect
const ensureTrailingSlash = (url) => {
  return url.endsWith('/') ? url : `${url}/`;
};

/**
 * Lista todos os departamentos
 * @returns {Promise<Array>} Lista de departamentos
 */
export async function listDepartamentos() {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao listar departamentos');
  }
  return res.json();
}

export async function createDepartamento(payload) {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao criar departamento');
  }
  return res.json();
}

export async function updateDepartamento(id, payload) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao atualizar departamento');
  }
  return res.json();
}

export async function deleteDepartamento(id) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao excluir departamento');
  }
}

