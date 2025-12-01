/**
 * SERVIÇO DE PACIENTES
 *
 * Serviço para gerenciar pacientes conectado ao backend Python (padrão API_URLS)
 */

import { API_URLS, authenticatedFetch as fetchAPI } from '../config/api.js';

const BASE_URL = API_URLS.PACIENTES;

const ensureTrailingSlash = (url) => (url.endsWith('/') ? url : `${url}/`);

export async function listPacientes() {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao listar pacientes');
  }
  return res.json();
}

export async function createPaciente(payload) {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao criar paciente');
  }
  return res.json();
}

export async function updatePaciente(id, payload) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao atualizar paciente');
  }
  return res.json();
}

export async function deletePaciente(id) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao excluir paciente');
  }
}
