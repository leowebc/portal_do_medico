import { API_URLS, authenticatedFetch as fetchAPI } from "../config/api";

const BASE_URL = API_URLS.PERMISSOES;

const ensureTrailingSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

export async function listPermissoes() {
  const res = await fetchAPI(ensureTrailingSlash(BASE_URL));
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao listar permissões");
  }
  return res.json();
}

export async function createPermissao(payload) {
  const res = await fetchAPI(ensureTrailingSlash(BASE_URL), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao criar permissão");
  }
  return res.json();
}

export async function updatePermissao(id, payload) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar permissão");
  }
  return res.json();
}

export async function deletePermissao(id) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao excluir permissão");
  }
}


