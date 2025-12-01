import { API_URLS, authenticatedFetch as fetchAPI } from "../config/api";

const BASE_URL = API_URLS.PESSOAS;
const ensureTrailingSlash = (url) => (url.endsWith("/") ? url : `${url}/`);

export async function listPessoas(search = "") {
  const url = new URL(ensureTrailingSlash(BASE_URL));
  if (search) {
    url.searchParams.set("search", search);
  }
  const res = await fetchAPI(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao listar pessoas");
  }
  return res.json();
}

export async function createPessoa(payload) {
  const res = await fetchAPI(ensureTrailingSlash(BASE_URL), {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao criar pessoa");
  }
  return res.json();
}

export async function updatePessoa(id, payload) {
  const res = await fetchAPI(`${ensureTrailingSlash(BASE_URL)}${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Erro ao atualizar pessoa");
  }
  return res.json();
}
