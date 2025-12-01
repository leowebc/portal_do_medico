import React, { useEffect, useState, useCallback, useMemo } from "react";
import Pagination from "./Pagination";
import { Pill } from "lucide-react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { showViewModal } from "../utils/viewModal";
import { listMedicamentos, createMedicamento, updateMedicamento, deleteMedicamento } from "../services/medicamentos";

const MySwal = withReactContent(Swal);

function ModalCadastroMedicamento({ open, onClose, onSalvo, medicamento }) {
  const [form, setForm] = useState({
    nome: "",
    dosagem: "",
    fabricante: "",
    principio_ativo: "",
    forma_farmaceutica: "",
    tipo: "",
    registro_anvisa: "",
    apresentacao: "",
    via_administracao: "",
    tarja: "",
    indicacao: "",
  });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const [errosValidacao, setErrosValidacao] = useState({});

  useEffect(() => {
    if (medicamento) {
      setForm({ 
        ...medicamento
      });
    } else {
      setForm({
        nome: "",
        dosagem: "",
        fabricante: "",
        principio_ativo: "",
        forma_farmaceutica: "",
        tipo: "",
        registro_anvisa: "",
        apresentacao: "",
        via_administracao: "",
        tarja: "",
        indicacao: "",
      });
    }
    setErro("");
  }, [medicamento, open]);

  // Funções de validação
  const validarRegistroAnvisa = (registro) => {
    if (!registro) return true; // Campo opcional
    return /^\d{13}$/.test(registro.replace(/\D/g, '')); // 13 dígitos
  };

  const validarFormulario = () => {
    const erros = {};
    
    if (!form.nome.trim()) {
      erros.nome = 'Nome do medicamento é obrigatório';
    }
    
    if (form.registro_anvisa && !validarRegistroAnvisa(form.registro_anvisa)) {
      erros.registro_anvisa = 'Registro ANVISA deve ter 13 dígitos';
    }
    
    setErrosValidacao(erros);
    return Object.keys(erros).length === 0;
  };

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Limpar erro de validação quando o usuário digitar
    if (errosValidacao[name]) {
      setErrosValidacao(prev => ({ ...prev, [name]: '' }));
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    
    // Validar formulário antes de enviar
    if (!validarFormulario()) {
      return;
    }
    
    setLoading(true);
    setErro("");

    const action = medicamento
      ? () => updateMedicamento(medicamento.id, form)
      : () => createMedicamento(form);

    action()
      .then(() => {
        onSalvo();
        onClose();
        Swal.fire({
          icon: 'success',
          title: medicamento ? 'Medicamento atualizado!' : 'Medicamento cadastrado!',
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
      <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl mx-2 max-h-[90vh] overflow-y-auto border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center gap-2">
          <Pill className="text-blue-700" />
          <h2 className="text-lg font-bold text-blue-800">{medicamento ? "Editar Medicamento" : "Novo Medicamento"}</h2>
        </div>
        <form className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4" onSubmit={handleSubmit} autoComplete="off">
          <label className="flex flex-col">
            Nome do Medicamento *
            <input 
              name="nome" 
              value={form.nome} 
              onChange={handleChange} 
              type="text" 
              placeholder="Nome do medicamento" 
              className={`${inputClass} ${errosValidacao.nome ? 'border-red-500 focus:ring-red-300' : ''}`} 
              required 
              aria-label="Nome do medicamento" 
            />
            {errosValidacao.nome && <span className="text-red-500 text-sm mt-1">{errosValidacao.nome}</span>}
          </label>
          <label className="flex flex-col">
            Dosagem
            <input name="dosagem" value={form.dosagem} onChange={handleChange} type="text" placeholder="Ex: 500mg, 10ml" className={inputClass} aria-label="Dosagem" />
          </label>
          <label className="flex flex-col">
            Fabricante
            <input name="fabricante" value={form.fabricante} onChange={handleChange} type="text" placeholder="Nome do fabricante" className={inputClass} aria-label="Fabricante" />
          </label>
          <label className="flex flex-col">
            Princípio Ativo
            <input name="principio_ativo" value={form.principio_ativo} onChange={handleChange} type="text" placeholder="Princípio ativo" className={inputClass} aria-label="Princípio ativo" />
          </label>
          <label className="flex flex-col">
            Forma Farmacêutica
            <select name="forma_farmaceutica" value={form.forma_farmaceutica} onChange={handleChange} className={inputClass} aria-label="Forma farmacêutica">
              <option value="">Selecione...</option>
              <option value="Comprimido">Comprimido</option>
              <option value="Cápsula">Cápsula</option>
              <option value="Xarope">Xarope</option>
              <option value="Injeção">Injeção</option>
              <option value="Pomada">Pomada</option>
              <option value="Gotas">Gotas</option>
              <option value="Spray">Spray</option>
              <option value="Adesivo">Adesivo</option>
            </select>
          </label>
          <label className="flex flex-col">
            Tipo
            <select name="tipo" value={form.tipo} onChange={handleChange} className={inputClass} aria-label="Tipo">
              <option value="">Selecione...</option>
              <option value="Genérico">Genérico</option>
              <option value="Similar">Similar</option>
              <option value="Referência">Referência</option>
              <option value="Biológico">Biológico</option>
            </select>
          </label>
          <label className="flex flex-col">
            Registro ANVISA
            <input 
              name="registro_anvisa" 
              value={form.registro_anvisa} 
              onChange={handleChange} 
              type="text" 
              placeholder="Número do registro ANVISA (13 dígitos)" 
              className={`${inputClass} ${errosValidacao.registro_anvisa ? 'border-red-500 focus:ring-red-300' : ''}`} 
              aria-label="Registro ANVISA" 
            />
            {errosValidacao.registro_anvisa && <span className="text-red-500 text-sm mt-1">{errosValidacao.registro_anvisa}</span>}
          </label>
          <label className="flex flex-col">
            Apresentação
            <input name="apresentacao" value={form.apresentacao} onChange={handleChange} type="text" placeholder="Ex: Caixa com 20 comprimidos" className={inputClass} aria-label="Apresentação" />
          </label>
          <label className="flex flex-col">
            Via de Administração
            <select name="via_administracao" value={form.via_administracao} onChange={handleChange} className={inputClass} aria-label="Via de administração">
              <option value="">Selecione...</option>
              <option value="Oral">Oral</option>
              <option value="Intravenosa">Intravenosa</option>
              <option value="Intramuscular">Intramuscular</option>
              <option value="Subcutânea">Subcutânea</option>
              <option value="Tópica">Tópica</option>
              <option value="Inalatória">Inalatória</option>
              <option value="Retal">Retal</option>
              <option value="Vaginal">Vaginal</option>
            </select>
          </label>
          <label className="flex flex-col">
            Tarja
            <select name="tarja" value={form.tarja} onChange={handleChange} className={inputClass} aria-label="Tarja">
              <option value="">Selecione...</option>
              <option value="Isento">Isento</option>
              <option value="Tarja Vermelha">Tarja Vermelha</option>
              <option value="Tarja Preta">Tarja Preta</option>
              <option value="Tarja Amarela">Tarja Amarela</option>
            </select>
          </label>
          <label className="flex flex-col md:col-span-2">
            Indicação
            <textarea name="indicacao" value={form.indicacao} onChange={handleChange} placeholder="Indicações terapêuticas" className={inputClass} rows="3" aria-label="Indicação" />
          </label>
          <div className="md:col-span-2 flex justify-end gap-2 mt-2">
            <button type="button" className="px-3 py-1.5 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={onClose}>Cancelar</button>
            <button type="submit" className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" disabled={loading}>
              {loading ? (medicamento ? "Salvando..." : "Salvando...") : (medicamento ? "Salvar Alterações" : "Salvar")}
            </button>
          </div>
        </form>
        {erro && <div className="m-4 text-red-700 bg-red-50 border border-red-200 rounded p-2 text-xs">{erro}</div>}
      </div>
    </div>
  );
}

export default function ControleMedicamentos() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [medicamentoEdit, setMedicamentoEdit] = useState(null);
  const [search, setSearch] = useState('');
  const [filtros, setFiltros] = useState({
    tarja: '',
    via_administracao: '',
    fabricante: '',
    tipo: '',
    forma_farmaceutica: ''
  });
  const [showFiltros, setShowFiltros] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listMedicamentos();
      const base = Array.isArray(data) ? data : (data?.medicamentos || []);
      setItems(base);
    } catch (e) {
      setError(e.message || 'Falha ao carregar medicamentos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const aplicarFiltros = useCallback((arr) => {
    return arr.filter(med => {
      return (!filtros.tarja || med.tarja === filtros.tarja) &&
             (!filtros.via_administracao || med.via_administracao === filtros.via_administracao) &&
             (!filtros.fabricante || (med.fabricante||'').toLowerCase().includes(filtros.fabricante.toLowerCase())) &&
             (!filtros.tipo || med.tipo === filtros.tipo) &&
             (!filtros.forma_farmaceutica || med.forma_farmaceutica === filtros.forma_farmaceutica);
    });
  }, [filtros]);

  const filtered = useMemo(() => {
    const t = (search || '').trim().toLowerCase();
    const base = aplicarFiltros(items);
    if (!t) return base;
    return base.filter(m => (m.nome||'').toLowerCase().includes(t) || (m.apresentacao||'').toLowerCase().includes(t) || (m.registro_anvisa||'').toLowerCase().includes(t));
  }, [items, search, aplicarFiltros]);

  useEffect(()=>{ setCurrentPage(1); }, [search, filtros]);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

  const handlePageChange = useCallback((page, newItemsPerPage = null) => {
    if (newItemsPerPage) setItemsPerPage(newItemsPerPage);
    setCurrentPage(page);
  }, []);

  const handleSearch = useCallback((term) => {
    setSearch(term);
  }, []);

  const handleReload = useCallback(() => {
    refresh();
  }, [refresh]);
 
  // Função para limpar filtros
  const limparFiltros = useCallback(() => {
    setFiltros({
      tarja: '',
      via_administracao: '',
      fabricante: '',
      tipo: '',
      forma_farmaceutica: ''
    });
  }, []);

  // Função para verificar se há filtros ativos
  const temFiltrosAtivos = useCallback(() => {
    return Object.values(filtros).some(valor => valor !== '');
  }, [filtros]);

  function handleNovo() {
    setMedicamentoEdit(null);
    setModalOpen(true);
  }
  
  function handleEditar(medicamento) {
    setMedicamentoEdit(medicamento);
    setModalOpen(true);
  }
  
  async function handleDeletar(medicamento) {
    const result = await MySwal.fire({
      title: `Excluir medicamento?`,
      text: `Deseja realmente excluir o medicamento ${medicamento.nome}?`,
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
        await deleteMedicamento(medicamento.id);
        await refresh();
        Swal.fire({ icon: 'success', title: 'Medicamento excluído!', showConfirmButton: false, timer: 1500 });
      } catch (e) {
        Swal.fire({ icon: 'error', title: 'Erro ao excluir medicamento', text: e.message || 'Tente novamente.' });
      }
    }
  }

  function handleVisualizar(medicamento) {
    showViewModal(MySwal, {
      title: medicamento.nome,
      html: `
        <div class="space-y-2">
          <div class="grid grid-cols-2 gap-3">
            <div><span class=\"font-semibold text-blue-800\">Dosagem:</span> ${medicamento.dosagem || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Fabricante:</span> ${medicamento.fabricante || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Princípio ativo:</span> ${medicamento.principio_ativo || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Forma:</span> ${medicamento.forma_farmaceutica || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Tipo:</span> ${medicamento.tipo || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Registro ANVISA:</span> ${medicamento.registro_anvisa || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Apresentação:</span> ${medicamento.apresentacao || '—'}</div>
            <div><span class=\"font-semibold text-blue-800\">Via:</span> ${medicamento.via_administracao || '—'}</div>
            <div class="col-span-2"><span class=\"font-semibold text-blue-800\">Tarja:</span> ${medicamento.tarja || '—'}</div>
          </div>
          ${medicamento.indicacao ? `<div class=\"mt-2\"><span class=\"font-semibold text-blue-800\">Indicação:</span><br>${medicamento.indicacao}</div>` : ''}
        </div>
      `,
      width: '640px'
    });
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input className="input input-bordered w-full" placeholder="Buscar medicamentos..." value={search} onChange={(e)=>setSearch(e.target.value)} />
        </div>
        <button className="px-3 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={handleNovo}>Novo medicamento</button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center text-blue-700 mt-8">Carregando medicamentos...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Registro ANVISA</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Apresentação</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Via Administração</th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td className="px-4 py-6 text-center text-gray-500" colSpan={5}>Nenhum medicamento encontrado</td></tr>
              ) : paginatedItems.map((m)=> (
                <tr key={m.id} className="hover:bg-blue-50">
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{m.nome}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{m.registro_anvisa}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{m.apresentacao}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{m.via_administracao}</td>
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
          itemLabel="medicamentos"
        />
      )}

      {modalOpen && (
        <ModalCadastroMedicamento
          open
          onClose={() => setModalOpen(false)}
          onSalvo={handleReload}
          medicamento={medicamentoEdit}
        />
      )}
    </div>
  );
} 