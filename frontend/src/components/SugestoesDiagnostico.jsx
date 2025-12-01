import React, { useState, useEffect } from 'react';
import { analisarSintomasComGPT, sugerirMedicamentosComGPT } from '../utils/openai';

const DiagnosticoCard = ({ diagnostico, onAceitar, onRejeitar, onGerarMedicamentos }) => {
  const [mostrarDetalhes, setMostrarDetalhes] = useState(false);
  
  const getCorConfianca = (confianca) => {
    if (confianca >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (confianca >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  return (
    <div className="min-w-[300px] max-w-[380px] bg-white border border-blue-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200">
      {/* Header do card */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-blue-800 mb-1">
              {diagnostico.nome}
            </h3>
            <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getCorConfianca(diagnostico.confianca)}`}>
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              {diagnostico.confianca}% de confiança
            </div>
          </div>
          <button
            onClick={() => setMostrarDetalhes(!mostrarDetalhes)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className={`w-5 h-5 transform transition-transform ${mostrarDetalhes ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Conteúdo do card */}
      <div className="p-4">
        <p className="text-sm text-gray-700 mb-3 leading-relaxed">
          {diagnostico.descricao}
        </p>

        {/* Detalhes expandidos */}
        {mostrarDetalhes && (
          <div className="mt-3 space-y-3">
            {diagnostico.sintomas && (
              <div>
                <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                  Sintomas Relacionados
                </h4>
                <div className="flex flex-wrap gap-1">
                  {diagnostico.sintomas.map((sintoma, idx) => (
                    <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                      {sintoma}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {diagnostico.tratamento && (
              <div>
                <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                  Tratamento Sugerido
                </h4>
                <p className="text-sm text-gray-700">
                  {diagnostico.tratamento}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Botões de ação */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => onAceitar(diagnostico)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Aceitar
          </button>
          
          <button
            onClick={() => onGerarMedicamentos(diagnostico)}
            className="bg-blue-100 hover:bg-blue-200 text-blue-800 text-sm font-medium py-2 px-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-1 border border-blue-200"
            title="Gerar medicamentos"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </button>
          
          <button
            onClick={() => onRejeitar(diagnostico)}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium py-2 px-3 rounded-lg transition-colors duration-200 flex items-center justify-center"
            title="Rejeitar"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

const SugestoesDiagnostico = ({ texto, onAceitarDiagnostico, onGerarMedicamentos }) => {
  const [diagnosticos, setDiagnosticos] = useState([]);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (!texto || texto.trim().length < 10) {
      setDiagnosticos([]);
      return;
    }

    setCarregando(true);
    
    // Usar GPT-4o para análise real
    analisarSintomasComGPT(texto)
      .then(sugestoes => {
        setDiagnosticos(sugestoes);
        setCarregando(false);
      })
      .catch(error => {
        console.error('Erro ao analisar sintomas:', error);
        setDiagnosticos([]);
        setCarregando(false);
      });
  }, [texto]);

  const handleAceitar = (diagnostico) => {
    onAceitarDiagnostico(diagnostico);
    // Remove o diagnóstico aceito da lista
    setDiagnosticos(prev => prev.filter(d => d.nome !== diagnostico.nome));
  };

  const handleRejeitar = (diagnostico) => {
    setDiagnosticos(prev => prev.filter(d => d.nome !== diagnostico.nome));
  };

  const handleGerarMedicamentos = async (diagnostico) => {
    try {
      const medicamentos = await sugerirMedicamentosComGPT(diagnostico.nome, diagnostico.descricao);
      onGerarMedicamentos(diagnostico, medicamentos);
    } catch (error) {
      console.error('Erro ao gerar medicamentos:', error);
    }
  };

  if (carregando) {
    return (
      <div className="mt-4 bg-white border border-blue-200 rounded-xl shadow-lg p-4">
        <div className="flex items-center gap-3 text-blue-700">
          <svg className="animate-spin h-5 w-5 text-blue-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
          </svg>
          <span className="text-sm font-medium">IA analisando sintomas...</span>
        </div>
      </div>
    );
  }

  if (diagnosticos.length === 0) {
    return null;
  }

  return (
    <div className="mt-4">
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
        <h3 className="text-lg font-semibold text-blue-800">
          Sugestões de Diagnóstico por IA
        </h3>
      </div>
      
      <div className="flex gap-4 overflow-x-auto pb-2 pr-1">
        {diagnosticos.map((diagnostico, index) => (
          <DiagnosticoCard
            key={`${diagnostico.nome}-${index}`}
            diagnostico={diagnostico}
            onAceitar={handleAceitar}
            onRejeitar={handleRejeitar}
            onGerarMedicamentos={handleGerarMedicamentos}
          />
        ))}
      </div>
    </div>
  );
};

export default SugestoesDiagnostico;
