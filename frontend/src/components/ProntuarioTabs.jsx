import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    });
  } catch {
    return iso;
  }
}

function formatShortDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { 
      day: '2-digit', 
      month: 'short' 
    });
  } catch {
    return iso;
  }
}

export default function ProntuarioTabs({ consultasAgrupadas, onSelecionarQueixa, onCriarConsulta, onExcluirConsulta }) {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTexto, setModalTexto] = useState("");
  const [modalTitle, setModalTitle] = useState("Queixa Principal");

  const buildMedsCharts = (grupo) => {
    try {
      const counts = (grupo?.consultas || []).map(c => Number(c?.prontuario?.medicamentos?.length || 0));
      const withMeds = counts.filter(n => n > 0).length;
      const withoutMeds = Math.max(0, counts.length - withMeds);
      const labels = (grupo?.consultas || []).map(c => formatShortDate(c.dataISO));
      const max = Math.max(1, ...counts);
      return { counts, withMeds, withoutMeds, labels, max };
    } catch {
      return { counts: [], withMeds: 0, withoutMeds: 0, labels: [], max: 1 };
    }
  };
  if (!consultasAgrupadas || consultasAgrupadas.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 text-center">
        <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="text-lg font-medium text-gray-600 mb-2">Nenhum histórico encontrado</h3>
        <p className="text-gray-500">Este paciente ainda não possui consultas registradas.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
      <Tabs className="react-tabs">
        <TabList className="react-tabs__tab-list bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          {consultasAgrupadas.map((grupo) => (
            <Tab 
              key={grupo.key}
              className="react-tabs__tab px-6 py-4 text-sm font-medium transition-all duration-300 border-b-2 border-transparent hover:text-blue-500 hover:border-blue-300 cursor-pointer"
              selectedClassName="react-tabs__tab--selected border-blue-500 text-blue-600 bg-white"
            >
              <div className="flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="capitalize">{grupo.label}</span>
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-600 rounded-full">
                  {grupo.consultas.length}
                </span>
              </div>
            </Tab>
          ))}
        </TabList>

        {consultasAgrupadas.map((grupo) => (
          <TabPanel 
            key={grupo.key}
            className="react-tabs__tab-panel p-6"
          >
                    {/* Header da Tab */}
                    <div className="mb-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 flex items-center justify-between">
                      <h4 className="text-lg font-semibold text-blue-800 flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 01-2-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {grupo.label} - {grupo.consultas.length} consulta{grupo.consultas.length > 1 ? 's' : ''}
                      </h4>
                      <div className="flex items-center gap-2">
                        <button
                          className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
                          onClick={() => onCriarConsulta && onCriarConsulta()}
                        >
                          Nova consulta
                        </button>
                      </div>
                    </div>

            {/* Conteúdo específico da tab */}
            <div className="space-y-4">
              {grupo.consultas.map((consulta, consultaIndex) => (
                <div
                  key={consulta.dataISO}
                  className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200"
                >
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 shadow-lg flex items-center justify-center">
                            <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 01-2-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          </div>
                          <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full border-2 border-white shadow-sm"></div>
                        </div>
                        <div className="flex flex-col">
                          <h4 className="text-xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            {formatDate(consulta.dataISO)}
                          </h4>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="px-2 py-1 text-xs bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-700 rounded-full font-medium border border-emerald-200">
                              ✓ Atendida
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                      <div className="text-sm bg-gradient-to-r from-gray-100 to-gray-50 px-4 py-2 rounded-full text-gray-600 border border-gray-200 shadow-sm">
                        {formatShortDate(consulta.dataISO)}
                        </div>
                        <button
                          className="px-2 py-1 text-xs rounded bg-white text-red-700 border border-red-200 hover:bg-red-50"
                          onClick={() => onExcluirConsulta && onExcluirConsulta(consulta.dataISO)}
                          title="Excluir consulta"
                        >
                          Excluir
                        </button>
                        <button
                          className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50"
                          onClick={() => navigate('/recituario')}
                          title="Abrir receituário"
                        >
                          Receituário
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      <div
                        className="bg-blue-50 p-5 rounded-lg border border-blue-200 cursor-pointer hover:bg-blue-100/70"
                        onClick={() => onSelecionarQueixa && onSelecionarQueixa(consulta.prontuario?.queixa || "")}
                        title="Clique para preencher a Queixa Principal com este texto"
                      >
                        <h5 className="font-medium text-blue-700 mb-2 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          Queixa Principal
                        </h5>
                        <div className="text-sm text-blue-700">
                          {(() => {
                            const txt = (consulta.prontuario?.queixa || "—").toString();
                            if (txt.length <= 140) return txt;
                            return (
                              <>
                                {txt.slice(0, 140)}...
                                <button
                                  className="ml-2 text-xs text-blue-700 underline"
                                  onClick={(e) => { e.stopPropagation(); setModalTexto(txt); setModalOpen(true); }}
                                >
                                  ver mais
                                </button>
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      <div className="bg-blue-50 p-5 rounded-lg border border-blue-200">
                        <h5 className="font-medium text-blue-700 mb-2 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Diagnósticos
                          {consulta.prontuario?.diagnosticoAceitoAt && (
                            <span className="ml-2 px-2 py-0.5 text-[11px] rounded-full border border-blue-200 bg-blue-50 text-blue-700">
                              {new Date(consulta.prontuario.diagnosticoAceitoAt).toLocaleString('pt-BR')}
                            </span>
                          )}
                        </h5>
                        {consulta.prontuario?.diagnostico ? (
                          <div className="flex flex-col gap-2 text-sm">
                            <div className="flex flex-wrap items-center gap-2 text-blue-700">
                              <span className="font-semibold">{consulta.prontuario.diagnostico}</span>
                            {/* Data/hora movida para o cabeçalho */}
                            {(() => {
                              const conf = Number(consulta.prontuario.diagnosticoConfianca || 0);
                              const color = conf >= 80 ? 'green' : conf >= 60 ? 'yellow' : 'red';
                              const classes = color === 'green'
                                ? 'text-green-700 bg-green-50 border-green-200'
                                : color === 'yellow'
                                  ? 'text-yellow-700 bg-yellow-50 border-yellow-200'
                                  : 'text-red-700 bg-red-50 border-red-200';
                              return (
                                <span className={`px-2 py-0.5 text-[11px] rounded-full border ${classes}`}>
                                  {Math.round(conf)}% de confiança
                                </span>
                              );
                            })()}
                            </div>
                            {consulta.prontuario.diagnosticoDescricao && (
                              <div className="text-blue-700">
                                {(() => {
                                  const txt = String(consulta.prontuario.diagnosticoDescricao || '');
                                  if (txt.length <= 140) return txt;
                                  return (
                                    <>
                                      {txt.slice(0, 140)}...
                                      <button
                                        className="ml-2 text-xs text-blue-700 underline"
                                        onClick={() => { setModalTexto(txt); setModalOpen(true); }}
                                      >
                                        ver mais
                                      </button>
                                    </>
                                  );
                                })()}
                              </div>
                            )}
                        </div>
                        ) : (
                          <div className="text-sm text-blue-600">—</div>
                        )}
                      </div>

                      <div className="bg-blue-50 p-5 rounded-lg border border-blue-200">
                        <h5 className="font-medium text-blue-700 mb-2 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Exames Sugeridos
                        </h5>
                        {Array.isArray(consulta.prontuario?.exames) && consulta.prontuario.exames.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {consulta.prontuario.exames.map((ex, idx) => {
                              const nome = typeof ex === 'string' ? ex : (ex?.nome || 'Exame');
                              const isNew = typeof ex !== 'string' && ex?.addedAt && (Date.now() - new Date(ex.addedAt).getTime() < 24*60*60*1000);
                              return (
                              <button
                                key={idx}
                                className="px-2 py-1 text-xs rounded-full border border-blue-200 bg-white text-blue-700 hover:bg-blue-50"
                                onClick={() => { setModalTitle('Exame'); setModalTexto(String(nome)); setModalOpen(true); }}
                                title="Ver detalhes do exame"
                              >
                                {String(nome).length > 28 ? String(nome).slice(0, 28) + '...' : String(nome)}
                                {isNew && (
                                  <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">novo</span>
                                )}
                              </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-sm text-blue-600">—</div>
                        )}
                      </div>

                      <div className="bg-blue-50 p-5 rounded-lg border border-blue-200 md:col-span-2 lg:col-span-3">
                        <h5 className="font-medium text-blue-700 mb-4 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          Medicamentos
                        </h5>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                          <div className="lg:col-span-1">
                            <div>
                              <h6 className="text-sm font-semibold text-blue-700 mb-2">Medicamentos desta consulta</h6>
                              {Array.isArray(consulta.prontuario?.medicamentos) && consulta.prontuario.medicamentos.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                  {consulta.prontuario.medicamentos.map((m, idx) => (
                                    <span key={idx} className="px-2.5 py-1 text-xs rounded-full border-2 border-blue-200 bg-white text-blue-700">
                                      {m}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-sm text-blue-600">—</div>
                              )}
                            </div>
                          </div>
                          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-3">
                            {(() => {
                              const data = buildMedsCharts({ consultas: grupo.consultas });
                              const total = data.withMeds + data.withoutMeds;
                              const pct = total > 0 ? Math.round((data.withMeds / total) * 100) : 0;
                              return (
                                <div className="bg-white border border-blue-200 rounded-lg p-3 flex items-center justify-center">
                                  <svg viewBox="0 0 36 36" className="w-32 h-32">
                                    <circle cx="18" cy="18" r="16" className="fill-none stroke-blue-100" strokeWidth="3.8" />
                                    <g transform="rotate(-90 18 18)">
                                      <circle cx="18" cy="18" r="16" className="fill-none stroke-blue-500" strokeWidth="3.8" strokeDasharray={`${pct} 100`} strokeLinecap="round" />
                                    </g>
                                    <text x="18" y="18" textAnchor="middle" dominantBaseline="central" className="fill-blue-700" style={{fontSize: '14px', fontWeight: 700}}>{pct}%</text>
                                  </svg>
                                </div>
                              );
                            })()}
                            {(() => {
                              let data = buildMedsCharts({ consultas: grupo.consultas });
                              // Fallback mock para visualização quando não houver dados reais
                              if (!data.counts || data.counts.length === 0) {
                                data = {
                                  counts: [2, 4, 1, 3, 5, 2],
                                  labels: ['01', '05', '09', '13', '17', '21'],
                                  max: 5,
                                  withMeds: 5,
                                  withoutMeds: 1,
                                };
                              }
                              return (
                                <div className="bg-white border border-blue-200 rounded-lg p-3">
                                  <div className="text-sm text-blue-700 font-semibold mb-2">Medicamentos por consulta</div>
                                  <div className="h-32 flex items-end gap-1">
                                    {data.counts.map((n, i) => {
                                      const denom = data.max || 1;
                                      const h = `${Math.round((n / denom) * 100)}%`;
                                      return (
                                        <div key={i} className="flex-1 flex flex-col items-center">
                                          <div className="w-full bg-blue-100 rounded-t" style={{height: h}}></div>
                                          <div className="text-[10px] text-gray-500 mt-1">{data.labels[i]}</div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            })()}
                            {(() => {
                              // Mock: linha de tendência (evolução) com mesmo dataset
                              const data = buildMedsCharts({ consultas: grupo.consultas });
                              const W = 280; const H = 120; const PAD = 8;
                              const max = Math.max(1, ...data.counts);
                              const stepX = (W - PAD * 2) / Math.max(1, data.counts.length - 1);
                              const points = data.counts.map((v, i) => {
                                const x = PAD + i * stepX;
                                const y = H - PAD - (v / max) * (H - PAD * 2);
                                return `${x},${y}`;
                              }).join(' ');
                              return (
                                <div className="bg-white border border-blue-200 rounded-lg p-3">
                                  <div className="text-sm text-blue-700 font-semibold mb-2">Mock • Tendência de medicamentos</div>
                                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-32">
                                    <rect x="1" y="1" width={W-2} height={H-2} rx="6" className="fill-blue-50 stroke-blue-100" />
                                    <polyline fill="none" stroke="#3b82f6" strokeWidth="2.5" points={points} />
                                    {data.counts.map((v,i)=>{
                                      const x = PAD + i * stepX; const y = H - PAD - (v / max) * (H - PAD * 2);
                                      return <circle key={i} cx={x} cy={y} r="2.5" className="fill-blue-600" />
                                    })}
                                  </svg>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabPanel>
        ))}
      </Tabs>
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-2xl mx-4 rounded-xl shadow-xl border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
            <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center justify-between">
              <h4 className="text-base font-bold text-blue-800">{modalTitle}</h4>
              <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={() => setModalOpen(false)}>Fechar</button>
            </div>
            <div className="p-5 max-h-[60vh] overflow-auto">
              <p className="whitespace-pre-wrap text-gray-800 leading-relaxed">{modalTexto}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}