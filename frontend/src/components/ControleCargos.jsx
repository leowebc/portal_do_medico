import React, { useEffect, useMemo, useState } from "react";
import { listCargos, createCargo, updateCargo, deleteCargo } from "../services/cargos";
import { listDepartamentos } from "../services/departamentos";
import Swal from "sweetalert2";
import Pagination from "./Pagination";

function ModalCargo({ open, onClose, onSave, initial, departamentos }) {
  if (!open) return null;
  const [form, setForm] = useState(() => ({
    nome: initial?.nome || "",
    descricao: initial?.descricao || "",
    departamento_id: initial?.departamento_id || initial?.departamento?.id || null
  }));
  const [departamentoNome, setDepartamentoNome] = useState(() => initial?.departamento?.nome || "");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setForm({
      nome: initial?.nome || "",
      descricao: initial?.descricao || "",
      departamento_id: initial?.departamento_id || initial?.departamento?.id || null
    });
    setDepartamentoNome(initial?.departamento?.nome || "");
    setValidationError("");
  }, [initial, open]);

  const handleDepartamentoChange = (value) => {
    setDepartamentoNome(value);
    const found = departamentos?.find(
      (d) => d.nome.toLowerCase() === value.trim().toLowerCase()
    );
    setForm((prev) => ({
      ...prev,
      departamento_id: found ? found.id : null
    }));
    if (found) {
      setValidationError("");
    }
  };

  const handleSave = () => {
    if (!form.departamento_id) {
      setValidationError("Selecione um departamento válido.");
      return;
    }
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-md mx-4 rounded-xl shadow-xl border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center justify-between">
          <h4 className="text-base font-bold text-blue-800">{initial ? 'Editar' : 'Novo'} cargo</h4>
          <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={onClose}>Fechar</button>
        </div>
        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-600">Nome</label>
            <input className="input input-bordered w-full input-sm" value={form.nome} onChange={(e)=>setForm(v=>({...v, nome:e.target.value}))} />
          </div>
          <div>
            <label className="text-xs text-gray-600">Departamento</label>
            <input
              className="input input-bordered w-full input-sm"
              list="departamentos-options"
              placeholder="Selecione um departamento"
              value={departamentoNome}
              onChange={(e) => handleDepartamentoChange(e.target.value)}
            />
            <datalist id="departamentos-options">
              {(departamentos || []).map((dep) => (
                <option key={dep.id} value={dep.nome} />
              ))}
            </datalist>
            {validationError && (
              <p className="mt-1 text-xs text-red-600">{validationError}</p>
            )}
          </div>
          <div>
            <label className="text-xs text-gray-600">Descrição</label>
            <textarea className="textarea textarea-bordered w-full" rows={3} value={form.descricao} onChange={(e)=>setForm(v=>({...v, descricao:e.target.value}))}></textarea>
          </div>
        </div>
        <div className="p-3 border-t border-blue-100 flex justify-end gap-2">
          <button className="px-3 py-1 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={onClose}>Cancelar</button>
          <button className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={handleSave}>Salvar</button>
        </div>
      </div>
    </div>
  );
}

