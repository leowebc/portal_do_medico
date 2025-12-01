import React, { useRef, useState, useCallback, useEffect } from "react";
import { FaPlus, FaPenToSquare, FaTrashCan, FaUsers } from "react-icons/fa6";
import Pagination from "./Pagination";

const UsuariosTable = React.memo(function UsuariosTable({ 
  usuarios = [], 
  onNovo, 
  onEditar, 
  onDeletar,
  onVisualizar = () => {},
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  itemsPerPage = 10,
  onPageChange = () => {},
  onSearch = () => {},
  searchValue = ''
}) {
  const searchInputRef = useRef(null);
  const [search, setSearch] = useState('');

  // Sincronizar com a prop searchValue
  useEffect(() => {
    setSearch(searchValue);
  }, [searchValue]);

  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    setSearch(value);
    
    // Debounce para evitar muitas requisições
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      onSearch(value);
    }, 500);
  }, [onSearch]);

  const handleClearSearch = useCallback(() => {
    setSearch('');
    onSearch('');
    searchInputRef.current?.focus();
  }, [onSearch]);

  // Função para exportar dados para Excel (CSV)
  function exportarParaExcel(usuarios) {
    if (!usuarios || usuarios.length === 0) {
      alert('Nenhum usuário para exportar');
      return;
    }

    // Cabeçalhos das colunas
    const headers = [
      'Nome', 'E-mail', 'Tipo', 'Data de Cadastro'
    ];

    // Converter dados para CSV
    const csvContent = [
      headers.join(','),
      ...usuarios.map(user => [
        `"${user.nome || ''}"`, 
        `"${user.email || ''}"`, 
        `"${user.tipo === 'admin' ? 'Administrador' : user.tipo === 'medico' ? 'Médico' : 'Recepcionista'}"`,
        `"${user.created_at ? new Date(user.created_at).toLocaleDateString('pt-BR') : ''}"`
      ].join(','))
    ].join('\n');

    // Criar e baixar arquivo
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `usuarios_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-6xl mx-auto mt-8 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
      {/* Cabeçalho com busca e botão novo */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        {/* Campo de busca */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Buscar usuários..."
              value={search}
              onChange={handleSearchChange}
              autoComplete="off"
              spellCheck="false"
              style={{
                width: '100%',
                paddingLeft: '2.5rem',
                paddingRight: '2.5rem',
                paddingTop: '0.5rem',
                paddingBottom: '0.5rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                outline: 'none',
                backgroundColor: '#ffffff',
                fontSize: '1rem',
                color: '#111827',
                boxSizing: 'border-box'
              }}
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            {search && (
              <button
                onClick={handleClearSearch}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                title="Limpar busca"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
        
        {/* Controles */}
        <div className="flex items-center gap-3">
          {/* Seletor de itens por página */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Itens por página:</label>
            <select 
              value={itemsPerPage} 
              onChange={(e) => onPageChange(1, parseInt(e.target.value))}
              className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
          
          {/* Botão Exportar */}
          <button
            className="group relative inline-flex items-center gap-2 px-4 py-2 bg-white text-blue-700 border border-blue-200 rounded-lg font-medium transition-all duration-200 hover:bg-blue-50 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
            onClick={() => exportarParaExcel(usuarios)}
            title="Exportar para Excel"
          >
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Exportar</span>
            <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
              Baixar como Excel
            </div>
          </button>

          {/* Botão Novo Usuário */}
          <button
            className="group relative inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white border border-blue-600 rounded-lg font-medium transition-all duration-200 hover:bg-blue-700 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 shadow-md hover:shadow-lg"
            onClick={onNovo}
          >
            <FaPlus className="w-4 h-4" />
            <span>Novo Usuário</span>
            <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
              Adicionar novo usuário
            </div>
          </button>
        </div>
      </div>
      
      {/* Topo azul */}
      <div className="w-full bg-blue-700 rounded-t-lg py-3 px-6 mb-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FaUsers className="text-white text-2xl" />
            <h2 className="text-xl font-bold text-white">Usuários</h2>
          </div>
          {search && (
            <span className="text-blue-200 text-sm">
              Buscando por: "{search}"
            </span>
          )}
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">E-mail</th>
              <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Tipo</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Data de Cadastro</th>
              <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.id} className="hover:bg-blue-50">
                <td className="px-4 py-2 whitespace-nowrap font-medium text-gray-900">{usuario.nome}</td>
                <td className="px-4 py-2 whitespace-nowrap">{usuario.email}</td>
                <td className="px-4 py-2 text-center whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    usuario.tipo === 'admin' ? 'bg-red-100 text-red-800' :
                    usuario.tipo === 'medico' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {usuario.tipo === 'admin' ? 'Administrador' :
                     usuario.tipo === 'medico' ? 'Médico' : 'Recepcionista'}
                  </span>
                </td>
                <td className="px-4 py-2 whitespace-nowrap">
                  {usuario.created_at ? new Date(usuario.created_at).toLocaleDateString('pt-BR') : '—'}
                </td>
                <td className="px-4 py-2">
                  <div className="flex justify-center gap-2">
                    {/* Botão Editar */}
                    <button 
                      className="group relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1" 
                      onClick={() => onEditar(usuario)} 
                      title="Editar usuário"
                    >
                      <FaPenToSquare className="w-3 h-3 text-blue-600 group-hover:text-blue-700" />
                      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                        Editar
                      </div>
                    </button>

                    {/* Botão Deletar */}
                    <button 
                      className="group relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-red-50 hover:bg-red-100 border border-red-200 hover:border-red-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1" 
                      onClick={() => onDeletar(usuario)} 
                      title="Excluir usuário"
                    >
                      <FaTrashCan className="w-3 h-3 text-red-600 group-hover:text-red-700" />
                      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                        Excluir
                      </div>
                    </button>

                    {/* Botão Visualizar */}
                    <button 
                      className="group relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1" 
                      onClick={() => onVisualizar(usuario)} 
                      title="Visualizar detalhes"
                    >
                      <svg className="w-3 h-3 text-blue-600 group-hover:text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                        Visualizar
                      </div>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Paginação */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        itemLabel="usuários"
      />
    </div>
  );
});

export default UsuariosTable;




