import React, { useEffect, useState, useMemo, useCallback } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { showViewModal } from "../utils/viewModal";
import Pagination from "./Pagination";
import { listFuncionarios, createFuncionario, updateFuncionario, deleteFuncionario } from "../services/funcionarios";
import { listCargos } from "../services/cargos";
import { listDepartamentos } from "../services/departamentos";

const MySwal = withReactContent(Swal);

const emptyForm = {
  nome: "",
  cpf: "",
  data_nascimento: "",
  sexo: "",
  telefone: "",
  email: "",
  endereco: "",
  cargo_id: "",
  departamento_id: "",
  ativo: true,
};

function maskCPF(value = "") {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}

function maskPhone(value = "") {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{1,4})$/, "$1-$2")
    .slice(0, 15);
}

function ModalFuncionario({ open, onClose, onSalvo, funcionario, cargos, departamentos }) {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (funcionario) {
      setForm({
        nome: funcionario.nome || "",
        cpf: funcionario.cpf || "",
        data_nascimento: funcionario.data_nascimento
          ? new Date(funcionario.data_nascimento).toISOString().split("T")[0]
          : "",
        sexo: funcionario.sexo || "",
        telefone: funcionario.telefone || "",
        email: funcionario.email || "",
        endereco: funcionario.endereco || "",
        cargo_id: funcionario.cargo_id ? String(funcionario.cargo_id) : "",
        departamento_id: funcionario.departamento_id ? String(funcionario.departamento_id) : "",
        ativo: funcionario.ativo ?? true,
      });
    } else {
      setForm(emptyForm);
    }
    setErro("");
  }, [funcionario, open]);

  if (!open) return null;

  function handleChange(e) {
    let { name, value, type, checked } = e.target;
    if (name === "cpf") value = maskCPF(value);
    if (name === "telefone") value = maskPhone(value);
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErro("");

    const payload = {
      ...form,
      data_nascimento: form.data_nascimento || null,
      cargo_id: form.cargo_id ? Number(form.cargo_id) : null,
      departamento_id: form.departamento_id ? Number(form.departamento_id) : null,
    };

    const action = funcionario
      ? () => updateFuncionario(funcionario.id, payload)
      : () => createFuncionario(payload);

    try {
      await action();
      onSalvo();
      onClose();
      MySwal.fire({
        icon: "success",
        title: funcionario ? "Funcionário atualizado!" : "Funcionário cadastrado!",
        showConfirmButton: false,
        timer: 1500,
      });
    } catch (err) {
      setErro(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "input input-bordered w-full input-sm";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl mx-2 border border-blue-200" style={{ borderLeftWidth: 4, borderLeftColor: "#3b82f6" }}>
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
          <h2 className="text-lg font-bold text-blue-800">{funcionario ? "Editar Funcionário" : "Novo Funcionário"}</h2>
        </div>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4" onSubmit={handleSubmit}>
          <label className="flex flex-col">
            Nome completo
            <input name="nome" value={form.nome} onChange={handleChange} className={inputClass} required />
          </label>
          <label className="flex flex-col">
            CPF
            <input name="cpf" value={form.cpf} onChange={handleChange} className={inputClass} required maxLength={14} />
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
            <input name="email" value={form.email} onChange={handleChange} className={inputClass} />
          </label>
          <label className="flex flex-col">
            Cargo
            <select name="cargo_id" value={form.cargo_id} onChange={handleChange} className={inputClass}>
              <option value="">Selecione</option>
              {cargos.map((cargo) => (
                <option key={cargo.id} value={cargo.id}>{cargo.nome}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col">
            Departamento
            <select name="departamento_id" value={form.departamento_id} onChange={handleChange} className={inputClass}>
              <option value="">Selecione</option>
              {departamentos.map((dep) => (
                <option key={dep.id} value={dep.id}>{dep.nome}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 md:col-span-2">
            <input type="checkbox" name="ativo" checked={form.ativo} onChange={handleChange} />
            Funcionário ativo
          </label>
          <label className="flex flex-col md:col-span-2">
            Endereço
            <textarea name="endereco" value={form.endereco} onChange={handleChange} className={`${inputClass} h-20`} />
          </label>
          <div className="md:col-span-2 flex justify-end gap-2 mt-2">
            <button type="button" className="px-3 py-1.5 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={onClose}>Cancelar</button>
            <button type="submit" className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" disabled={loading}>
              {loading ? "Salvando..." : funcionario ? "Salvar alterações" : "Salvar"}
            </button>
          </div>
        </form>
        {erro && <div className="m-4 text-red-700 bg-red-50 border border-red-200 rounded p-2 text-xs">{erro}</div>}
      </div>
    </div>
  );
}

export default function ControleFuncionarios() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [funcionarioEdit, setFuncionarioEdit] = useState(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [cargos, setCargos] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);

  useEffect(() => {
    listCargos().then(setCargos).catch((e) => console.error(e));
    listDepartamentos().then(setDepartamentos).catch((e) => console.error(e));
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listFuncionarios();
      const arr = Array.isArray(data) ? data : data?.funcionarios || [];
      setFuncionarios(arr);
    } catch (e) {
      setError(e.message || "Falha ao carregar funcionários");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return funcionarios;
    return funcionarios.filter((f) =>
      (f.nome || "").toLowerCase().includes(term) ||
      (f.cpf || "").toLowerCase().includes(term) ||
      (f.cargo_nome || "").toLowerCase().includes(term) ||
      (f.departamento_nome || "").toLowerCase().includes(term)
    );
  }, [funcionarios, search]);

  useEffect(() => setCurrentPage(1), [search]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  function handleNovo() {
    setFuncionarioEdit(null);
    setModalOpen(true);
  }

  function handleEditar(funcionario) {
    setFuncionarioEdit(funcionario);
    setModalOpen(true);
  }

  async function handleExcluir(funcionario) {
    const result = await MySwal.fire({
      title: `Excluir funcionário?`,
      text: `Deseja realmente excluir ${funcionario.nome}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#1976D2",
      cancelButtonColor: "#aaa",
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
    });
    if (result.isConfirmed) {
      try {
        await deleteFuncionario(funcionario.id);
        await refresh();
        MySwal.fire({ icon: "success", title: "Funcionário excluído!", timer: 1500, showConfirmButton: false });
      } catch (e) {
        MySwal.fire({ icon: "error", title: "Erro ao excluir funcionário", text: e.message || "Tente novamente." });
      }
    }
  }

  function handleVisualizar(funcionario) {
    showViewModal(MySwal, {
      title: funcionario.nome,
      html: `
        <div class="space-y-2">
          <div><span class="font-semibold text-blue-800">CPF:</span> ${funcionario.cpf || "—"}</div>
          <div><span class="font-semibold text-blue-800">Cargo:</span> ${funcionario.cargo_nome || "—"}</div>
          <div><span class="font-semibold text-blue-800">Departamento:</span> ${funcionario.departamento_nome || "—"}</div>
          <div><span class="font-semibold text-blue-800">Telefone:</span> ${funcionario.telefone || "—"}</div>
          <div><span class="font-semibold text-blue-800">E-mail:</span> ${funcionario.email || "—"}</div>
          <div><span class="font-semibold text-blue-800">Status:</span>
            <span class="ml-1 px-2 py-0.5 rounded-full text-xs font-medium ${funcionario.ativo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
              ${funcionario.ativo ? 'Ativo' : 'Inativo'}
            </span>
          </div>
          ${funcionario.endereco ? `<div><span class="font-semibold text-blue-800">Endereço:</span><br>${funcionario.endereco}</div>` : ""}
        </div>
      `,
      width: "520px",
    });
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200" style={{ borderLeftWidth: 4, borderLeftColor: "#3b82f6" }}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input className="input input-bordered w-full" placeholder="Buscar funcionários..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="px-3 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={handleNovo}>Novo funcionário</button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center text-blue-700 mt-8">Carregando funcionários...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Cargo</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Departamento</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td className="px-4 py-6 text-center text-gray-500" colSpan={5}>Nenhum funcionário encontrado</td></tr>
              ) : paginated.map((f) => (
                <tr key={f.id} className="hover:bg-blue-50">
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{f.nome}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{f.cargo_nome || "—"}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{f.departamento_nome || "—"}</td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${f.ativo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {f.ativo ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex justify-center gap-2">
                      <button className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100" title="Editar" onClick={() => handleEditar(f)}>
                        <svg className="w-3 h-3 text-blue-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z" /></svg>
                      </button>
                      <button className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100" title="Visualizar" onClick={() => handleVisualizar(f)}>
                        <svg className="w-3 h-3 text-blue-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      </button>
                      <button className="w-8 h-8 rounded-md bg-red-50 border border-red-200 hover:bg-red-100" title="Excluir" onClick={() => handleExcluir(f)}>
                        <svg className="w-3 h-3 text-red-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
          itemLabel="funcionários"
        />
      )}

      {modalOpen && (
        <ModalFuncionario
          open
          onClose={() => setModalOpen(false)}
          onSalvo={refresh}
          funcionario={funcionarioEdit}
          cargos={cargos}
          departamentos={departamentos}
        />
      )}
    </div>
  );
}

