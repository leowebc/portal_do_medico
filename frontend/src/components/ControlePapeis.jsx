import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import {
  listPapeis,
  createPapel,
  updatePapel,
  deletePapel,
} from "../services/papeis";

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
};

function ModalPapel({ open, onClose, onSave, initial }) {
  if (!open) return null;
  const [form, setForm] = useState(() => ({
    nome: initial?.nome || "",
    descricao: initial?.descricao || "",
  }));
  useEffect(() => {
    setForm({
      nome: initial?.nome || "",
      descricao: initial?.descricao || "",
    });
  }, [initial]);

  const handleSave = () => {
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div
        className="relative bg-white w-full max-w-lg mx-4 rounded-xl shadow-xl border border-blue-200"
        style={{ borderLeftWidth: 4, borderLeftColor: "#3b82f6" }}
      >
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center justify-between">
          <h4 className="text-base font-bold text-blue-800">
            {initial ? "Editar" : "Novo"} papel
          </h4>
          <button
            className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
            onClick={onClose}
          >
            Fechar
          </button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-600">Nome</label>
            <input
              className="input input-bordered w-full input-sm"
              value={form.nome}
              onChange={(e) =>
                setForm((v) => ({
                  ...v,
                  nome: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <label className="text-xs text-gray-600">Descrição</label>
            <textarea
              className="textarea textarea-bordered w-full"
              rows={3}
              value={form.descricao}
              onChange={(e) =>
                setForm((v) => ({
                  ...v,
                  descricao: e.target.value,
                }))
              }
            ></textarea>
          </div>
          {initial && (
            <div className="text-xs text-gray-500">
              Criado em: <span className="font-semibold">{formatDate(initial.criado_em)}</span>
            </div>
          )}
        </div>
        <div className="p-3 border-t border-blue-100 flex justify-end gap-2">
          <button
            className="px-3 py-1 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
            onClick={handleSave}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ControlePapeis() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState({ open: false, initial: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await listPapeis();
        if (active) setItems(data);
      } catch (e) {
        if (active) setError(e.message || "Falha ao carregar papéis");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => {
      active = false;
    };
  }, []);

  const refresh = async () => {
    const data = await listPapeis();
    setItems(data);
  };

  const filtered = useMemo(() => {
    const t = search.trim().toLowerCase();
    if (!t) return items;
    return items.filter(
      (i) =>
        (i.nome || "").toLowerCase().includes(t) ||
        (i.descricao || "").toLowerCase().includes(t)
    );
  }, [items, search]);

  const save = async (form) => {
    setError("");
    try {
      if (modal.initial) {
        const result = await Swal.fire({
          title: "Confirmar edição?",
          text: `Deseja atualizar o papel "${modal.initial.nome}"?`,
          icon: "question",
          showCancelButton: true,
          confirmButtonColor: "#3085d6",
          cancelButtonColor: "#6c757d",
          confirmButtonText: "Sim, atualizar",
          cancelButtonText: "Cancelar",
        });
        if (!result.isConfirmed) return;
        await updatePapel(modal.initial.id, form);
        Swal.fire({
          icon: "success",
          title: "Papel atualizado!",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        await createPapel(form);
        Swal.fire({
          icon: "success",
          title: "Papel criado!",
          timer: 1500,
          showConfirmButton: false,
        });
      }
      await refresh();
      setModal({ open: false, initial: null });
    } catch (e) {
      setError(e.message || "Erro ao salvar papel");
      Swal.fire({
        icon: "error",
        title: "Erro ao salvar",
        text: e.message || "Não foi possível salvar o papel",
      });
    }
  };

  const remove = async (id) => {
    const papel = items.find((i) => i.id === id);
    const result = await Swal.fire({
      title: "Excluir papel?",
      text: `Deseja excluir "${papel?.nome}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
    });
    if (!result.isConfirmed) return;

    try {
      await deletePapel(id);
      await refresh();
      Swal.fire({
        icon: "success",
        title: "Papel excluído!",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (e) {
      setError(e.message || "Erro ao excluir papel");
      Swal.fire({
        icon: "error",
        title: "Erro ao excluir",
        text: e.message || "Não foi possível excluir o papel",
      });
    }
  };

  return (
    <div
      className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200"
      style={{ borderLeftWidth: 4, borderLeftColor: "#3b82f6" }}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input
            className="input input-bordered w-full"
            placeholder="Buscar papéis..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="px-3 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700"
          onClick={() => setModal({ open: true, initial: null })}
        >
          Novo papel
        </button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                Nome
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                Descrição
              </th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">
                Criado em
              </th>
              <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">
                Ações
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                  Carregando papéis...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                  Nenhum papel cadastrado
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="hover:bg-blue-50">
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">
                    {r.nome}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">{r.descricao}</td>
                  <td className="px-4 py-2 whitespace-nowrap text-blue-800">
                    {formatDate(r.criado_em)}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-center gap-2">
                      <button
                        className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100"
                        title="Editar"
                        onClick={() => setModal({ open: true, initial: r })}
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
                            strokeWidth="2"
                            d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z"
                          />
                        </svg>
                      </button>
                      <button
                        className="w-8 h-8 rounded-md bg-red-50 border border-red-200 hover:bg-red-100"
                        title="Excluir"
                        onClick={() => remove(r.id)}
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
                            strokeWidth="2"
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

      {modal.open && (
        <ModalPapel
          open
          onClose={() => setModal({ open: false, initial: null })}
          onSave={save}
          initial={modal.initial}
        />
      )}
    </div>
  );
}


