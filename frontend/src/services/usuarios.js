import { API_URLS, authenticatedFetch as fetchAPI } from "../config/api";

const BASE_URL = API_URLS.USUARIOS;
const ensureTrailingSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

export async function listUsuarios(params = {}) {
  const url = new URL(ensureTrailingSlash(BASE_URL));
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });
  const res = await fetchAPI(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao listar usuários");
  }
  return res.json();
}

export async function createUsuario(payload) {
  const res = await fetchAPI(ensureTrailingSlash(BASE_URL), {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao criar usuário");
  }
  return res.json();
}

export async function updateUsuario(id, payload) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar usuário");
  }
  return res.json();
}

export async function deleteUsuario(id) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao excluir usuário");
  }
}

