import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ProntuarioTabs from "./ProntuarioTabs";
import SugestoesDiagnosticoInline from "./SugestoesDiagnosticoInline";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { API_URLS, authenticatedFetch } from '../config/api';
import { useAuth } from "../contexts/AuthContext";
import { criarConsultaMedica } from "../services/consultas";


// Tela de Prontuário com IA: usa serviço FastAPI em ia/app.py (porta 3010)

function getTodayISO() {
  try {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 10);
  } catch {
    return "1970-01-01";
  }
}

function createConsultaVazia(dateISO = getTodayISO()) {
  return {
    dataISO: dateISO,
    prontuario: {
      queixa: "",
      historico: "",
      exame: "",
      conduta: "",
      diagnostico: "",
      diagnosticoDescricao: "",
      diagnosticoConfianca: null,
      medicamentos: [],
      exames: [],
    },
  };
}

function getIdAsString(value) {
  if (value === null || value === undefined) return "";
  return String(value);
}

function idsAreEqual(a, b) {
  return getIdAsString(a) === getIdAsString(b);
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString();
  } catch {
    return iso;
  }
}

function formatDateTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('pt-BR');
  } catch {
    return iso;
  }
}

function formatMonthYear(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  } catch {
    return iso;
  }
}

function getMonthKey(iso) {
  try {
    const d = new Date(iso);
    const year = d.getFullYear();
    const month = d.getMonth() + 1; // getMonth() retorna 0-11, então +1 para 1-12
    return `${year}-${month.toString().padStart(2, '0')}`;
  } catch (error) {
    console.error('Erro ao processar data:', iso, error);
    return iso;
  }
}

function formatShortDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  } catch {
    return iso;
  }
}

function groupConsultasByMonth(consultas) {
  const grouped = {};
  
  // Processar cada consulta
  consultas.forEach(consulta => {
    try {
      const date = new Date(consulta.dataISO);
      const year = date.getFullYear();
      const month = date.getMonth() + 1; // 0-11 -> 1-12
      const monthKey = `${year}-${month.toString().padStart(2, '0')}`;
      const monthLabel = date.toLocaleDateString('pt-BR', { 
        month: 'long', 
        year: 'numeric' 
      });
      
      if (!grouped[monthKey]) {
        grouped[monthKey] = {
          label: monthLabel,
          consultas: []
        };
      }
      grouped[monthKey].consultas.push(consulta);
    } catch (error) {
      console.error('Erro ao processar consulta:', consulta.dataISO, error);
    }
  });
  
  // Ordenar as consultas dentro de cada grupo por data (mais recente primeiro)
  Object.keys(grouped).forEach(key => {
    grouped[key].consultas.sort((a, b) => new Date(b.dataISO) - new Date(a.dataISO));
  });
  
  // Converter para array e ordenar por chave (mais recente primeiro)
  return Object.entries(grouped)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([key, value]) => ({ 
      key, 
      label: value.label, 
      consultas: value.consultas 
    }));
}

function normalizePacienteFromApi(item = {}) {
  return {
    id: item.id,
    pessoaId: item.pessoa_id,
    nome: item.nome || '',
    cpf: item.cpf || null,
    dataNascimento: item.data_nascimento || null,
    sexo: item.sexo || null,
    telefone: item.telefone || null,
    email: item.email || null,
    endereco: item.endereco || null,
  };
}

function isPlaceholderTip(tip) {
  try {
    const s = `${tip?.title || ''} ${tip?.match || ''}`.toLowerCase();
    return s.includes('aguardando');
  } catch {
    return false;
  }
}

