/**
 * SERVIÇO DE ESPECIALIDADES
 * 
 * Serviço para gerenciar especialidades conectado ao backend Python (padrão API_URLS)
 */

import { API_URLS, authenticatedFetch as fetchAPI } from '../config/api.js';

const BASE_URL = API_URLS.ESPECIALIDADES;

// Garantir que a URL termine com barra para evitar redirect
const ensureTrailingSlash = (url) => (url.endsWith('/') ? url : `${url}/`);

/**
 * Lista todas as especialidades
 * @returns {Promise<Array>} Lista de especialidades
 */
export async function listEspecialidades() {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao listar especialidades');
  }
  return res.json();
}

export async function createEspecialidade(payload) {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao criar especialidade');
  }
  return res.json();
}

export async function updateEspecialidade(id, payload) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao atualizar especialidade');
  }
  return res.json();
}

export async function deleteEspecialidade(id) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao excluir especialidade');
  }
}
