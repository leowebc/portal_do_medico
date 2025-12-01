/**
 * SERVIÇO DE FUNCIONÁRIOS
 */

import { API_URLS, authenticatedFetch as fetchAPI } from "../config/api.js";

const BASE_URL = API_URLS.FUNCIONARIOS;
const ensureTrailingSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

export async function listFuncionarios() {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao listar funcionários");
  }
  return res.json();
}

export async function createFuncionario(payload) {
  const url = ensureTrailingSlash(BASE_URL);
  const res = await fetchAPI(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao criar funcionário");
  }
  return res.json();
}

export async function updateFuncionario(id, payload) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar funcionário");
  }
  return res.json();
}

export async function deleteFuncionario(id) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao excluir funcionário");
  }
}

