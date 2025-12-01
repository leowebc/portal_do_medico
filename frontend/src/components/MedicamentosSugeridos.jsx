import React, { useState, useEffect } from 'react';
import { sugerirMedicamentosComGPT } from '../utils/openai';

const MedicamentoCard = ({ medicamento, onAceitar, onRejeitar }) => {
  const [expandido, setExpandido] = useState(false);

  return (
    <div className="min-w-[260px] max-w-[280px] bg-white border border-blue-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
      {/* Header do medicamento */}
      <div className="p-3 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h3 className="text-base font-bold text-blue-800 mb-1">
              {medicamento.nome}
            </h3>
            {medicamento.dosagem && (
              <div className="text-sm text-blue-700 font-medium">
                {medicamento.dosagem}
              </div>
            )}
            
            {/* Mostrar diagnóstico relacionado */}
            {medicamento.diagnosticoRelacionado && (
              <div className="mt-1 inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full border border-blue-200 bg-blue-50 text-blue-700">
                <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
                </svg>
                {medicamento.diagnosticoRelacionado}
              </div>
            )}
          </div>
          <button
            onClick={() => setExpandido(!expandido)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className={`w-4 h-4 transform transition-transform ${expandido ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Conteúdo do medicamento */}
      <div className="p-3">
        <div className="space-y-2">
          {medicamento.frequencia && (
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-gray-700">{medicamento.frequencia}</span>
            </div>
          )}

          {/* Detalhes expandidos */}
          {expandido && (
            <div className="mt-3 space-y-2">
              {medicamento.observacoes && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
                    Observações
                  </h4>
                  <p className="text-sm text-gray-700">
                    {medicamento.observacoes}
                  </p>
                </div>
              )}

              {medicamento.contraindicacoes && (
                <div>
                  <h4 className="text-xs font-semibold text-red-600 uppercase tracking-wide mb-1">
                    Contraindicações
                  </h4>
                  <p className="text-sm text-red-700">
                    {medicamento.contraindicacoes}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Botões de ação */}
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => onAceitar(medicamento)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-3 rounded-lg transition-colors duration-200 flex items-center justify-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Adicionar
          </button>
          
          <button
            onClick={() => onRejeitar(medicamento)}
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

// Componente principal de medicamentos
const MedicamentosSugeridos = ({ 
  diagnosticos, 
  sintomas, 
  onAdicionarMedicamento,
  pacienteAtual,
  dataSelecionadaISO,
  setPacientes 
}) => {
  const [medicamentos, setMedicamentos] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [medicamentosCarregados, setMedicamentosCarregados] = useState(false);

  useEffect(() => {
    console.log('MedicamentosSugeridos - useEffect:', {
      diagnosticos: diagnosticos.length,
      medicamentosCarregados,
      diagnosticosLista: diagnosticos
    });
    
    // Só carrega medicamentos se houver diagnósticos e ainda não carregou
    if (diagnosticos.length > 0 && !medicamentosCarregados) {
      console.log('Iniciando carregamento de medicamentos...');
      carregarMedicamentos();
    }
  }, [diagnosticos]);

  const carregarMedicamentos = async () => {
    if (medicamentosCarregados) {
      console.log('Medicamentos já carregados, pulando...');
      return;
    }
    
    console.log('Iniciando carregamento de medicamentos...');
    setCarregando(true);
    setMedicamentosCarregados(true);

    try {
      // Gerar medicamentos baseados em TODOS os diagnósticos, não apenas o primeiro
      const todosMedicamentos = [];
      
      console.log('Processando', diagnosticos.length, 'diagnósticos...');
      
      for (const diagnostico of diagnosticos) {
        console.log(`Gerando medicamentos para: ${diagnostico.nome}`);
        
        const medicamentosDiagnostico = await sugerirMedicamentosComGPT(
          diagnostico.nome, 
          sintomas
        );
        
        console.log(`Medicamentos recebidos para ${diagnostico.nome}:`, medicamentosDiagnostico);
        
        // Adicionar informações do diagnóstico aos medicamentos
        const medicamentosComDiagnostico = medicamentosDiagnostico.map(med => ({
          ...med,
          diagnosticoRelacionado: diagnostico.nome,
          probabilidadeDiagnostico: diagnostico.probabilidade
        }));
        
        todosMedicamentos.push(...medicamentosComDiagnostico);
      }
      
      console.log('Total de medicamentos coletados:', todosMedicamentos.length);
      
      // Remover medicamentos duplicados (mesmo nome)
      const medicamentosUnicos = todosMedicamentos.reduce((acc, med) => {
        const existe = acc.find(m => m.nome === med.nome);
        if (!existe) {
          acc.push(med);
        } else {
          // Se já existe, manter o que tem maior probabilidade
          if (med.probabilidadeDiagnostico > existe.probabilidadeDiagnostico) {
            const index = acc.findIndex(m => m.nome === med.nome);
            acc[index] = med;
          }
        }
        return acc;
      }, []);
      
      // Ordenar por probabilidade do diagnóstico
      medicamentosUnicos.sort((a, b) => b.probabilidadeDiagnostico - a.probabilidadeDiagnostico);
      
      console.log('Medicamentos finais únicos:', medicamentosUnicos);
      setMedicamentos(medicamentosUnicos);
    } catch (error) {
      console.error('Erro ao carregar medicamentos:', error);
      setMedicamentos([]);
    } finally {
      setCarregando(false);
    }
  };

  const handleAceitarMedicamento = (medicamento) => {
    if (!pacienteAtual || !dataSelecionadaISO) return;
    
    // Adicionar medicamento ao prontuário
    const medicamentoTexto = `${medicamento.nome} ${medicamento.dosagem || ''} - ${medicamento.frequencia || ''}`;
    
    setPacientes(prev => prev.map(p => p.id === pacienteAtual.id ? {
      ...p,
      consultas: (p.consultas || []).map(c => c.dataISO === dataSelecionadaISO ? {
        ...c,
        prontuario: {
          ...c.prontuario,
          medicamentos: [
            ...(c.prontuario?.medicamentos || []),
            medicamentoTexto
          ]
        }
      } : c)
    } : p));
    
    onAdicionarMedicamento(medicamento);
    // Remove o medicamento da lista
    setMedicamentos(prev => prev.filter(m => m.nome !== medicamento.nome));
  };

  const handleRejeitarMedicamento = (medicamento) => {
    setMedicamentos(prev => prev.filter(m => m.nome !== medicamento.nome));
  };

  if (carregando) {
    console.log('Renderizando loading...');
    return (
      <div className="mt-4 bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-300 rounded-xl shadow-lg p-4" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="flex items-center gap-3 text-blue-700">
          <div className="relative">
            <div className="w-5 h-5 border-2 border-blue-200 rounded-full"></div>
            <div className="absolute top-0 left-0 w-5 h-5 border-2 border-transparent border-t-blue-600 rounded-full animate-spin"></div>
          </div>
          <span className="text-sm font-medium">Gerando sugestões de medicamentos...</span>
        </div>
      </div>
    );
  }

  console.log('Renderizando medicamentos:', {
    medicamentos: medicamentos.length,
    carregando,
    medicamentosCarregados,
    medicamentosLista: medicamentos
  });

  if (medicamentos.length === 0) {
    console.log('Nenhum medicamento para renderizar');
    return null;
  }

  return (
    <div className="mt-4">
      <div className="bg-white border border-blue-200 rounded-xl shadow-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
          <h3 className="text-lg font-semibold text-blue-800">
            Medicamentos Sugeridos <span className="text-sm text-blue-600">({medicamentos.length})</span>
          </h3>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 pr-1 max-h-80">
          {medicamentos.map((medicamento, index) => (
            <MedicamentoCard
              key={`${medicamento.nome}-${index}`}
              medicamento={medicamento}
              onAceitar={handleAceitarMedicamento}
              onRejeitar={handleRejeitarMedicamento}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default MedicamentosSugeridos;
