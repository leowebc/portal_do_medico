import React, { useEffect, useState } from 'react';
import { sugerirExamesComGPT } from '../utils/openai';

const ExameCard = ({ exame, onAceitar, onRejeitar, onOpen }) => {
  const [hover, setHover] = useState(false);

  return (
    <div
      className={`min-w-[240px] max-w-[260px] bg-white border border-blue-200 rounded-xl shadow-md transition-all duration-200 overflow-hidden ${hover ? 'scale-[1.02] shadow-lg' : ''}`}
      style={{ borderLeftWidth: 4, borderLeftColor: '#3b82f6' }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={() => onOpen && onOpen(exame)}
    >
      <div className="p-3 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1 pr-2">
            <h3 className="text-sm font-bold text-blue-800 leading-snug line-clamp-2">
              {exame.nome}
            </h3>
            {exame.tipo && (
              <span className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-full border border-blue-200 bg-blue-50 text-blue-700">
                {exame.tipo}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className={`p-3 ${hover ? 'max-h-56' : 'max-h-16'} transition-all duration-300 overflow-hidden`}>
        {exame.finalidade && (
          <p className="text-xs text-gray-700 leading-relaxed">
            {exame.finalidade}
          </p>
        )}
        {exame.observacoes && (
          <p className="mt-2 text-xs text-blue-700">
            {exame.observacoes}
          </p>
        )}
      </div>

      <div className="px-3 pb-3">
        <div className="flex gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); onAceitar(exame); }}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-1.5 px-2 rounded-lg transition-colors duration-200 flex items-center justify-center gap-1"
          >
            Solicitar
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onRejeitar(exame); }}
            className="bg-white hover:bg-blue-50 text-blue-700 text-xs font-medium py-1.5 px-2 rounded-lg transition-colors duration-200 border border-blue-200 flex items-center justify-center"
          >
            Dispensar
          </button>
        </div>
      </div>
    </div>
  );
};

const ExamesSugeridos = ({ diagnosticos, sintomas, onAceitarExame, pacienteAtual, dataSelecionadaISO }) => {
  const [exames, setExames] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [carregado, setCarregado] = useState(false);
  const [selectedExame, setSelectedExame] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [ordenacao, setOrdenacao] = useState('urgencia'); // urgencia | nome
  const [exibirTodos, setExibirTodos] = useState(false);

  useEffect(() => {
    if (!diagnosticos || diagnosticos.length === 0 || carregado) return;
    carregarExames();
  }, [diagnosticos]);

  async function carregarExames() {
    setCarregando(true);
    setCarregado(true);
    try {
      const todos = [];
      for (const d of diagnosticos) {
        const lista = await sugerirExamesComGPT(d.nome || d.diagnostico || d.title, sintomas);
        (lista || []).forEach(x => todos.push({ ...x, diagnosticoRelacionado: d.nome || d.title || '' }));
      }
      // Remover duplicados por nome
      const unicos = todos.reduce((acc, e) => {
        if (!acc.find(x => x.nome === e.nome)) acc.push(e);
        return acc;
      }, []);
      // Ordenar por urgência (Alta > Média > Baixa) inicialmente
      const prioridade = { 'Alta': 3, 'Média': 2, 'Media': 2, 'Baixa': 1 };
      const ordenados = [...unicos].sort((a, b) => (prioridade[b.urgencia] || 0) - (prioridade[a.urgencia] || 0));
      setExames(ordenados);
    } catch (e) {
      console.error('Erro ao carregar exames:', e);
      setExames([]);
    } finally {
      setCarregando(false);
    }
  }

  const handleAceitar = (exame) => {
    onAceitarExame && onAceitarExame(exame);
    setExames(prev => prev.filter(e => e.nome !== exame.nome));
  };

  const handleRejeitar = (exame) => {
    setExames(prev => prev.filter(e => e.nome !== exame.nome));
  };

  if (carregando) {
    return (
      <div className="mt-4 bg-white border border-blue-200 rounded-xl shadow-lg p-4">
        <div className="flex items-center gap-3 text-blue-700">
          <svg className="animate-spin h-5 w-5 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
          </svg>
          <span className="text-sm font-medium">Gerando exames sugeridos...</span>
        </div>
      </div>
    );
  }

  if (!exames.length) return null;

  // Ordenação dinâmica
  const examesOrdenados = (() => {
    if (ordenacao === 'nome') {
      return [...exames].sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
    }
    const prioridade = { 'Alta': 3, 'Média': 2, 'Media': 2, 'Baixa': 1 };
    return [...exames].sort((a, b) => (prioridade[b.urgencia] || 0) - (prioridade[a.urgencia] || 0));
  })();

  const total = examesOrdenados.length;
  const visiveis = examesOrdenados;

  return (
    <div className="mt-4">
      <div className="bg-white border border-blue-200 rounded-xl shadow-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a10 10 0 11-20 0 10 10 0 0120 0z" />
          </svg>
          <h3 className="text-lg font-semibold text-blue-800">Exames Sugeridos <span className="text-sm text-blue-600">({total})</span></h3>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <select className="select select-bordered select-sm text-sm" value={ordenacao} onChange={e => setOrdenacao(e.target.value)}>
            <option value="urgencia">Ordenar por urgência</option>
            <option value="nome">Ordenar por nome</option>
          </select>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 pr-1">
          {visiveis.map((exame, idx) => (
            <ExameCard key={`${exame.nome}-${idx}`} exame={exame} onAceitar={handleAceitar} onRejeitar={handleRejeitar} onOpen={(e) => { setSelectedExame(e); setShowModal(true); }} />
          ))}
        </div>
      </div>

      {showModal && selectedExame && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-white w-full max-w-md mx-4 rounded-xl shadow-xl border border-blue-200">
            <div className="p-4 border-b border-gray-100">
              <h4 className="text-base font-bold text-blue-800">{selectedExame.nome}</h4>
              {selectedExame.tipo && (
                <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] rounded-full border border-blue-200 bg-blue-50 text-blue-700">
                  {selectedExame.tipo}
                </div>
              )}
            </div>
            <div className="p-4 space-y-3">
              {selectedExame.finalidade && (
                <div>
                  <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Finalidade</div>
                  <p className="text-sm text-gray-700">{selectedExame.finalidade}</p>
                </div>
              )}
              {selectedExame.observacoes && (
                <div>
                  <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Observações</div>
                  <p className="text-sm text-blue-700">{selectedExame.observacoes}</p>
                </div>
              )}
              {selectedExame.diagnosticoRelacionado && (
                <div>
                  <div className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Diagnóstico Relacionado</div>
                  <p className="text-sm text-gray-700">{selectedExame.diagnosticoRelacionado}</p>
                </div>
              )}
            </div>
            <div className="px-4 py-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                className="bg-white hover:bg-blue-50 text-blue-700 text-sm font-medium py-2 px-3 rounded-lg border border-blue-200"
                onClick={() => setShowModal(false)}
              >
                Fechar
              </button>
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-3 rounded-lg"
                onClick={() => { handleAceitar(selectedExame); setShowModal(false); }}
              >
                Solicitar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamesSugeridos;


