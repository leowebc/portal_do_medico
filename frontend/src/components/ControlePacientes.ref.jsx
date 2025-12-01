import React, { useEffect, useState, useCallback } from "react";
import PacientesTable from "./PacientesTable";
import { User } from "lucide-react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { showViewModal } from "../utils/viewModal";
import { listPacientes, createPaciente, updatePaciente, deletePaciente } from "../services/pacientes";

// Funções utilitárias para máscara e validação
function maskCPF(value) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}
function maskPhone(value) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d{1,4})$/, "$1-$2")
    .slice(0, 15);
}
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validateCPF(cpf) {
  return /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf);
}
function validatePhone(phone) {
  return /^\(\d{2}\) \d{5}-\d{4}$/.test(phone);
}

const MySwal = withReactContent(Swal);

function ModalCadastroPaciente({ open, onClose, onSalvo, paciente }) {
  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    data_nascimento: "",
    sexo: "",
    telefone: "",
    email: "",
    endereco: "",
  });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [erros, setErros] = useState({});

  useEffect(() => {
    if (paciente) {
      setForm({ ...paciente });
    } else {
      setForm({
        nome: "",
        cpf: "",
        data_nascimento: "",
        sexo: "",
        telefone: "",
        email: "",
        endereco: "",
      });
    }
    setErros({});
    setErro("");
  }, [paciente, open]);

  function handleChange(e) {
    let { name, value } = e.target;
    if (name === "cpf") value = maskCPF(value);
    if (name === "telefone") value = maskPhone(value);
    setForm({ ...form, [name]: value });
    // Validação em tempo real
    let newErros = { ...erros };
    if (name === "email" && value && !validateEmail(value)) newErros.email = "E-mail inválido";
    else if (name === "email") delete newErros.email;
    if (name === "cpf" && value && !validateCPF(value)) newErros.cpf = "CPF inválido";
    else if (name === "cpf") delete newErros.cpf;
    if (name === "telefone" && value && !validatePhone(value)) newErros.telefone = "Telefone inválido";
    else if (name === "telefone") delete newErros.telefone;
    setErros(newErros);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErro("");

    // Validação final
    let newErros = {};
    if (form.email && !validateEmail(form.email)) newErros.email = "E-mail inválido";
    if (form.cpf && !validateCPF(form.cpf)) newErros.cpf = "CPF inválido";
    if (form.telefone && form.telefone.length > 0 && !validatePhone(form.telefone)) newErros.telefone = "Telefone inválido";
    setErros(newErros);
    if (Object.keys(newErros).length > 0) {
      setLoading(false);
      return;
    }

    const action = paciente
      ? () => updatePaciente(paciente.id, form)
      : () => createPaciente(form);

    action()
      .then(() => {
        onSalvo();
        onClose();
        Swal.fire({
          icon: 'success',
          title: paciente ? 'Paciente atualizado!' : 'Paciente cadastrado!',
          showConfirmButton: false,
          timer: 1500
        });
      })
      .catch((err) => setErro(err.message))
      .finally(() => setLoading(false));
  }

  if (!open) return null;
  const inputClass = "input input-bordered w-full input-sm";
  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl mx-2 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center gap-2">
          <User className="text-blue-700" />
          <h2 className="text-lg font-bold text-blue-800">{paciente ? "Editar Paciente" : "Novo Paciente"}</h2>
        </div>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4" onSubmit={handleSubmit} autoComplete="off">
          <label className="flex flex-col">
            Nome completo
            <input name="nome" value={form.nome} onChange={handleChange} type="text" placeholder="Nome completo" className={inputClass} required aria-label="Nome completo" />
          </label>
          <label className="flex flex-col">
            CPF
            <input name="cpf" value={form.cpf} onChange={handleChange} type="text" placeholder="CPF" className={inputClass} required aria-label="CPF" maxLength={14} />
            {erros.cpf && <span className="text-red-600 text-xs mt-1">{erros.cpf}</span>}
          </label>
          <label className="flex flex-col">
            Data de nascimento
            <input name="data_nascimento" value={form.data_nascimento} onChange={handleChange} type="date" placeholder="Data de nascimento" className={inputClass} required aria-label="Data de nascimento" />
          </label>
          <label className="flex flex-col">
            Sexo
            <select name="sexo" value={form.sexo} onChange={handleChange} className={inputClass} required aria-label="Sexo">
              <option value="">Sexo</option>
              <option value="M">Masculino</option>
              <option value="F">Feminino</option>
              <option value="O">Outro</option>
            </select>
          </label>
          <label className="flex flex-col">
            Telefone
            <input name="telefone" value={form.telefone} onChange={handleChange} type="text" placeholder="Telefone" className={inputClass} aria-label="Telefone" maxLength={15} />
            {erros.telefone && <span className="text-red-600 text-xs mt-1">{erros.telefone}</span>}
          </label>
          <label className="flex flex-col">
            E-mail
            <input name="email" value={form.email} onChange={handleChange} type="email" placeholder="E-mail" className={inputClass} aria-label="E-mail" />
            {erros.email && <span className="text-red-600 text-xs mt-1">{erros.email}</span>}
          </label>
          <label className="flex flex-col md:col-span-2">
            Endereço
            <textarea name="endereco" value={form.endereco} onChange={handleChange} placeholder="Endereço" className={inputClass} rows={2} aria-label="Endereço" />
          </label>
          <div className="md:col-span-2 flex justify-end gap-2 mt-2">
            <button type="button" className="px-3 py-1.5 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={onClose}>Cancelar</button>
            <button type="submit" className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" disabled={loading || Object.keys(erros).length > 0}>
              {loading ? (paciente ? "Salvando..." : "Salvando...") : (paciente ? "Salvar Alterações" : "Salvar")}
            </button>
          </div>
        </form>
        {erro && <div className="m-4 text-red-700 bg-red-50 border border-red-200 rounded p-2 text-xs">{erro}</div>}
      </div>
    </div>
  );
}

