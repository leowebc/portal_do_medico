import { API_URLS, authenticatedFetch as fetchAPI } from "../config/api";

const BASE_URL = API_URLS.PAPEIS_PERMISSOES;

const ensureTrailingSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

const buildUrlWithQuery = (filters = {}) => {
  const url = new URL(ensureTrailingSlash(BASE_URL));
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.append(key, value);
    }
  });
  return url.toString();
};

export async function listPapeisPermissoes(filters = {}) {
  const res = await fetchAPI(buildUrlWithQuery(filters));
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao listar vínculos de papéis e permissões");
  }
  return res.json();
}

export async function createPapelPermissao(payload) {
  const res = await fetchAPI(ensureTrailingSlash(BASE_URL), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao criar vínculo de permissão");
  }
  return res.json();
}

export async function updatePapelPermissao(id, payload) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar vínculo de permissão");
  }
  return res.json();
}

export async function deletePapelPermissao(id) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "DELETE",
  });
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao excluir vínculo de permissão");
  }
}


