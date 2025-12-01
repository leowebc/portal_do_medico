import React from "react";
// Substituir lucide-react por react-icons
import { FaPlus, FaPenToSquare, FaTrashCan } from "react-icons/fa6";

export default function PacientesTable({ pacientes = [], onNovo, onEditar, onDeletar, onVisualizar = () => {}, onSearch = () => {}, searchValue = "" }) {
  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-5xl mx-auto mt-8 border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
      {/* Controles superiores: busca + novo */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        {/* Campo de busca simples */}
        <div className="flex-1 max-w-md w-full">
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Buscar por nome, CPF, telefone ou e-mail..."
            className="input input-bordered w-full"
            autoComplete="off"
            spellCheck="false"
          />
        </div>
        {/* Botão Novo Paciente */}
        <div className="w-full sm:w-auto flex justify-end">
          <button
            className="group relative inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white border border-blue-600 rounded-lg font-medium transition-all duration-200 hover:bg-blue-700 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 shadow-md hover:shadow-lg"
            onClick={onNovo}
          >
            <FaPlus className="w-4 h-4" />
            <span>Novo Paciente</span>
            <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
              Adicionar novo paciente
            </div>
          </button>
        </div>
      </div>
      {/* Topo azul */}
      <div className="w-full bg-blue-700 rounded-t-lg py-3 px-6 mb-0 flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">Pacientes</h2>
        <span className="text-blue-100 text-sm">{pacientes.length} resultado(s)</span>
      </div>
      <div className="overflow-x-auto" style={{ minWidth: '100%' }}>
        <table className="min-w-full divide-y divide-gray-200" style={{ minWidth: '800px' }}>
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Nome</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">CPF</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Telefone</th>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase">Email</th>
              <th className="px-4 py-2 text-center text-xs font-semibold text-gray-500 uppercase" style={{ minWidth: '450px' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map((p) => (
              <tr key={p.id} className="hover:bg-blue-50">
                <td className="px-4 py-2 whitespace-nowrap">{p.nome}</td>
                <td className="px-4 py-2 whitespace-nowrap">{p.cpf}</td>
                <td className="px-4 py-2 whitespace-nowrap">{p.telefone}</td>
                <td className="px-4 py-2 whitespace-nowrap">{p.email}</td>
                <td className="px-4 py-2 align-middle" style={{ minWidth: '450px' }}>
                  <div className="flex justify-center gap-2">
                    {/* Botão Editar */}
                    <button 
                      className="group relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1" 
                      onClick={() => onEditar(p)} 
                      title="Editar paciente"
                    >
                      <FaPenToSquare className="w-3 h-3 text-blue-600 group-hover:text-blue-700" />
                      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                        Editar
                      </div>
                    </button>

                    {/* Botão Deletar */}
                    <button 
                      className="group relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-red-50 hover:bg-red-100 border border-red-200 hover:border-red-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1" 
                      onClick={() => onDeletar(p)} 
                      title="Excluir paciente"
                    >
                      <FaTrashCan className="w-3 h-3 text-red-600 group-hover:text-red-700" />
                      <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap">
                        Excluir
                      </div>
                    </button>

                    {/* Botão Visualizar (novo) */}
                    <button 
                      className="group relative inline-flex items-center justify-center w-8 h-8 rounded-md bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1" 
                      onClick={() => onVisualizar && onVisualizar(p)} 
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
    </div>
  );
} 