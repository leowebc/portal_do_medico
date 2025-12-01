import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

import Pagination from "./Pagination";
import { listPessoas, createPessoa, updatePessoa } from "../services/pessoas";

const MySwal = withReactContent(Swal);

const emptyForm = {
  nome: "",
  cpf: "",
  telefone: "",
  email: "",
  endereco: "",
  data_nascimento: "",
  sexo: "",
};

function PessoaModal({ open, onClose, onSave, pessoa }) {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (pessoa) {
      setForm({
        ...pessoa,
        data_nascimento: pessoa.data_nascimento
          ? new Date(pessoa.data_nascimento).toISOString().split("T")[0]
          : "",
      });
    } else {
      setForm(emptyForm);
    }
    setError("");
  }, [pessoa, open]);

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

  const inputClass = "input input-bordered w-full input-sm";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl mx-4 border border-blue-100">
        <div className="p-4 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-2xl">
          <h2 className="text-lg font-bold text-blue-800">
            {pessoa ? "Editar pessoa" : "Nova pessoa"}
          </h2>
        </div>
        <form className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
          <label className="flex flex-col">
            Nome completo
            <input name="nome" value={form.nome} onChange={handleChange} className={inputClass} required />
          </label>
          <label className="flex flex-col">
            CPF
            <input name="cpf" value={form.cpf} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col">
            Data de nascimento
            <input name="data_nascimento" type="date" value={form.data_nascimento} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col">
            Sexo
            <select name="sexo" value={form.sexo} onChange={handleChange} className={inputClass}>
              <option value="">Selecione</option>
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
              <option value="O">Outro</option>
            </select>
          </label>
          <label className="flex flex-col">
            Telefone
            <input name="telefone" value={form.telefone} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col">
            E-mail
            <input name="email" type="email" value={form.email} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col md:col-span-2">
            Endereço
            <textarea name="endereco" value={form.endereco} onChange={handleChange} className={`${inputClass} h-24`} />
          </label>
          {error && (
            <div className="md:col-span-2 text-red-600 bg-red-50 border border-red-200 rounded-lg p-2 text-xs">
              {error}
            </div>
          )}
          <div className="md:col-span-2 flex justify-end gap-3">
            <button type="button" className="px-4 py-2 rounded-xl border border-blue-200 text-blue-600" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white" disabled={loading}>
              {loading ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ControlePessoas() {
  const [pessoas, setPessoas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [pessoaEdit, setPessoaEdit] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listPessoas(search);
      setPessoas(data || []);
    } catch (e) {
      setError(e.message || "Falha ao carregar pessoas");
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

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return pessoas.slice(start, start + itemsPerPage);
  }, [pessoas, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(pessoas.length / itemsPerPage) || 1;

  const handleNovo = () => {
    setPessoaEdit(null);
    setModalOpen(true);
  };

  const handleEditar = (pessoa) => {
    setPessoaEdit(pessoa);
    setModalOpen(true);
  };

  const handleSave = async (form) => {
    const payload = {
      ...form,
      data_nascimento: form.data_nascimento || null,
    };
    if (pessoaEdit) {
      await updatePessoa(pessoaEdit.id, payload);
      MySwal.fire({ icon: "success", title: "Pessoa atualizada!", timer: 1500, showConfirmButton: false });
    } else {
      await createPessoa(payload);
      MySwal.fire({ icon: "success", title: "Pessoa criada!", timer: 1500, showConfirmButton: false });
    }
    await refresh();
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow max-w-6xl mx-auto mt-8 border border-blue-100">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input
            className="input input-bordered w-full"
            placeholder="Buscar pessoas..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700" onClick={handleNovo}>
          Nova pessoa
        </button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center text-blue-700 mt-8">Carregando pessoas...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">E-mail</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Telefone</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">CPF</th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pessoas.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-center text-gray-500" colSpan={5}>
                    Nenhuma pessoa cadastrada
                  </td>
                </tr>
              ) : (
                paginated.map((pessoa) => (
                  <tr key={pessoa.id} className="hover:bg-blue-50">
                    <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{pessoa.nome}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{pessoa.email || "—"}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{pessoa.telefone || "—"}</td>
                    <td className="px-4 py-2 whitespace-nowrap">{pessoa.cpf || "—"}</td>
                    <td className="px-4 py-2">
                      <div className="flex justify-center gap-2">
                        <button
                          className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100"
                          title="Editar"
                          onClick={() => handleEditar(pessoa)}
                        >
                          <svg className="w-3 h-3 text-blue-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z" />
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

      {pessoas.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={pessoas.length}
          itemsPerPage={itemsPerPage}
          showInfo
          itemLabel="pessoas"
        />
      )}

      {modalOpen && (
        <PessoaModal
          open
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          pessoa={pessoaEdit}
        />
      )}
    </div>
  );
}