export default function ControlePacientesRef() {
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [pacienteEdit, setPacienteEdit] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  const fetchPacientes = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listPacientes();
      const arr = Array.isArray(data) ? data : (data?.pacientes || []);
      setPacientes(arr);
    } catch (e) {
      console.error('Erro ao listar pacientes:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPacientes(); }, [fetchPacientes]);

  // Carregar termo salvo
  useEffect(() => {
    const saved = localStorage.getItem('pacientes_search') || "";
    if (saved) setSearchTerm(saved);
  }, []);

  // Debounce + persistência
  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      localStorage.setItem('pacientes_search', searchTerm);
    }, 300);
    return () => clearTimeout(id);
  }, [searchTerm]);

  function handleNovo() {
    setPacienteEdit(null);
    setModalOpen(true);
  }
  function handleEditar(paciente) {
    setPacienteEdit(paciente);
    setModalOpen(true);
  }
  async function handleDeletar(paciente) {
    const result = await MySwal.fire({
      title: `Excluir paciente?`,
      text: `Deseja realmente excluir o paciente ${paciente.nome}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#1976D2',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Sim, excluir',
      cancelButtonText: 'Cancelar',
      reverseButtons: true
    });
    if (result.isConfirmed) {
      try {
        await deletePaciente(paciente.id);
        await fetchPacientes();
        Swal.fire({
          icon: 'success',
          title: 'Paciente excluído!',
          showConfirmButton: false,
          timer: 1500
        });
      } catch (e) {
        Swal.fire({
          icon: 'error',
          title: 'Erro ao excluir paciente',
          text: e.message || 'Tente novamente.'
        });
      }
    }
  }

  function handleVisualizar(paciente) {
    showViewModal(MySwal, {
      title: paciente.nome,
      html: `
        <div class="space-y-2">
          <div class="grid grid-cols-2 gap-3">
            <div><span class=\"font-semibold text-blue-800\">CPF:</span> ${paciente.cpf || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Nascimento:</span> ${paciente.data_nascimento || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Sexo:</span> ${paciente.sexo || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Telefone:</span> ${paciente.telefone || '—'}</div>
            <div class="col-span-2"><span class=\"font-semibold text-blue-800\">E-mail:</span> ${paciente.email || '—'}</div>
          </div>
          ${paciente.endereco ? `<div class=\"mt-2\"><span class=\"font-semibold text-blue-800\">Endereço:</span><br>${paciente.endereco}</div>` : ''}
        </div>
      `,
      width: '620px'
    });
  }

  const normalized = (v = "") => (v || "").toString().toLowerCase();
  const term = normalized(debouncedSearchTerm);
  const filteredPacientes = term
    ? pacientes.filter((p) => {
        return (
          normalized(p.nome).includes(term) ||
          normalized(p.cpf).includes(term) ||
          normalized(p.telefone).includes(term) ||
          normalized(p.email).includes(term)
        );
      })
    : pacientes;

  return (
    <div>
      <ModalCadastroPaciente open={modalOpen} onClose={() => setModalOpen(false)} onSalvo={fetchPacientes} paciente={pacienteEdit} />
      {loading ? (
        <div className="text-center text-blue-700 mt-8">Carregando pacientes...</div>
      ) : (
        <PacientesTable
          pacientes={filteredPacientes}
          onNovo={handleNovo}
          onEditar={handleEditar}
          onDeletar={handleDeletar}
          onVisualizar={handleVisualizar}
          onSearch={setSearchTerm}
          searchValue={searchTerm}
        />
      )}
    </div>
  );
}
