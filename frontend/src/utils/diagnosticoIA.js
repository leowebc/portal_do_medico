// Sistema de diagnóstico inteligente baseado em sintomas
export const DIAGNOSTIC_DATABASE = {
  // Sintomas comuns e seus diagnósticos possíveis
  sintomas: {
    'dor de cabeça': {
      diagnosticos: [
        {
          nome: 'Cefaleia Tensional',
          probabilidade: 85,
          descricao: 'Dor de cabeça causada por tensão muscular, estresse ou ansiedade',
          sintomas: ['dor bilateral', 'pressão', 'tensão'],
          tratamento: 'Analgésicos comuns, relaxamento, massagem'
        },
        {
          nome: 'Enxaqueca',
          probabilidade: 70,
          descricao: 'Dor de cabeça pulsátil, geralmente unilateral',
          sintomas: ['dor pulsátil', 'náusea', 'fotofobia'],
          tratamento: 'Triptanos, anti-inflamatórios, repouso'
        },
        {
          nome: 'Hipertensão Arterial',
          probabilidade: 60,
          descricao: 'Dor de cabeça associada à pressão arterial elevada',
          sintomas: ['dor occipital', 'tontura', 'pressão alta'],
          tratamento: 'Anti-hipertensivos, controle da PA'
        }
      ]
    },
    'febre': {
      diagnosticos: [
        {
          nome: 'Infecção Viral',
          probabilidade: 80,
          descricao: 'Febre causada por infecção viral comum',
          sintomas: ['febre', 'mal-estar', 'coriza'],
          tratamento: 'Sintomáticos, hidratação, repouso'
        },
        {
          nome: 'Infecção Bacteriana',
          probabilidade: 65,
          descricao: 'Febre causada por infecção bacteriana',
          sintomas: ['febre alta', 'calafrios', 'mal-estar'],
          tratamento: 'Antibióticos, sintomáticos'
        },
        {
          nome: 'Gripe',
          probabilidade: 75,
          descricao: 'Infecção viral sazonal',
          sintomas: ['febre', 'dor no corpo', 'tosse'],
          tratamento: 'Sintomáticos, hidratação'
        }
      ]
    },
    'dor abdominal': {
      diagnosticos: [
        {
          nome: 'Gastrite',
          probabilidade: 70,
          descricao: 'Inflamação da mucosa gástrica',
          sintomas: ['dor epigástrica', 'azia', 'náusea'],
          tratamento: 'Inibidores de bomba de prótons, dieta'
        },
        {
          nome: 'Síndrome do Intestino Irritável',
          probabilidade: 60,
          descricao: 'Distúrbio funcional do intestino',
          sintomas: ['dor abdominal', 'alteração do hábito intestinal'],
          tratamento: 'Dieta, probióticos, antiespasmódicos'
        },
        {
          nome: 'Apendicite',
          probabilidade: 40,
          descricao: 'Inflamação do apêndice',
          sintomas: ['dor em fossa ilíaca direita', 'febre', 'náusea'],
          tratamento: 'Cirurgia de emergência'
        }
      ]
    },
    'tosse': {
      diagnosticos: [
        {
          nome: 'Resfriado Comum',
          probabilidade: 80,
          descricao: 'Infecção viral das vias aéreas superiores',
          sintomas: ['tosse', 'coriza', 'espirros'],
          tratamento: 'Sintomáticos, hidratação'
        },
        {
          nome: 'Bronquite',
          probabilidade: 65,
          descricao: 'Inflamação dos brônquios',
          sintomas: ['tosse produtiva', 'chiado', 'falta de ar'],
          tratamento: 'Broncodilatadores, expectorantes'
        },
        {
          nome: 'Asma',
          probabilidade: 50,
          descricao: 'Doença inflamatória crônica das vias aéreas',
          sintomas: ['tosse', 'chiado', 'falta de ar'],
          tratamento: 'Broncodilatadores, corticoides'
        }
      ]
    },
    'dor no peito': {
      diagnosticos: [
        {
          nome: 'Ansiedade',
          probabilidade: 70,
          descricao: 'Dor no peito causada por ansiedade',
          sintomas: ['dor no peito', 'ansiedade', 'palpitações'],
          tratamento: 'Ansiolíticos, técnicas de relaxamento'
        },
        {
          nome: 'Gastrite',
          probabilidade: 60,
          descricao: 'Dor no peito causada por refluxo gastroesofágico',
          sintomas: ['dor retroesternal', 'azia', 'regurgitação'],
          tratamento: 'Inibidores de bomba de prótons'
        },
        {
          nome: 'Angina',
          probabilidade: 40,
          descricao: 'Dor no peito por isquemia cardíaca',
          sintomas: ['dor precordial', 'falta de ar', 'sudorese'],
          tratamento: 'Nitratos, antiagregantes, investigação cardiológica'
        }
      ]
    }
  }
};

