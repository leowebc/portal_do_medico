/**
 * SERVIÇO DE MEDICAMENTOS
 * 
 * Serviço para gerenciar medicamentos conectado ao backend Python (padrão API_URLS)
 */

import { API_URLS, authenticatedFetch as fetchAPI } from '../config/api.js';

const BASE_URL = API_URLS.MEDICAMENTOS;

// Garante barra final para evitar redirect
const ensureTrailingSlash = (url) => (url.endsWith('/') ? url : `${url}/`);

/**
 * Lista todos os medicamentos
 * @returns {Promise<Array>} Lista de medicamentos
 */
export async function listMedicamentos() {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao listar medicamentos');
  }
  return res.json();
}

export async function createMedicamento(payload) {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao criar medicamento');
  }
  return res.json();
}

export async function updateMedicamento(id, payload) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao atualizar medicamento');
  }
  return res.json();
}

export async function deleteMedicamento(id) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao excluir medicamento');
  }
}