export default function ControleCargos() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState({ open:false, initial:null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [departamentos, setDepartamentos] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError('');
      
      try {
        const data = await listCargos();
        if (!cancelled) setItems(data);
      } catch (e) {
        if (!cancelled) {
          setError(e.message || 'Falha ao carregar cargos');
        }
      }
      try {
        const deps = await listDepartamentos();
        if (!cancelled) setDepartamentos(deps);
      } catch (e) {
        if (!cancelled) {
          console.error("Erro ao carregar departamentos", e);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(()=>{
    const t = search.trim().toLowerCase();
    if (!t) return items;
    return items.filter(i => {
      const nome = (i.nome||'').toLowerCase();
      const descricao = (i.descricao||'').toLowerCase();
      const departamentoNome = (i.departamento?.nome || '').toLowerCase();
      return nome.includes(t) || descricao.includes(t) || departamentoNome.includes(t);
    });
  }, [items, search]);

  // Resetar para página 1 quando o filtro mudar
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  // Calcular dados paginados
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filtered.slice(startIndex, endIndex);
  }, [filtered, currentPage, itemsPerPage]);

  // Calcular total de páginas
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const refresh = async () => {
    const data = await listCargos();
    setItems(data);
  };

  const save = async (form) => {
    setError('');
    
    // Confirmação ao editar
    if (modal.initial) {
      const result = await Swal.fire({
        title: 'Confirmar edição?',
        text: `Deseja realmente atualizar o cargo "${modal.initial.nome}"?`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sim, atualizar',
        cancelButtonText: 'Cancelar'
      });

      if (!result.isConfirmed) {
        return;
      }
    }

    try {
      if (modal.initial) {
        await updateCargo(modal.initial.id, form);
        Swal.fire({
          icon: 'success',
          title: 'Cargo atualizado!',
          showConfirmButton: false,
          timer: 1500
        });
      } else {
        await createCargo(form);
        Swal.fire({
          icon: 'success',
          title: 'Cargo criado!',
          showConfirmButton: false,
          timer: 1500
        });
      }
      await refresh();
      setModal({ open:false, initial:null });
    } catch (e) {
      setError(e.message || 'Erro ao salvar');
      Swal.fire({
        icon: 'error',
        title: 'Erro ao salvar',
        text: e.message || 'Não foi possível salvar o cargo'
      });
    }
  };

  const remove = async (id) => {
    const cargo = items.find(c => c.id === id);
    const result = await Swal.fire({
      title: 'Excluir cargo?',
      text: `Deseja realmente excluir o cargo "${cargo?.nome}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sim, excluir',
      cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
      setError('');
      try {
        await deleteCargo(id);
        await refresh();
        Swal.fire({
          icon: 'success',
          title: 'Cargo excluído!',
          showConfirmButton: false,
          timer: 1500
        });
      } catch (e) {
        setError(e.message || 'Erro ao excluir');
        Swal.fire({
          icon: 'error',
          title: 'Erro ao excluir',
          text: e.message || 'Não foi possível excluir o cargo'
        });
      }
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex-1 max-w-md">
          <input className="input input-bordered w-full" placeholder="Buscar cargos..." value={search} onChange={(e)=>setSearch(e.target.value)} />
        </div>
        <button className="px-3 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={()=>setModal({open:true, initial:null})}>Novo cargo</button>
      </div>

      {error && (
        <div className="mb-4 px-3 py-2 rounded bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Cargo</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Departamento</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Descrição</th>
              <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-4 py-6 text-center text-gray-500" colSpan={4}>Carregando...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td className="px-4 py-6 text-center text-gray-500" colSpan={4}>Nenhum cargo encontrado</td></tr>
            ) : paginatedItems.map((c)=> (
              <tr key={c.id} className="hover:bg-blue-50">
                <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{c.nome}</td>
                <td className="px-4 py-2 whitespace-nowrap text-gray-700">{c.departamento?.nome || <span className="text-gray-400">—</span>}</td>
                <td className="px-4 py-2">{c.descricao || <span className="text-gray-400">—</span>}</td>
                <td className="px-4 py-2">
                  <div className="flex justify-center gap-2">
                    <button className="w-8 h-8 rounded-md bg-blue-50 border border-blue-200 hover:bg-blue-100" title="Editar" onClick={()=>setModal({open:true, initial:c})}>
                      <svg className="w-3 h-3 text-blue-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536M4 20h4l10.586-10.586a2 2 0 10-2.828-2.828L5.172 17.172A4 4 0 004 20z"/></svg>
                    </button>
                    <button className="w-8 h-8 rounded-md bg-red-50 border border-red-200 hover:bg-red-100" title="Excluir" onClick={()=>remove(c.id)}>
                      <svg className="w-3 h-3 text-red-700 m-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={filtered.length}
          itemsPerPage={itemsPerPage}
          showInfo={true}
          itemLabel="cargos"
        />
      )}

      {modal.open && (<ModalCargo open onClose={()=>setModal({open:false, initial:null})} onSave={save} initial={modal.initial} departamentos={departamentos} />)}
    </div>
  );
}