// Função para analisar texto e sugerir diagnósticos
export function analisarSintomas(texto) {
  if (!texto || texto.length < 10) return [];
  
  const textoLower = texto.toLowerCase();
  const diagnosticosEncontrados = [];
  
  // Buscar por sintomas conhecidos
  Object.entries(DIAGNOSTIC_DATABASE.sintomas).forEach(([sintoma, dados]) => {
    if (textoLower.includes(sintoma)) {
      dados.diagnosticos.forEach(diagnostico => {
        diagnosticosEncontrados.push({
          ...diagnostico,
          sintomaRelacionado: sintoma,
          confianca: diagnostico.probabilidade
        });
      });
    }
  });
  
  // Buscar por palavras-chave específicas
  const palavrasChave = {
    'cefaleia': 'dor de cabeça',
    'dor de cabeça': 'dor de cabeça',
    'enxaqueca': 'dor de cabeça',
    'febre': 'febre',
    'temperatura': 'febre',
    'calafrios': 'febre',
    'dor abdominal': 'dor abdominal',
    'dor no estômago': 'dor abdominal',
    'gastrite': 'dor abdominal',
    'tosse': 'tosse',
    'tossindo': 'tosse',
    'chiado': 'tosse',
    'dor no peito': 'dor no peito',
    'dor precordial': 'dor no peito',
    'angina': 'dor no peito'
  };
  
  Object.entries(palavrasChave).forEach(([palavra, sintoma]) => {
    if (textoLower.includes(palavra) && DIAGNOSTIC_DATABASE.sintomas[sintoma]) {
      DIAGNOSTIC_DATABASE.sintomas[sintoma].diagnosticos.forEach(diagnostico => {
        diagnosticosEncontrados.push({
          ...diagnostico,
          sintomaRelacionado: sintoma,
          confianca: diagnostico.probabilidade
        });
      });
    }
  });
  
  // Remover duplicatas e ordenar por confiança
  const diagnosticosUnicos = diagnosticosEncontrados.reduce((acc, diagnostico) => {
    const existe = acc.find(d => d.nome === diagnostico.nome);
    if (!existe) {
      acc.push(diagnostico);
    }
    return acc;
  }, []);
  
  return diagnosticosUnicos
    .sort((a, b) => b.confianca - a.confianca)
    .slice(0, 5); // Retorna os 5 mais prováveis
}

// Função para gerar sugestões de medicamentos baseadas no diagnóstico
export function sugerirMedicamentos(diagnostico) {
  const medicamentosPorDiagnostico = {
    'Cefaleia Tensional': [
      { nome: 'Paracetamol', dosagem: '500mg', frequencia: 'a cada 6h se dor' },
      { nome: 'Dipirona', dosagem: '500mg', frequencia: 'a cada 6h se dor' }
    ],
    'Enxaqueca': [
      { nome: 'Sumatriptano', dosagem: '50mg', frequencia: '1 comp ao início da crise' },
      { nome: 'Paracetamol', dosagem: '750mg', frequencia: 'a cada 8h se dor' }
    ],
    'Hipertensão Arterial': [
      { nome: 'Losartana', dosagem: '50mg', frequencia: '1 comp ao dia' },
      { nome: 'Enalapril', dosagem: '10mg', frequencia: '1 comp ao dia' }
    ],
    'Infecção Viral': [
      { nome: 'Paracetamol', dosagem: '750mg', frequencia: 'a cada 8h se febre' },
      { nome: 'Ibuprofeno', dosagem: '400mg', frequencia: 'a cada 8h se dor' }
    ],
    'Gastrite': [
      { nome: 'Omeprazol', dosagem: '20mg', frequencia: '1 cápsula em jejum' },
      { nome: 'Ranitidina', dosagem: '150mg', frequencia: '2x ao dia' }
    ],
    'Resfriado Comum': [
      { nome: 'Paracetamol', dosagem: '750mg', frequencia: 'a cada 8h se febre' },
      { nome: 'Vitamina C', dosagem: '1g', frequencia: '1 comp ao dia' }
    ]
  };
  
  return medicamentosPorDiagnostico[diagnostico] || [];
}
