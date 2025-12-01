import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

import Pagination from "./Pagination";
import { listUsuarios, createUsuario, updateUsuario, deleteUsuario } from "../services/usuarios";
import { listPapeis } from "../services/papeis";
import { listPessoas } from "../services/pessoas";

const MySwal = withReactContent(Swal);

const emptyForm = {
  pessoa_id: "",
  papel_id: "",
  senha: "",
};

function UsuarioModal({ open, onClose, onSave, papeis, pessoas, usuario }) {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (usuario) {
      setForm({
        pessoa_id: String(usuario.pessoa_id),
        papel_id: String(usuario.papel_id),
        senha: "",
      });
    } else {
      setForm(emptyForm);
    }
    setError("");
  }, [usuario, open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await onSave(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const pessoaOptions = pessoas.map((p) => ({ value: String(p.id), label: p.nome }));
  const papelOptions = papeis.map((p) => ({ value: String(p.id), label: p.nome }));

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl mx-4 border border-blue-100">
        <div className="p-4 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-2xl">
          <h2 className="text-lg font-bold text-blue-800">
            {usuario ? "Editar usuário" : "Novo usuário"}
          </h2>
          <p className="text-xs text-blue-600">Vincule pessoas e papéis para liberar acesso</p>
        </div>
        <form className="p-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs uppercase text-blue-500 font-semibold">Pessoa</label>
            <select
              name="pessoa_id"
              value={form.pessoa_id}
              onChange={handleChange}
              className="select select-bordered w-full mt-1"
              required={!usuario}
            >
              <option value="">Selecione a pessoa</option>
              {pessoaOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs uppercase text-blue-500 font-semibold">Papel</label>
            <select
              name="papel_id"
              value={form.papel_id}
              onChange={handleChange}
              className="select select-bordered w-full mt-1"
              required
            >
              <option value="">Selecione o papel</option>
              {papelOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs uppercase text-blue-500 font-semibold">
              {usuario ? "Senha (deixe em branco para manter)" : "Senha inicial"}
            </label>
            <input
              type="password"
              name="senha"
              value={form.senha}
              onChange={handleChange}
              className="input input-bordered w-full mt-1"
              placeholder={usuario ? "********" : "Senha temporária"}
              minLength={6}
            />
          </div>
          {error && (
            <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-2 text-xs">
              {error}
            </div>
          )}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              className="px-4 py-2 rounded-xl border border-blue-200 text-blue-600 hover:bg-blue-50"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ControleUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [usuarioEdit, setUsuarioEdit] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [papeis, setPapeis] = useState([]);
  const [pessoas, setPessoas] = useState([]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [usuariosData, papeisData, pessoasData] = await Promise.all([
        listUsuarios({ search }),
        listPapeis(),
        listPessoas(),
      ]);
      setUsuarios(usuariosData || []);
      setPapeis(papeisData || []);
      setPessoas(pessoasData || []);
    } catch (e) {
      setError(e.message || "Falha ao carregar usuários");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return usuarios;
    return usuarios.filter((u) =>
      (u.pessoa?.nome || "").toLowerCase().includes(term) ||
      (u.papel?.nome || "").toLowerCase().includes(term)
    );
  }, [usuarios, search]);

  const paginated = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filtered.slice(startIndex, startIndex + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  const handleNovo = () => {
    setUsuarioEdit(null);
    setModalOpen(true);
  };

  const handleEditar = (usuario) => {
    setUsuarioEdit(usuario);
    setModalOpen(true);
  };

  const handleDelete = async (usuario) => {
    const result = await MySwal.fire({
      title: `Remover acesso de ${usuario.pessoa?.nome}?`,
      text: "Esta ação não pode ser desfeita.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sim, remover",
      cancelButtonText: "Cancelar",
    });
    if (result.isConfirmed) {
      try {
        await deleteUsuario(usuario.id);
        await refresh();
        MySwal.fire({ icon: "success", title: "Usuário removido!", timer: 1500, showConfirmButton: false });
      } catch (e) {
        MySwal.fire({ icon: "error", title: "Erro ao remover usuário", text: e.message || "Tente novamente." });
      }
    }
  };

  const handleSave = async (formData) => {
    const payload = {
      pessoa_id: Number(formData.pessoa_id),
      papel_id: Number(formData.papel_id),
      senha: formData.senha || undefined,
    };
    if (usuarioEdit) {
      await updateUsuario(usuarioEdit.id, payload);
      await refresh();
      MySwal.fire({ icon: "success", title: "Usuário atualizado!", timer: 1500, showConfirmButton: false });
    } else {
      await createUsuario(payload);
      await refresh();
      MySwal.fire({ icon: "success", title: "Usuário criado!", timer: 1500, showConfirmButton: false });
    }
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow max-w-6xl mx-auto mt-8 border border-blue-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input
            className="input input-bordered w-full"
            placeholder="Buscar usuários..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700" onClick={handleNovo}>
          Novo usuário
        </button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center text-blue-700 mt-8">Carregando usuários...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Papel</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Criado em</th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-center text-gray-500" colSpan={4}>
                    Nenhum usuário encontrado
                  </td>
                </tr>
              ) : (
                paginated.map((u) => (
                  <tr key={u.id} className="hover:bg-blue-50">
                    <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">
                      {u.pessoa?.nome}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">{u.papel?.nome}</td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      {u.criado_em ? new Date(u.criado_em).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex justify-center gap-2">
                        <button
                          className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100"
                          title="Editar"
                          onClick={() => handleEditar(u)}
                        >
                          <svg
                            className="w-3 h-3 text-blue-700 m-auto"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z"
                            />
                          </svg>
                        </button>
                        <button
                          className="w-8 h-8 rounded-md bg-red-50 border border-red-200 hover:bg-red-100"
                          title="Excluir"
                          onClick={() => handleDelete(u)}
                        >
                          <svg
                            className="w-3 h-3 text-red-700 m-auto"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filtered.length}
          itemsPerPage={itemsPerPage}
          showInfo
          itemLabel="usuários"
        />
      )}

      {modalOpen && (
        <UsuarioModal
          open
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          papeis={papeis}
          pessoas={pessoas}
          usuario={usuarioEdit}
        />
      )}
    </div>
  );
}