export default function Prontuario() {
  const MySwal = useMemo(() => withReactContent(Swal), []);
  const { isMedico } = useAuth();
  const [pacientes, setPacientes] = useState([]);
  const [filtroNome, setFiltroNome] = useState("");
  const [pacienteId, setPacienteId] = useState(null);
  const [iaLiberada, setIaLiberada] = useState(false);
  const [dataSelecionadaISO, setDataSelecionadaISO] = useState(null);
  const [mostrarAutocomplete, setMostrarAutocomplete] = useState(false);
  const [autocompleteRemotos, setAutocompleteRemotos] = useState([]);
  const autocompleteTimerRef = useRef(null);
  const consultaCacheRef = useRef(new Map());
  const [consultaBackend, setConsultaBackend] = useState(null);
  const [consultaBackendLoading, setConsultaBackendLoading] = useState(false);
  const [consultaBackendError, setConsultaBackendError] = useState(null);

  // Filtrar pacientes pelo nome
  const pacientesFiltrados = useMemo(() => {
    const term = filtroNome.trim().toLowerCase();
    if (!term) return pacientes;
    return pacientes.filter((p) => p.nome.toLowerCase().includes(term));
  }, [filtroNome, pacientes]);

  const sugestoesAutocomplete = useMemo(() => {
    // Exclusivamente resultados remotos da tabela pacientes
    return autocompleteRemotos || [];
  }, [autocompleteRemotos]);

  const vincularConsultaAutomatica = useCallback(async (pacienteIdDestino) => {
    console.log('vincularConsultaAutomatica chamado', { isMedico, pacienteIdDestino });
    if (!isMedico || !pacienteIdDestino) {
      console.warn('Condições não atendidas para criar consulta', { isMedico, pacienteIdDestino });
      setConsultaBackend(null);
      return;
    }
    
    // Limpar cache para forçar criação de nova consulta
    const cacheKey = getIdAsString(pacienteIdDestino);
    consultaCacheRef.current.delete(cacheKey);

    const numericId = Number(pacienteIdDestino);
    if (!Number.isFinite(numericId) || numericId <= 0) {
      const errorMsg = "Identificador de paciente inválido";
      console.error(errorMsg, { numericId, pacienteIdDestino });
      setConsultaBackendError(errorMsg);
      setConsultaBackend(null);
      setConsultaBackendLoading(false);
      return;
    }

    setConsultaBackendLoading(true);
    setConsultaBackendError(null);
    setConsultaBackend(null);
    
    try {
      console.log('Chamando criarConsultaMedica com paciente_id:', numericId);
      const response = await criarConsultaMedica(numericId);
      console.log('Consulta criada com sucesso:', response);
      consultaCacheRef.current.set(cacheKey, response);
      setConsultaBackend(response);
      MySwal.fire({
        icon: 'success',
        title: 'Consulta iniciada',
        text: `Consulta #${response.cod} registrada com sucesso`,
        timer: 2000,
        showConfirmButton: false
      }).catch(() => {});
    } catch (error) {
      console.error("Erro ao criar consulta médica:", error);
      const errorMsg = error.message || "Falha ao registrar consulta";
      setConsultaBackendError(errorMsg);
      setConsultaBackend(null);
      MySwal.fire({
        icon: 'error',
        title: 'Erro ao criar consulta',
        text: errorMsg,
        timer: 3000,
        showConfirmButton: false
      }).catch(() => {});
    } finally {
      setConsultaBackendLoading(false);
    }
  }, [isMedico]);

  const handleSelecionarPaciente = useCallback(async (paciente) => {
    if (!paciente?.id) return;
    let nextDateISO = null;
    setPacientes(prev => {
      const base = {
        id: paciente.id,
        pessoaId: paciente.pessoaId,
        nome: paciente.nome,
        cpf: paciente.cpf,
        dataNascimento: paciente.dataNascimento,
        sexo: paciente.sexo,
        telefone: paciente.telefone,
        email: paciente.email,
        endereco: paciente.endereco,
      };
      const existingIndex = prev.findIndex(p => idsAreEqual(p.id, paciente.id));
      if (existingIndex >= 0) {
        const clone = [...prev];
        const current = clone[existingIndex];
        const consultasAtuais = Array.isArray(current.consultas)
          ? [...current.consultas]
          : [];
        if (!consultasAtuais.length) {
          const nova = createConsultaVazia();
          consultasAtuais.push(nova);
          nextDateISO = nova.dataISO;
        } else {
          nextDateISO = consultasAtuais[0]?.dataISO || nextDateISO;
        }
        clone[existingIndex] = {
          ...current,
          ...base,
          consultas: consultasAtuais,
        };
        return clone;
      }
      const novaConsulta = createConsultaVazia();
      nextDateISO = novaConsulta.dataISO;
      return [
        ...prev,
        { ...base, consultas: [novaConsulta] }
      ];
    });
    if (nextDateISO) {
      setDataSelecionadaISO(nextDateISO);
    }
    const pacienteIdStr = getIdAsString(paciente.id);
    setPacienteId(pacienteIdStr);
    setFiltroNome(paciente.nome || "");
    setMostrarAutocomplete(false);
    
    // Mostrar alerta informando que a consulta foi iniciada
    MySwal.fire({
      icon: 'success',
      title: 'Consulta iniciada',
      text: `Paciente ${paciente.nome || ''} selecionado com sucesso`,
      showConfirmButton: true,
      confirmButtonText: 'OK'
    }).catch(() => {});
    
    // Se for médico, também criar consulta no backend
    if (isMedico) {
      try {
        await vincularConsultaAutomatica(paciente.id);
      } catch (error) {
        console.error('Erro ao iniciar consulta:', error);
      }
    }
  }, [isMedico, MySwal, vincularConsultaAutomatica]);

  useEffect(() => {
    const term = (filtroNome || '').trim();
    if (autocompleteTimerRef.current) {
      clearTimeout(autocompleteTimerRef.current);
    }
    if (term.length < 2) {
      setAutocompleteRemotos([]);
      return;
    }
    autocompleteTimerRef.current = setTimeout(async () => {
      try {
        const termLower = term.toLowerCase();
        const termDigits = term.replace(/\D/g, '');
        const limit = 10;
        const filterList = (items) => {
          const mapped = items
            .map(normalizePacienteFromApi)
            .filter((it) => it.id && it.nome);
          if (!termLower) {
            return mapped.slice(0, limit);
          }
          const filtered = mapped.filter((it) => {
            const nomeMatch = (it.nome || '').toLowerCase().includes(termLower);
            const emailMatch = (it.email || '').toLowerCase().includes(termLower);
            const enderecoMatch = (it.endereco || '').toLowerCase().includes(termLower);
            const cpfDigits = (it.cpf || '').replace(/\D/g, '');
            const telDigits = (it.telefone || '').replace(/\D/g, '');
            const cpfMatch = termDigits ? cpfDigits.includes(termDigits) : false;
            const telMatch = termDigits ? telDigits.includes(termDigits) : false;
            return nomeMatch || emailMatch || enderecoMatch || cpfMatch || telMatch;
          });
          return filtered.slice(0, limit);
        };
        // Tenta buscar em pacientes com query ?q
        const urlPac = `${API_URLS.PACIENTES}?q=${encodeURIComponent(term)}&limit=${limit}&t=${Date.now()}`; // evita cache
        const respPac = await authenticatedFetch(urlPac);
        if (respPac.ok) {
          const data = await respPac.json();
          const items = Array.isArray(data) ? data : (data.pacientes || data.rows || []);
          if (Array.isArray(items) && items.length) {
            const filtered = filterList(items);
            setAutocompleteRemotos(filtered);
            return;
          }
        }
        // Fallback: buscar todos pacientes e filtrar no client
        const respPacAll = await authenticatedFetch(API_URLS.PACIENTES);
        if (respPacAll.ok) {
          const dataAll = await respPacAll.json();
          const itemsAll = Array.isArray(dataAll) ? dataAll : (dataAll.pacientes || dataAll.rows || []);
          if (Array.isArray(itemsAll) && itemsAll.length) {
            const filteredAll = filterList(itemsAll);
            if (filteredAll.length) {
              setAutocompleteRemotos(filteredAll);
              return;
            }
          }
        }
        // NÃO usar fallback de usuários: restringe a pacientes
        setAutocompleteRemotos([]);
      } catch (e) {
        console.warn('Autocomplete remoto falhou, usando local:', e);
        setAutocompleteRemotos([]);
      }
    }, 300);
    return () => {
      if (autocompleteTimerRef.current) clearTimeout(autocompleteTimerRef.current);
    };
  }, [filtroNome]);

  const pacienteAtual = useMemo(
    () => pacientes.find((p) => idsAreEqual(p.id, pacienteId)) || null,
    [pacientes, pacienteId]
  );

  const consultasOrdenadas = useMemo(() => {
    if (!pacienteAtual) return [];
    return [...(pacienteAtual.consultas || [])].sort(
      (a, b) => new Date(b.dataISO) - new Date(a.dataISO)
    );
  }, [pacienteAtual]);

  const consultasAgrupadas = useMemo(() => {
    if (!pacienteAtual?.consultas?.length) return [];
    return groupConsultasByMonth(consultasOrdenadas);
  }, [consultasOrdenadas]);

  useEffect(() => {
    if (!isMedico) {
      consultaCacheRef.current.clear();
      setConsultaBackend(null);
      setConsultaBackendError(null);
    }
  }, [isMedico]);

  // Debug: monitorar estado da consulta
  useEffect(() => {
    console.log('Estado da consulta atualizado:', {
      consultaBackend,
      consultaBackendLoading,
      consultaBackendError,
      pacienteId,
      isMedico
    });
  }, [consultaBackend, consultaBackendLoading, consultaBackendError, pacienteId, isMedico]);

  useEffect(() => {
    if (!isMedico || !pacienteId) {
      setConsultaBackend(null);
      return;
    }
    const cached = consultaCacheRef.current.get(getIdAsString(pacienteId));
    setConsultaBackend(cached || null);
  }, [isMedico, pacienteId]);

  useEffect(() => {
    setIaLiberada(false);
  }, [pacienteAtual?.id, dataSelecionadaISO]);

  useEffect(() => {
    if (!pacienteAtual) {
      setDataSelecionadaISO(null);
      return;
    }

    const temConsultas = Array.isArray(pacienteAtual.consultas) && pacienteAtual.consultas.length > 0;

    if (!temConsultas) {
      const novaConsulta = createConsultaVazia();
      setPacientes(prev =>
        prev.map((p) =>
          idsAreEqual(p.id, pacienteAtual.id)
            ? { ...p, consultas: [novaConsulta] }
            : p
        )
      );
      setDataSelecionadaISO(novaConsulta.dataISO);
      return;
    }

    setDataSelecionadaISO((prev) => {
      if (prev && pacienteAtual.consultas.some((c) => c.dataISO === prev)) {
        return prev;
      }
      return consultasOrdenadas[0]?.dataISO || pacienteAtual.consultas[0].dataISO;
    });
  }, [pacienteAtual?.id, pacienteAtual?.consultas?.length, consultasOrdenadas]);

  const consultaAtual = useMemo(() => {
    if (!pacienteAtual || !dataSelecionadaISO) return null;
    return (pacienteAtual.consultas || []).find(
      (c) => c.dataISO === dataSelecionadaISO
    );
  }, [pacienteAtual, dataSelecionadaISO]);

  // Persistência de snapshot para o Receituário (localStorage)
  useEffect(() => {
    try {
      if (!pacienteAtual || !consultaAtual) return;
      const pr = consultaAtual.prontuario || {};
      const normalizeExames = (arr) => {
        if (!Array.isArray(arr)) return [];
        return arr.map((e) => typeof e === 'string' ? e : (e?.nome || '')).filter(Boolean);
      };
      const snapshot = {
        pacienteId: pacienteAtual.id,
        pacienteNome: pacienteAtual.nome,
        dataISO: consultaAtual.dataISO,
        queixa: pr.queixa || '',
        diagnostico: pr.diagnostico || '',
        diagnosticoConfianca: pr.diagnosticoConfianca ?? null,
        medicamentos: Array.isArray(pr.medicamentos) ? pr.medicamentos : [],
        exames: normalizeExames(pr.exames)
      };
      localStorage.setItem(`rx_snapshot_patient_${pacienteAtual.id}`, JSON.stringify(snapshot));
      localStorage.setItem('rx_last_snapshot', JSON.stringify(snapshot));
    } catch (_) { /* noop */ }
  }, [pacienteAtual, consultaAtual]);

  function handleNovoProntuario() {
    if (!pacienteAtual) return;
    const ult = consultasOrdenadas[0];
    const novo = {
      dataISO: new Date().toISOString().slice(0, 10),
      prontuario: ult?.prontuario
        ? { ...ult.prontuario }
        : { queixa: "", historico: "", exame: "", conduta: "" },
    };
    setPacientes((prev) =>
      prev.map((p) =>
        idsAreEqual(p.id, pacienteAtual.id)
          ? { ...p, consultas: [novo, ...(p.consultas || [])] }
          : p
      )
    );
    setDataSelecionadaISO(novo.dataISO);
  }

  function handleExcluirConsulta(dateISO) {
    if (!pacienteAtual) return;
    setPacientes(prev => prev.map(p => idsAreEqual(p.id, pacienteAtual.id) ? {
      ...p,
      consultas: (p.consultas || []).filter(c => c.dataISO !== dateISO)
    } : p));
    if (dataSelecionadaISO === dateISO) {
      const restantes = consultasOrdenadas.filter(c => c.dataISO !== dateISO);
      setDataSelecionadaISO(restantes[0]?.dataISO || null);
    }
  }

  // Estado e handlers de IA
  const [iaTip, setIaTip] = useState(null);
  const [iaList, setIaList] = useState([]);
  const [medsTip, setMedsTip] = useState(null);
  const [iaLoading, setIaLoading] = useState(false);
  const [medsLoading, setMedsLoading] = useState(false);
  const [pendingMeds, setPendingMeds] = useState(null); // meds vindos junto da sugestão
  const debounceRef = useRef(null);
  const lastIaTriggerAtRef = useRef(0);
  const lastWordCountRef = useRef(0);
  const lastTriggeredTextRef = useRef("");

  // (Cliente sem heurísticas: usamos apenas a IA do servidor)

  function resetIaState() {
    try { if (debounceRef.current) { clearTimeout(debounceRef.current); } } catch (_) {}
    setIaTip(null);
    setMedsTip(null);
    setIaLoading(false);
  }

  async function fetchIaSuggestion(payloadText) {
    const endpoints = [
      'http://127.0.0.1:3010/ai/suggest',
      'http://localhost:3010/ai/suggest',
    ];
    for (const url of endpoints) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2500);
      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: payloadText }),
          signal: controller.signal,
        });
        if (r.ok) {
          const data = await r.json();
          return data; // { title, text, match, confidence }
        }
      } catch (_) { /* tenta próximo */ }
      finally { clearTimeout(timeoutId); }
    }
    return null;
  }

  async function fetchIaSuggestionMeds(payloadText) {
    const endpoints = [
      'http://127.0.0.1:3010/ai/meds',
      'http://localhost:3010/ai/meds',
    ];
    for (const url of endpoints) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      try {
        const r = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: payloadText }),
          signal: controller.signal,
        });
        if (r.ok) {
          const data = await r.json();
          return data; // { items: [...] }
        }
      } catch (_) { /* tenta próximo */ }
      finally { clearTimeout(timeoutId); }
    }
    return null;
  }

  function triggerIaNow(text) {
    const value = String(text || "").trim();
    if (!value) return;
    setIaLoading(true);
    fetchIaSuggestion(value.slice(-1200))
      .then((data) => {
        if (data) {
          setIaTip(data);
          // Preencher iaList com múltiplos diagnósticos, se vier
          try {
            if (Array.isArray(data.items) && data.items.length) {
              setIaList(data.items);
            } else if (Array.isArray(data.diagnosticos) && data.diagnosticos.length) {
              const mapped = data.diagnosticos.map((d) => ({
                title: d?.titulo || d?.match || 'Diagnóstico',
                text: d?.descricao || d?.text || '',
                match: d?.titulo || d?.match || 'Diagnóstico',
                confidence: typeof d?.confianca === 'number' ? d.confianca : undefined,
              }));
              setIaList(mapped);
            } else {
              setIaList([]);
            }
          } catch { setIaList([]); }
          // armazenar medicamentos vindos juntos (somente para usar após Aceitar)
          try {
            if (Array.isArray(data.medicamentos) && data.medicamentos.length) {
              const mappedMeds = data.medicamentos.map((m) => ({
                name: String(m?.nome || m?.name || '').trim(),
                dosageMg: 0,
                schedule: String(m?.dose || m?.schedule || '').trim(),
                notes: m?.observacao ? String(m.observacao) : undefined,
              }));
              setPendingMeds(mappedMeds);
            } else {
              setPendingMeds(null);
            }
          } catch { setPendingMeds(null); }
        } else {
          setIaTip(null);
          setIaList([]);
          setPendingMeds(null);
        }
      })
      .finally(() => setIaLoading(false));
  }

  async function handleInserirMedsSugeridos(baseText) {
    setMedsLoading(true);
    setMedsTip(null);
    try {
      const meds = await fetchIaSuggestionMeds(baseText || "");
      if (meds && Array.isArray(meds.items) && meds.items.length > 0) {
        setMedsTip(meds);
        MySwal.fire({ icon: 'success', title: 'Sugestões de medicamentos recebidas', timer: 900, showConfirmButton: false }).catch(() => {});
      } else {
        MySwal.fire({ icon: 'info', title: 'Sem sugestões no momento', timer: 1200, showConfirmButton: false }).catch(() => {});
      }
    } catch (e) {
      try { console.error('Erro ao obter sugestões de medicamentos', e); } catch {}
      MySwal.fire({ icon: 'error', title: 'Falha ao gerar medicações', timer: 1200, showConfirmButton: false }).catch(() => {});
    } finally {
      setMedsLoading(false);
    }
  }

  function handleAceitarMedsNoProntuario() {
    if (!pacienteAtual || !dataSelecionadaISO) { setMedsTip(null); return; }
    const lista = Array.isArray(medsTip?.items) ? medsTip.items : [];
    const resumo = lista
      .map((m) => {
        const nome = [m?.name, m?.dosageMg ? `${m.dosageMg}mg` : null].filter(Boolean).join(' ');
        const detalhes = [m?.schedule, m?.notes ? `(${m.notes})` : null].filter(Boolean).join(' ');
        return [nome, detalhes].filter(Boolean).join(' — ');
      })
      .filter(Boolean)
      .join('\n');
    setPacientes(prev => prev.map(p => idsAreEqual(p.id, pacienteAtual.id) ? {
      ...p,
      consultas: (p.consultas || []).map(c => c.dataISO === dataSelecionadaISO ? {
        ...c,
        prontuario: {
          ...c.prontuario,
          conduta: resumo || c.prontuario?.conduta || ''
        }
      } : c)
    } : p));
    setMedsTip(null);
  }

  async function handleIniciarConsulta() {
    console.log('handleIniciarConsulta chamado', { isMedico, pacienteId: pacienteAtual?.id });
    if (!isMedico || !pacienteAtual?.id) {
      MySwal.fire({
        icon: 'warning',
        title: 'Ação não permitida',
        text: 'Apenas médicos podem iniciar consultas',
        timer: 2000,
        showConfirmButton: false
      }).catch(() => {});
      return;
    }
    try {
      await vincularConsultaAutomatica(pacienteAtual.id);
    } catch (error) {
      console.error('Erro ao iniciar consulta:', error);
      MySwal.fire({
        icon: 'error',
        title: 'Erro ao iniciar consulta',
        text: error.message || 'Não foi possível iniciar a consulta',
        timer: 3000,
        showConfirmButton: false
      }).catch(() => {});
    }
  }

  return (
    <div className="px-4 py-4">
      {/* Layout principal: coluna central grande + lateral direita com receituários */}
      <div className="grid grid-cols-1 gap-4">
        {/* Card principal (ocupa toda a largura) */}
        <div className="col-span-1">
          <div className="bg-white rounded-xl shadow p-4 overflow-hidden">
            {/* Topo azul + controles */}
            <div className="w-full bg-blue-700 py-3 px-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-4">
                {/* Autocomplete integrado */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar paciente..."
                    className="input input-sm input-bordered bg-white text-gray-800 placeholder-gray-500 min-w-[200px] max-w-[300px]"
                    value={filtroNome}
                    onChange={(e) => {
                      const val = e.target.value || '';
                      setFiltroNome(val);
                      setMostrarAutocomplete(val.trim().length >= 2);
                    }}
                    onFocus={() => setMostrarAutocomplete((filtroNome || '').trim().length >= 2)}
                    onBlur={() => setTimeout(() => setMostrarAutocomplete(false), 200)}
                    autoComplete="off"
                  />
                  
                  {/* Dropdown de sugestões */}
                  {mostrarAutocomplete && sugestoesAutocomplete.length > 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                      <div className="px-3 py-1 text-[11px] uppercase tracking-wide text-blue-700 bg-blue-50 border-b border-gray-200">Pacientes</div>
                      {sugestoesAutocomplete.map((paciente) => (
                        <div
                          key={paciente.id}
                          className="px-3 py-2 hover:bg-blue-50 cursor-pointer text-sm text-gray-700 border-b border-gray-100 last:border-b-0"
                          onClick={() => handleSelecionarPaciente(paciente)}
                        >
                          <div className="font-semibold text-gray-900">{paciente.nome}</div>
                          <div className="text-xs text-gray-500 flex flex-col gap-0.5 mt-1">
                            <span>
                              CPF: {paciente.cpf || "—"}
                              {paciente.sexo ? ` • ${paciente.sexo}` : ""}
                            </span>
                            <span>
                              Nasc.: {paciente.dataNascimento ? formatDate(paciente.dataNascimento) : "—"}
                              {paciente.telefone ? ` • Tel: ${paciente.telefone}` : ""}
                            </span>
                            {paciente.email && (
                              <span className="truncate">{paciente.email}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="text-white font-semibold flex flex-col gap-1">
                  <div className="flex items-center gap-3">
                    <span>Prontuário — {pacienteAtual ? pacienteAtual.nome : "Selecione um paciente"}</span>
                  </div>
                  {isMedico && consultaBackend && (
                    <span className="text-xs font-normal text-blue-100">
                      Consulta #{consultaBackend.cod} • {formatDateTime(consultaBackend.data)}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col items-start sm:items-end gap-1 text-xs">
                {isMedico && consultaBackendLoading && (
                  <span className="text-blue-100">Registrando consulta...</span>
                )}
                {isMedico && consultaBackendError && (
                  <span className="text-red-100">{consultaBackendError}</span>
                )}
                <div className="flex items-center gap-2">
                  <select
                    className="select select-sm select-bordered bg-white text-gray-800"
                    value={dataSelecionadaISO || ""}
                    onChange={(e) => setDataSelecionadaISO(e.target.value)}
                  >
                    {consultasOrdenadas.map((c) => (
                      <option key={c.dataISO} value={c.dataISO}>
                        {formatDate(c.dataISO)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Conteúdo do prontuário */}
            <div className="p-5">
              <div className="space-y-3">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 shadow-lg flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-blue-700">
                      Queixa Principal
                    </h3>
                    {/* subtítulo removido a pedido do usuário para reduzir informação no topo */}
                    {consultaAtual?.prontuario?.diagnostico && (
                      <div className="mt-1 inline-flex items-center gap-2 px-2 py-1 text-xs rounded-lg border border-blue-200 bg-blue-50 text-blue-700">
                        <svg className="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z" />
                        </svg>
                        Diagnóstico: {consultaAtual.prontuario.diagnostico}
                      </div>
                    )}
                    
                    {/* Medicamentos prescritos */}
                    {/* lista de medicamentos prescritos removida do topo para reduzir informação */}
                  </div>
                </div>
                
                {/* Editor + Diagnósticos + Medicações em uma única coluna */}
                <div className="grid grid-cols-1 gap-4 items-start">
                  <div>
                  <div className="relative pb-8">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </div>
                  <textarea 
                    className="textarea textarea-bordered w-full min-h-[180px] pl-12 pr-4 py-4 text-base leading-relaxed border-2 border-gray-200 focus:border-blue-300 focus:ring-2 focus:ring-blue-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 resize-none"
                    placeholder="Descreva a queixa principal do paciente, sintomas, duração e intensidade..."
                    value={consultaAtual?.prontuario?.queixa || ""}
                    onChange={(e) => {
                      if (!pacienteAtual || !dataSelecionadaISO) return;
                      setPacientes(prev => 
                        prev.map(p => 
                          idsAreEqual(p.id, pacienteAtual.id)
                            ? {
                                ...p,
                                consultas: p.consultas.map(c => 
                                  c.dataISO === dataSelecionadaISO
                                    ? {
                                        ...c,
                                        prontuario: {
                                          ...c.prontuario,
                                          queixa: e.target.value
                                        }
                                      }
                                    : c
                                )
                              }
                            : p
                        )
                      );
                      setIaLiberada(true);

                      // debounced IA trigger: começa com 3+ palavras e atualiza continuamente
                      if (debounceRef.current) clearTimeout(debounceRef.current);
                      const nextVal = e.target.value;
                      debounceRef.current = setTimeout(() => {
                        const wordCount = (nextVal || '').trim().split(/\s+/).filter(Boolean).length;
                        if (wordCount < 3) return; // aguarda mínimo de contexto
                        const now = Date.now();
                        const lastTs = lastIaTriggerAtRef.current || 0;
                        const lastWords = lastWordCountRef.current || 0;
                        const wordsDelta = Math.abs(wordCount - lastWords);
                        const textDelta = Math.abs((nextVal || "").length - (lastTriggeredTextRef.current || "").length);
                        // evita flood: exige 400ms desde a última chamada OU mudança relevante
                        const timeOk = now - lastTs >= 400;
                        const changeOk = wordsDelta >= 1 || textDelta >= 8;
                        if (timeOk || changeOk) {
                          lastIaTriggerAtRef.current = now;
                          lastWordCountRef.current = wordCount;
                          lastTriggeredTextRef.current = nextVal;
                          triggerIaNow(nextVal);
                        }
                      }, 250);
                    }}
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-gray-400 bg-white px-2 py-1 rounded-full border z-10">
                    {consultaAtual?.prontuario?.queixa?.length || 0} caracteres
                  </div>
                  </div>
                  
                  {/* Sugestões de Diagnóstico por IA - Logo abaixo do textarea */}
                  <SugestoesDiagnosticoInline
                    texto={consultaAtual?.prontuario?.queixa || ""}
                    iaLiberada={iaLiberada}
                    onAceitarDiagnostico={(diagnostico) => {
                      console.log('Diagnóstico aceito:', diagnostico);
                    }}
                    onGerarMedicamentos={(diagnostico, medicamentos) => {
                      console.log('Medicamentos sugeridos:', medicamentos);
                      // Aqui você pode implementar a lógica para mostrar os medicamentos
                    }}
                    pacienteAtual={pacienteAtual}
                    dataSelecionadaISO={dataSelecionadaISO}
                    setPacientes={setPacientes}
                  />
                  {/* Diagnósticos sugeridos abaixo do editor (mesma coluna) */}
                  {!iaLoading && Array.isArray(iaList) && iaList.length > 0 && (
                    <div className="mt-4 mb-1 flex gap-3 overflow-x-auto pb-2 pr-1">
                      {iaList.map((item, idx) => (
                        <div key={idx} className="min-w-[280px] max-w-[340px] bg-white border border-blue-200 rounded-xl shadow p-3" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                          <div className="text-sm font-semibold text-blue-800 mb-1">{item.title || item.match || 'Diagnóstico'}</div>
                          {item.text && <div className="text-sm text-blue-700 mb-2 whitespace-pre-wrap">{item.text}</div>}
                          <div className="flex justify-end gap-2">
                            <button className="btn btn-xs" onClick={() => {
                              if (!pacienteAtual || !dataSelecionadaISO) return;
                              setPacientes(prev => prev.map(p => idsAreEqual(p.id, pacienteAtual.id) ? {
                                ...p,
                                consultas: (p.consultas || []).map(c => c.dataISO === dataSelecionadaISO ? {
                                  ...c,
                                  prontuario: {
                                    ...c.prontuario,
                                    diagnostico: item?.title || item?.match || c.prontuario?.diagnostico,
                                  }
                                } : c)
                              } : p));
                              const base = [item?.text || '', consultaAtual?.prontuario?.queixa || '']
                                .filter(Boolean)
                                .join(' \n ')
                                .trim();
                              if (Array.isArray(pendingMeds) && pendingMeds.length) {
                                setMedsTip({ items: pendingMeds });
                                setPendingMeds(null);
                              } else {
                                handleInserirMedsSugeridos(base || (consultaAtual?.prontuario?.queixa || ''));
                              }
                            }}>Aceitar</button>
                            <button className="btn btn-xs btn-outline" onClick={() => setIaList(prev => prev.filter((_, i) => i !== idx))}>Excluir</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  </div>

                  {/* Bloco principal de IA (card) */}
                  {iaLoading && (
                    <div className="bg-white/95 backdrop-blur-sm border border-blue-200 rounded-xl shadow p-3 pr-4 flex items-center gap-2 text-sm text-blue-700">
                      <svg className="animate-spin h-4 w-4 text-blue-600" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                      </svg>
                      IA analisando a queixa...
                    </div>
                  )}

                  {iaTip && !iaLoading && !isPlaceholderTip(iaTip) && (
                    <div className="mt-4 bg-white border border-blue-200 rounded-xl shadow-lg p-3 pl-4" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                      <div className="text-sm">
                        <div className="font-semibold text-blue-800 mb-1">{iaTip.title || 'Sugestão de diagnóstico'}</div>
                        <div className="text-blue-700 mb-2 whitespace-pre-wrap leading-relaxed">{iaTip.text}</div>
                        <div className="flex gap-2 justify-end">
                          <button
                            className="px-2 py-1 text-xs rounded bg-blue-600 text-white hover:bg-blue-700"
                            onClick={() => {
                              const accepted = (iaTip.text || '').trim();
                              if (pacienteAtual && dataSelecionadaISO && iaTip?.title) {
                                setPacientes(prev => prev.map(p => idsAreEqual(p.id, pacienteAtual.id) ? {
                                  ...p,
                                  consultas: (p.consultas || []).map(c => c.dataISO === dataSelecionadaISO ? {
                                    ...c,
                                    prontuario: {
                                      ...c.prontuario,
                                      diagnostico: iaTip.title
                                    }
                                  } : c)
                                } : p));
                              }
                              setIaTip(null);
                              if (Array.isArray(pendingMeds) && pendingMeds.length) {
                                setMedsTip({ items: pendingMeds });
                                setPendingMeds(null);
                              } else {
                                handleInserirMedsSugeridos(accepted);
                              }
                            }}
                          >
                            Aceitar
                          </button>
                          <button
                            className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
                            onClick={() => setIaTip(null)}
                          >
                            Dispensar
                          </button>
                          <button
                            className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
                            onClick={() => {
                              const base = [iaTip?.text || '', consultaAtual?.prontuario?.queixa || '']
                                .filter(Boolean)
                                .join(' \n ')
                                .trim();
                              handleInserirMedsSugeridos(base || (consultaAtual?.prontuario?.queixa || ''));
                            }}
                          >
                            Gerar medicações
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {medsLoading && (
                    <div className="mt-4 bg-white border border-blue-200 rounded-xl shadow-lg p-3 text-sm pl-4" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                      <div className="flex items-center gap-2 text-blue-700">
                        <svg className="animate-spin h-4 w-4 text-blue-600" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                        </svg>
                        Gerando sugestões de medicamentos...
                      </div>
                    </div>
                  )}

                  {medsTip && Array.isArray(medsTip.items) && medsTip.items.length > 0 && (
                    <div className="mt-4 bg-white border border-blue-200 rounded-xl shadow-lg p-3 text-sm pl-4" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                      <div className="font-semibold text-blue-800">Sugestões de medicamentos</div>
                      <ul className="mt-2 grid gap-2 max-h-56 overflow-auto pr-1">
                        {medsTip.items.map((m, i) => (
                          <li key={i} className="rounded-lg border border-blue-200 bg-blue-50 text-blue-800 px-3 py-2 text-[13px]">
                            <div className="font-medium flex items-start justify-between gap-2">
                              <span>{m.name} {m.dosageMg ? `${m.dosageMg}mg` : ''}</span>
                            </div>
                            <div className="text-blue-700 mt-0.5">
                              {m.schedule}
                              {m.notes ? ` (${m.notes})` : ''}
                            </div>
                          </li>
                        ))}
                      </ul>
                      <div className="flex justify-end gap-2 mt-3">
                        <button
                          className="px-2 py-1 text-xs rounded bg-blue-600 text-white hover:bg-blue-700"
                          onClick={handleAceitarMedsNoProntuario}
                        >
                          Adicionar ao prontuário
                        </button>
                        <button
                          className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
                          onClick={() => setMedsTip(null)}
                        >
                          Fechar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Histórico Médico - Tabs DaisyUI */}
              <div className="mt-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                  <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Histórico Médico
                </h3>
                
                {/* sugestões de medicamentos exibidas apenas na coluna lateral */}

                <ProntuarioTabs
                  consultasAgrupadas={consultasAgrupadas}
                  onCriarConsulta={handleNovoProntuario}
                  onExcluirConsulta={handleExcluirConsulta}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
