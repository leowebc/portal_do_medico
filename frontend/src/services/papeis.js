import { API_URLS, authenticatedFetch as fetchAPI } from "../config/api";

const BASE_URL = API_URLS.PAPEIS;

const ensureTrailingSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

export async function listPapeis() {
  const res = await fetchAPI(ensureTrailingSlash(BASE_URL));
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao listar papéis");
  }
  return res.json();
}

export async function createPapel(payload) {
  const res = await fetchAPI(ensureTrailingSlash(BASE_URL), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao criar papel");
  }
  return res.json();
}

export async function updatePapel(id, payload) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar papel");
  }
  return res.json();
}

export async function deletePapel(id) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao excluir papel");
  }
}


