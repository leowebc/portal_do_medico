import React, { useEffect, useState, useCallback, useMemo } from "react";
import Pagination from "./Pagination";
import { User } from "lucide-react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { showViewModal } from "../utils/viewModal";
import { listMedicos, createMedico, updateMedico, deleteMedico } from "../services/medicos";
import { listEspecialidades } from "../services/especialidades";

// Funções utilitárias para máscara e validação
function maskCPF(value) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}

function maskCRM(value) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "$1.$2")
    .replace(/(\d{4})(\d{1,2})$/, "$1-$2")
    .slice(0, 9);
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

function validateCRM(crm) {
  return /^\d{2}\.\d{4}-\d{1}$/.test(crm);
}

function validatePhone(phone) {
  return /^\(\d{2}\) \d{5}-\d{4}$/.test(phone);
}

const MySwal = withReactContent(Swal);

function ModalCadastroMedico({ open, onClose, onSalvo, medico }) {
  const emptyForm = {
    nome: "",
    crm: "",
    cpf: "",
    data_nascimento: "",
    sexo: "",
    telefone: "",
    email: "",
    endereco: "",
    especialidade_id: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [erros, setErros] = useState({});
  const [especialidades, setEspecialidades] = useState([]);

  useEffect(() => {
    if (medico) {
      const dataFormatada = medico.data_nascimento
        ? new Date(medico.data_nascimento).toISOString().split("T")[0]
        : "";

      setForm({
        nome: medico.nome || "",
        crm: medico.crm || "",
        cpf: medico.cpf || "",
        data_nascimento: dataFormatada,
        sexo: medico.sexo || "",
        telefone: medico.telefone || "",
        email: medico.email || "",
        endereco: medico.endereco || "",
        especialidade_id: medico.especialidade_id
          ? String(medico.especialidade_id)
          : "",
      });
    } else {
      setForm(emptyForm);
    }
    setErros({});
    setErro("");
  }, [medico, open]);

  // Buscar especialidades quando o modal abrir
  useEffect(() => {
    async function loadEspecialidades() {
      try {
        const data = await listEspecialidades();
        const arr = Array.isArray(data) ? data : (Array.isArray(data?.especialidades) ? data.especialidades : []);
        setEspecialidades(arr);
      } catch (e) {
        console.error('Erro ao buscar especialidades:', e);
      }
    }
    if (open) loadEspecialidades();
  }, [open]);

  function handleChange(e) {
    let { name, value } = e.target;
    if (name === "cpf") value = maskCPF(value);
    if (name === "crm") value = maskCRM(value);
    if (name === "telefone") value = maskPhone(value);
    setForm({ ...form, [name]: value });
    
    // Validação em tempo real
    let newErros = { ...erros };
    if (name === "email" && value && !validateEmail(value)) newErros.email = "E-mail inválido";
    else if (name === "email") delete newErros.email;
    if (name === "cpf" && value && !validateCPF(value)) newErros.cpf = "CPF inválido";
    else if (name === "cpf") delete newErros.cpf;
    if (name === "crm" && value && !validateCRM(value)) newErros.crm = "CRM inválido";
    else if (name === "crm") delete newErros.crm;
    if (name === "telefone" && value && !validatePhone(value)) newErros.telefone = "Telefone inválido";
    else if (name === "telefone") delete newErros.telefone;
    setErros(newErros);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErro("");
    
    // Validação final antes de enviar
    let newErros = {};
    if (form.email && !validateEmail(form.email)) newErros.email = "E-mail inválido";
    if (form.cpf && !validateCPF(form.cpf)) newErros.cpf = "CPF inválido";
    if (form.crm && !validateCRM(form.crm)) newErros.crm = "CRM inválido";
    if (form.telefone && form.telefone.length > 0 && !validatePhone(form.telefone)) newErros.telefone = "Telefone inválido";
    setErros(newErros);
    
    if (Object.keys(newErros).length > 0) {
      setLoading(false);
      return;
    }

    // Preparar dados para envio
    const dadosParaEnviar = {
      ...form,
      // Garantir que a data está no formato correto para o banco
      data_nascimento: form.data_nascimento
        ? new Date(form.data_nascimento).toISOString().split("T")[0]
        : null,
      especialidade_id: form.especialidade_id
        ? Number(form.especialidade_id)
        : null,
    };

    const action = medico
      ? () => updateMedico(medico.id, dadosParaEnviar)
      : () => createMedico(dadosParaEnviar);

    action()
      .then(() => {
        onSalvo();
        onClose();
        Swal.fire({
          icon: 'success',
          title: medico ? 'Médico atualizado!' : 'Médico cadastrado!',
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
      <div className="bg-white rounded-xl shadow-lg w-full max-w-3xl mx-2 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center gap-2">
          <User className="text-blue-700" />
          <h2 className="text-lg font-bold text-blue-800">{medico ? "Editar Médico" : "Novo Médico"}</h2>
        </div>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4" onSubmit={handleSubmit} autoComplete="off">
          <label className="flex flex-col">
            Nome completo
            <input name="nome" value={form.nome} onChange={handleChange} type="text" placeholder="Nome completo" className={inputClass} required aria-label="Nome completo" />
          </label>
          <label className="flex flex-col">
            CRM
            <input name="crm" value={form.crm} onChange={handleChange} type="text" placeholder="CRM" className={inputClass} required aria-label="CRM" maxLength={9} />
            {erros.crm && <span className="text-red-600 text-xs mt-1">{erros.crm}</span>}
          </label>
          <label className="flex flex-col">
            CPF
            <input name="cpf" value={form.cpf} onChange={handleChange} type="text" placeholder="CPF" className={inputClass} required aria-label="CPF" maxLength={14} />
            {erros.cpf && <span className="text-red-600 text-xs mt-1">{erros.cpf}</span>}
          </label>
          <label className="flex flex-col">
            Especialidade
            <select
              name="especialidade_id"
              value={form.especialidade_id}
              onChange={handleChange}
              className={inputClass}
              required
              aria-label="Especialidade"
            >
              <option value="">Selecione uma especialidade</option>
              {especialidades.map((esp) => (
                <option key={esp.id} value={esp.id}>
                  {esp.nome}
                </option>
              ))}
            </select>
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
              {loading ? (medico ? "Salvando..." : "Salvando...") : (medico ? "Salvar Alterações" : "Salvar")}
            </button>
          </div>
        </form>
        {erro && <div className="m-4 text-red-700 bg-red-50 border border-red-200 rounded p-2 text-xs">{erro}</div>}
      </div>
    </div>
  );
}

export default function ControleMedicos() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [medicoEdit, setMedicoEdit] = useState(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listMedicos();
      const arr = Array.isArray(data) ? data : (data?.medicos || []);
      setItems(arr);
    } catch (e) {
      setError(e.message || 'Falha ao carregar médicos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const handlePageChange = useCallback((page, newItemsPerPage = null) => {
    if (newItemsPerPage) setItemsPerPage(newItemsPerPage);
    setCurrentPage(page);
  }, []);

  const handleSearch = useCallback((term) => { setSearch(term); }, []);

  // Função para recarregar mantendo o estado atual
  const handleReload = useCallback(() => { refresh(); }, [refresh]);

  const filtered = useMemo(() => {
    const t = (search || '').trim().toLowerCase();
    if (!t) return items;
    return items.filter(m => (m.nome||'').toLowerCase().includes(t) || (m.crm||'').toLowerCase().includes(t) || (m.especialidade||'').toLowerCase().includes(t));
  }, [items, search]);

  useEffect(() => { setCurrentPage(1); }, [search]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  function handleNovo() {
    setMedicoEdit(null);
    setModalOpen(true);
  }
  
  function handleEditar(medico) {
    setMedicoEdit(medico);
    setModalOpen(true);
  }
  
  async function handleDeletar(medico) {
    const result = await MySwal.fire({
      title: `Excluir médico?`,
      text: `Deseja realmente excluir o médico ${medico.nome}?`,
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
        await deleteMedico(medico.id);
        await refresh();
        Swal.fire({ icon: 'success', title: 'Médico excluído!', showConfirmButton: false, timer: 1500 });
      } catch (e) {
        Swal.fire({ icon: 'error', title: 'Erro ao excluir médico', text: e.message || 'Tente novamente.' });
      }
    }
  }

  function handleVisualizar(medico) {
    showViewModal(MySwal, {
      title: medico.nome,
      html: `
        <div class="space-y-2">
          <div class="grid grid-cols-2 gap-3">
            <div><span class="font-semibold text-blue-800">CRM:</span> ${medico.crm || '—'}</div>
            <div><span class="font-semibold text-blue-800">CPF:</span> ${medico.cpf || '—'}</div>
            <div><span class="font-semibold text-blue-800">Nascimento:</span> ${medico.data_nascimento || '—'}</div>
            <div><span class="font-semibold text-blue-800">Sexo:</span> ${medico.sexo || '—'}</div>
            <div><span class="font-semibold text-blue-800">Especialidade:</span> ${medico.especialidade || '—'}</div>
            <div><span class="font-semibold text-blue-800">Telefone:</span> ${medico.telefone || '—'}</div>
            <div class="col-span-2"><span class="font-semibold text-blue-800">E-mail:</span> ${medico.email || '—'}</div>
          </div>
          ${medico.endereco ? `<div class="mt-2"><span class=\"font-semibold text-blue-800\">Endereço:</span><br>${medico.endereco}</div>` : ''}
        </div>
      `,
      width: '620px'
    });
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input className="input input-bordered w-full" placeholder="Buscar médicos..." value={search} onChange={(e)=>setSearch(e.target.value)} />
        </div>
        <button className="px-3 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={handleNovo}>Novo médico</button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center text-blue-700 mt-8">Carregando médicos...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">CRM</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Especialidade</th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td className="px-4 py-6 text-center text-gray-500" colSpan={4}>Nenhum médico encontrado</td></tr>
              ) : paginatedItems.map((m)=> (
                <tr key={m.id} className="hover:bg-blue-50">
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{m.nome}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{m.crm}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{m.especialidade}</td>
                  <td className="px-4 py-2">
                    <div className="flex justify-center gap-2">
                      <button className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100" title="Editar" onClick={()=>handleEditar(m)}>
                        <svg className="w-3 h-3 text-blue-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z"/></svg>
                      </button>
                      <button className="w-8 h-8 rounded-md bg-red-50 border border-red-200 hover:bg-red-100" title="Excluir" onClick={()=>handleDeletar(m)}>
                        <svg className="w-3 h-3 text-red-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                      <button className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100" title="Visualizar" onClick={()=>handleVisualizar(m)}>
                        <svg className="w-3 h-3 text-blue-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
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
          showInfo={true}
          itemLabel="médicos"
        />
      )}

      {modalOpen && (
        <ModalCadastroMedico
          open
          onClose={() => setModalOpen(false)}
          onSalvo={handleReload}
          medico={medicoEdit}
        />
      )}
    </div>
  );
}
