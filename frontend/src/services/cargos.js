import { API_URLS, authenticatedFetch as fetchAPI } from '../config/api.js';

const BASE_URL = API_URLS.CARGOS;

// Garantir que a URL termine com barra para evitar redirect
const ensureTrailingSlash = (url) => {
  return url.endsWith('/') ? url : `${url}/`;
};

export async function listCargos() {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao listar cargos');
  }
  return res.json();
}

export async function createCargo(payload) {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao criar cargo');
  }
  return res.json();
}

export async function updateCargo(id, payload) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao atualizar cargo');
  }
  return res.json();
}

export async function deleteCargo(id) {
  const res = await fetchAPI(`${BASE_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Erro ao excluir cargo');
  }
}


