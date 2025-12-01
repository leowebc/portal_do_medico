import React, { useEffect, useState, useCallback, useMemo } from "react";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { showViewModal } from "../utils/viewModal";
import { FaStethoscope } from "react-icons/fa6";
import { listEspecialidades, createEspecialidade, updateEspecialidade, deleteEspecialidade } from "../services/especialidades";
import Pagination from "./Pagination";

const MySwal = withReactContent(Swal);

function ModalCadastroEspecialidade({ open, onClose, onSalvo, especialidade }) {
  const [form, setForm] = useState({
    nome: "",
    descricao: "",
    status: true,
  });
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  

  useEffect(() => {
    if (especialidade) {
      setForm({ ...especialidade });
    } else {
      setForm({ nome: "", descricao: "", status: true });
    }
    setErro("");
  }, [especialidade, open]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setErro("");
    const action = especialidade
      ? () => updateEspecialidade(especialidade.id, form)
      : () => createEspecialidade(form);

    action()
      .then(() => {
        onSalvo();
        onClose();
        Swal.fire({
          icon: 'success',
          title: especialidade ? 'Especialidade atualizada!' : 'Especialidade cadastrada!',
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
      <div className="bg-white rounded-xl shadow-lg w-full max-w-lg mx-2 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
          <h2 className="text-lg font-bold text-blue-800">{especialidade ? "Editar Especialidade" : "Nova Especialidade"}</h2>
        </div>
        <form className="grid grid-cols-1 gap-3 p-4" onSubmit={handleSubmit} autoComplete="off">
          <label className="flex flex-col relative">
            Nome
            <div className="relative">
              <input
                name="nome"
                value={form.nome}
                onChange={handleChange}
                type="text"
                placeholder="Nome da especialidade"
                className={inputClass}
                required
                aria-label="Nome"
                autoComplete="off"
              />
            </div>
          </label>
          <label className="flex flex-col">
            Descrição
            <textarea name="descricao" value={form.descricao} onChange={handleChange} placeholder="Descrição" className={inputClass} rows={2} aria-label="Descrição" />
          </label>
          <label className="flex items-center gap-2">
            <input name="status" type="checkbox" checked={form.status} onChange={handleChange} /> Ativa
          </label>
          <div className="flex justify-end gap-2 mt-2">
            <button type="button" className="px-3 py-1.5 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={onClose}>Cancelar</button>
            <button type="submit" className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" disabled={loading}>
              {loading ? (especialidade ? "Salvando..." : "Salvando...") : (especialidade ? "Salvar Alterações" : "Salvar")}
            </button>
          </div>
        </form>
        {erro && <div className="m-4 text-red-700 bg-red-50 border border-red-200 rounded p-2 text-xs">{erro}</div>}
      </div>
    </div>
  );
}

export default function ControleEspecialidades() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [especialidadeEdit, setEspecialidadeEdit] = useState(null);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await listEspecialidades();
      setItems(data || []);
    } catch (e) {
      setError(e.message || 'Falha ao carregar especialidades');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = useMemo(() => {
    const t = (search || '').trim().toLowerCase();
    if (!t) return items;
    return items.filter(i => (i.nome||'').toLowerCase().includes(t) || (i.descricao||'').toLowerCase().includes(t));
  }, [items, search]);

  useEffect(() => { setCurrentPage(1); }, [search]);

  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filtered.slice(startIndex, startIndex + itemsPerPage);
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

  function handleNovo() {
    setEspecialidadeEdit(null);
    setModalOpen(true);
  }
  function handleEditar(especialidade) {
    setEspecialidadeEdit(especialidade);
    setModalOpen(true);
  }
  async function handleDeletar(especialidade) {
    const result = await MySwal.fire({
      title: `Excluir especialidade?`,
      text: `Deseja realmente excluir a especialidade ${especialidade.nome}?`,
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
        await deleteEspecialidade(especialidade.id);
        await refresh();
        Swal.fire({
          icon: 'success',
          title: 'Especialidade excluída!',
          showConfirmButton: false,
          timer: 1500
        });
      } catch (e) {
        Swal.fire({
          icon: 'error',
          title: 'Erro ao excluir especialidade',
          text: e.message || 'Tente novamente.'
        });
      }
    }
  }

  function handleVisualizar(especialidade) {
    showViewModal(MySwal, {
      title: especialidade.nome,
      html: `
        <div class="space-y-2">
          <div><span class="font-semibold text-blue-800">Nome:</span> ${especialidade.nome}</div>
          <div><span class="font-semibold text-blue-800">Descrição:</span> ${especialidade.descricao || '—'}</div>
          <div><span class="font-semibold text-blue-800">Status:</span>
            <span class="ml-1 px-2 py-0.5 rounded-full text-xs font-medium ${especialidade.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
              ${especialidade.status ? 'Ativa' : 'Inativa'}
            </span>
          </div>
        </div>
      `,
      width: '520px'
    });
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input className="input input-bordered w-full" placeholder="Buscar especialidades..." value={search} onChange={(e)=>setSearch(e.target.value)} />
        </div>
        <button className="px-3 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={handleNovo}>Nova especialidade</button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}

      {loading ? (
        <div className="text-center text-blue-700 mt-8">Carregando especialidades...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
                <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Descrição</th>
                <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td className="px-4 py-6 text-center text-gray-500" colSpan={3}>Nenhuma especialidade encontrada</td></tr>
              ) : paginatedItems.map((esp)=> (
                <tr key={esp.id} className="hover:bg-blue-50">
                  <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{esp.nome}</td>
                  <td className="px-4 py-2 whitespace-nowrap">{esp.descricao}</td>
                  <td className="px-4 py-2">
                    <div className="flex justify-center gap-2">
                      <button className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100" title="Editar" onClick={()=>handleEditar(esp)}>
                        <svg className="w-3 h-3 text-blue-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z"/></svg>
                      </button>
                      <button className="w-8 h-8 rounded-md bg-red-50 border border-red-200 hover:bg-red-100" title="Excluir" onClick={()=>handleDeletar(esp)}>
                        <svg className="w-3 h-3 text-red-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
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
          itemLabel="especialidades"
        />
      )}

      {modalOpen && (<ModalCadastroEspecialidade open onClose={()=>setModalOpen(false)} onSalvo={handleReload} especialidade={especialidadeEdit} />)}
    </div>
  );
}