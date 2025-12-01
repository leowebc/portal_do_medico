import React, { useState } from "react";
import { buildPrintHtml } from "../utils/printTemplate";

export default function ReceituarioPage() {
  let snapshot = null;
  try {
    snapshot = JSON.parse(localStorage.getItem('rx_last_snapshot') || 'null');
  } catch {}

  const meds = Array.isArray(snapshot?.medicamentos) ? snapshot.medicamentos : [];
  const exams = Array.isArray(snapshot?.exames) ? snapshot.exames : [];

  // Estado para receitas e modal de edição
  const [receitas, setReceitas] = useState([
    { id: 'r1', titulo: 'Receita #1', itens: [] },
    { id: 'r2', titulo: 'Receita #2', itens: [] },
  ]);
  const [modalEdit, setModalEdit] = useState({ open: false, receitaId: null, itemIdx: -1, nome: '', dose: '', frequencia: '', observacoes: '' });

  // Blocos de Exames (sem edição por enquanto)
  const [examBlocks, setExamBlocks] = useState([
    { id: 'e1', titulo: 'Exame #1', itens: [] },
    { id: 'e2', titulo: 'Exame #2', itens: [] },
  ]);

  // Assinatura do médico (URL ou DataURL), persistida em localStorage
  const [signatureUrl, setSignatureUrl] = useState(() => {
    try { return localStorage.getItem('rx_doctor_signature_url') || ''; } catch { return ''; }
  });
  const [signatureMode, setSignatureMode] = useState(() => {
    try {
      const stored = localStorage.getItem('rx_doctor_signature_url') || '';
      return stored && !String(stored).startsWith('data:') ? 'url' : 'upload';
    } catch { return 'upload'; }
  });
  const onSignatureUrlChange = (val) => {
    setSignatureUrl(val);
    try { localStorage.setItem('rx_doctor_signature_url', val); } catch {}
  };
  const onSignatureFileSelected = (file) => {
    if (!file) return;
    try {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        setSignatureUrl(dataUrl);
        try { localStorage.setItem('rx_doctor_signature_url', String(dataUrl)); } catch {}
      };
      reader.readAsDataURL(file);
    } catch {}
  };

  const onDragStart = (e, item) => {
    try {
      e.dataTransfer.setData('text/plain', JSON.stringify(item));
      e.dataTransfer.effectAllowed = 'copy';
    } catch {}
  };
  const onDragOver = (e) => { e.preventDefault(); try { e.dataTransfer.dropEffect = 'copy'; } catch {} };
  const onDrop = (e, receitaId) => {
    e.preventDefault();
    let data = null;
    try { data = JSON.parse(e.dataTransfer.getData('text/plain') || 'null'); } catch {}
    if (!data) return;
    const nome = typeof data === 'string' ? data : String(data);
    const idx = (receitas.find(r => r.id === receitaId)?.itens?.length || 0);
    setReceitas(prev => prev.map(r => r.id === receitaId ? { ...r, itens: [...r.itens, { nome, dose: '', frequencia: '', observacoes: '' }] } : r));
    setModalEdit({ open: true, receitaId, itemIdx: idx, nome, dose: '', frequencia: '', observacoes: '' });
  };

  const abrirEditarItem = (receitaId, i) => {
    const r = receitas.find(r => r.id === receitaId);
    if (!r) return;
    const it = r.itens[i];
    if (!it) return;
    setModalEdit({ open: true, receitaId, itemIdx: i, nome: it.nome, dose: it.dose || '', frequencia: it.frequencia || '', observacoes: it.observacoes || '' });
  };
  const salvarEditarItem = () => {
    setReceitas(prev => prev.map(r => {
      if (r.id !== modalEdit.receitaId) return r;
      const clone = [...r.itens];
      clone[modalEdit.itemIdx] = { ...clone[modalEdit.itemIdx], nome: modalEdit.nome, dose: modalEdit.dose, frequencia: modalEdit.frequencia, observacoes: modalEdit.observacoes };
      return { ...r, itens: clone };
    }));
    setModalEdit({ open: false, receitaId: null, itemIdx: -1, nome: '', dose: '', frequencia: '', observacoes: '' });
  };
  const adicionarReceita = () => {
    const n = receitas.length + 1;
    setReceitas(prev => [...prev, { id: `r${n}`, titulo: `Receita #${n}`, itens: [] }]);
  };

  const renomearReceita = (id) => {
    const atual = receitas.find(r => r.id === id)?.titulo || '';
    const novo = window.prompt('Novo título da receita:', atual);
    if (!novo) return;
    setReceitas(prev => prev.map(r => r.id === id ? { ...r, titulo: novo } : r));
  };
  const excluirReceita = (id) => {
    const r = receitas.find(x => x.id === id);
    const ok = window.confirm(`Excluir ${r?.titulo || 'receita'}?`);
    if (!ok) return;
    setReceitas(prev => prev.filter(x => x.id !== id));
  };

  const onDropExam = (e, blockId) => {
    e.preventDefault();
    let data = null;
    try { data = JSON.parse(e.dataTransfer.getData('text/plain') || 'null'); } catch {}
    if (!data) return;
    const nome = typeof data === 'string' ? data : String(data);
    setExamBlocks(prev => prev.map(b => b.id === blockId ? { ...b, itens: [...b.itens, nome] } : b));
  };
  const adicionarBlocoExames = () => {
    const n = examBlocks.length + 1;
    setExamBlocks(prev => [...prev, { id: `e${n}`, titulo: `Exame #${n}`, itens: [] }]);
  };
  const renomearBlocoExames = (id) => {
    const atual = examBlocks.find(b => b.id === id)?.titulo || '';
    const novo = window.prompt('Novo título do bloco:', atual);
    if (!novo) return;
    setExamBlocks(prev => prev.map(b => b.id === id ? { ...b, titulo: novo } : b));
  };
  const excluirBlocoExames = (id) => {
    const b = examBlocks.find(x => x.id === id);
    const ok = window.confirm(`Excluir ${b?.titulo || 'bloco de exames'}?`);
    if (!ok) return;
    setExamBlocks(prev => prev.filter(x => x.id !== id));
  };

  return (
    <div className="px-4 py-4">
      {/* Configuração de assinatura do médico */}
      <div className="mb-4 bg-white rounded-xl shadow border border-blue-200 p-3" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="flex items-center justify-between">
          <div className="text-sm font-semibold text-blue-800">Assinatura do médico</div>
          <div className="inline-flex rounded border border-blue-200 overflow-hidden">
            <button className={`px-2 py-1 text-xs ${signatureMode==='upload'?'bg-blue-50 text-blue-800':'bg-white text-blue-700'} hover:bg-blue-50`} onClick={()=>setSignatureMode('upload')}>Upload</button>
            <button className={`px-2 py-1 text-xs ${signatureMode==='url'?'bg-blue-50 text-blue-800':'bg-white text-blue-700'} hover:bg-blue-50`} onClick={()=>setSignatureMode('url')}>URL</button>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {signatureMode === 'url' ? (
            <input className="input input-bordered input-sm w-72" placeholder="Cole a URL da assinatura (PNG/JPG)" value={signatureUrl} onChange={(e)=>onSignatureUrlChange(e.target.value)} />
          ) : (
            <label className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50 cursor-pointer">
              Enviar imagem
              <input type="file" accept="image/*" className="hidden" onChange={(e)=>onSignatureFileSelected(e.target.files && e.target.files[0])} />
            </label>
          )}
          {signatureUrl ? (<img src={signatureUrl} alt="Assinatura" className="h-8 object-contain" />) : null}
          {signatureUrl ? (
            <button className="px-2 py-1 text-xs rounded bg-white text-red-700 border border-red-200 hover:bg-red-50" onClick={()=>onSignatureUrlChange('')}>Remover</button>
          ) : null}
        </div>
      </div>
      {/* Linha 1: Medicações (esq) e Receitas (dir) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Coluna esquerda: selecionados (medicações e exames) */}
        <div className="lg:col-span-1 space-y-4">
          {/* Rótulo de seção: Medicações */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-blue-100" />
            <span className="px-2 py-0.5 text-[11px] rounded-full bg-blue-50 text-blue-700 border border-blue-200">Medicações</span>
            <div className="h-px flex-1 bg-blue-100" />
          </div>
          <div className="bg-white rounded-xl shadow border border-blue-200 p-4" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
            <div className="mb-2">
              <h3 className="text-lg font-semibold text-blue-800">Medicações selecionadas</h3>
            </div>
            {meds.length > 0 ? (
              <div className="grid grid-cols-1 gap-2">
                {meds.map((m, idx) => (
                  <div key={idx} className="bg-white rounded-xl shadow border border-blue-200 p-3" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                    <div className="text-sm text-blue-800" draggable onDragStart={(e)=>onDragStart(e, m)} title="Arraste para uma receita">{m}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 min-h-[120px] rounded-lg border border-dashed border-blue-200 p-2 text-blue-700 bg-blue-50/30">
                Sem itens no snapshot — use o prontuário para selecionar
              </div>
            )}
          </div>

          
        </div>

        {/* Coluna direita: receitas */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-blue-800">Receitas</h3>
            <div className="flex gap-2">
              <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={adicionarReceita}>Nova receita</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {receitas.map((r) => (
              <div key={r.id} className="bg-white rounded-xl shadow border border-blue-200 p-3" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-semibold text-blue-700">{r.titulo}</div>
                  <div className="flex gap-2">
                    <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>renomearReceita(r.id)}>Renomear</button>
                    <button className="px-2 py-1 text-xs rounded bg-white text-red-700 border border-red-200 hover:bg-red-50" onClick={()=>excluirReceita(r.id)}>Excluir</button>
                    <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>{
                      const html = buildPrintHtml({
                        title: r.titulo,
                        subtitle: 'Receituário',
                        patient: { nome: snapshot?.pacienteNome || '' },
                        items: r.itens.map(it => ({ nome: it.nome, dose: it.dose, frequencia: it.frequencia, observacoes: it.observacoes })),
                        doctorSignatureUrl: signatureUrl,
                      });
                      const w = window.open('', '_blank');
                      if (w) { w.document.write(html); w.document.close(); }
                    }}>Imprimir</button>
                  </div>
                </div>
                <div className="rounded-md border border-dashed border-blue-300 bg-white p-2 text-sm text-blue-700 min-h-[140px]" onDragOver={onDragOver} onDrop={(e)=>onDrop(e, r.id)}>
                  {r.itens.length === 0 ? (
                    <div className="text-gray-400">Solte as medicações aqui</div>
                  ) : (
                    <ul className="space-y-2">
                      {r.itens.map((it, i) => (
                        <li key={i} className="flex items-center justify-between bg-blue-50 rounded px-2 py-1">
                          <div className="text-blue-800">
                            <div className="font-medium">{it.nome}</div>
                            <div className="text-[11px] text-blue-700">{[it.dose, it.frequencia].filter(Boolean).join(' • ')}</div>
                          </div>
                          <button className="px-2 py-0.5 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>abrirEditarItem(r.id, i)}>Editar</button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Linha 2: Exames (esq) e Blocos de Exames (dir) */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-blue-100" />
            <span className="px-2 py-0.5 text-[11px] rounded-full bg-blue-50 text-blue-700 border border-blue-200">Exames</span>
            <div className="h-px flex-1 bg-blue-100" />
          </div>
          <div className="bg-white rounded-xl shadow border border-blue-200 p-4" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-blue-800">Exames selecionados</h3>
              {exams.length > 0 && (
                <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>alert(`Imprimir todos os exames (quantidade: ${exams.length})`)}>Imprimir todos</button>
              )}
            </div>
            {exams.length > 0 ? (
              <div className="grid grid-cols-1 gap-2">
                {exams.map((e, idx) => (
                  <div key={idx} draggable onDragStart={(ev)=>onDragStart(ev, e)} title="Arraste para um bloco de exames" className="bg-white rounded-xl shadow border border-blue-200 p-3 flex items-center justify-between cursor-move" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                    <div className="text-sm text-blue-800">{e}</div>
                    <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>{
                      const html = buildPrintHtml({ title: 'Exame', subtitle: 'Solicitação de exame', patient: { nome: snapshot?.pacienteNome || '' }, items: [e], doctorSignatureUrl: signatureUrl });
                      const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); }
                    }}>Imprimir</button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-2 min-h-[100px] rounded-lg border border-dashed border-blue-200 p-2 text-blue-700 bg-blue-50/30">
                Sem itens no snapshot — use o prontuário para selecionar
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-blue-800">Blocos de Exames</h3>
            <div className="flex gap-2">
              <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={adicionarBlocoExames}>Novo bloco</button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {examBlocks.map((b) => (
              <div key={b.id} className="bg-white rounded-xl shadow border border-blue-200 p-3" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-semibold text-blue-700">{b.titulo}</div>
                  <div className="flex gap-2">
                    <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>renomearBlocoExames(b.id)}>Renomear</button>
                    <button className="px-2 py-1 text-xs rounded bg-white text-red-700 border border-red-200 hover:bg-red-50" onClick={()=>excluirBlocoExames(b.id)}>Excluir</button>
                    <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>{
                      const html = buildPrintHtml({ title: b.titulo, subtitle: 'Solicitação de exames', patient: { nome: snapshot?.pacienteNome || '' }, items: b.itens, doctorSignatureUrl: signatureUrl });
                      const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); }
                    }}>Imprimir</button>
                  </div>
                </div>
                <div className="rounded-md border border-dashed border-blue-300 bg-white p-2 text-sm text-blue-700 min-h-[120px]" onDragOver={onDragOver} onDrop={(e)=>onDropExam(e, b.id)}>
                  {b.itens.length === 0 ? (
                    <div className="text-gray-400">Arraste exames para este bloco</div>
                  ) : (
                    <ul className="list-disc ml-4 text-blue-800">
                      {b.itens.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  )}
                </div>
        </div>
            ))}
          </div>
        </div>
      </div>

      {modalEdit.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={()=>setModalEdit({ open: false, receitaId: null, itemIdx: -1, nome: '', dose: '', frequencia: '', observacoes: '' })}></div>
          <div className="relative bg-white w-full max-w-md mx-4 rounded-xl shadow-xl border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
            <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center justify-between">
              <h4 className="text-base font-bold text-blue-800">Editar medicação</h4>
              <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>setModalEdit({ open: false, receitaId: null, itemIdx: -1, nome: '', dose: '', frequencia: '', observacoes: '' })}>Fechar</button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs text-gray-600">Medicamento</label>
                <input className="input input-bordered w-full input-sm" value={modalEdit.nome} onChange={(e)=>setModalEdit(v=>({ ...v, nome: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600">Miligramas / Dose</label>
                  <input className="input input-bordered w-full input-sm" placeholder="ex.: 500 mg" value={modalEdit.dose} onChange={(e)=>setModalEdit(v=>({ ...v, dose: e.target.value }))} />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Horários / Frequência</label>
                  <input className="input input-bordered w-full input-sm" placeholder="ex.: 8/8h" value={modalEdit.frequencia} onChange={(e)=>setModalEdit(v=>({ ...v, frequencia: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600">Observações</label>
                <textarea className="textarea textarea-bordered w-full" rows={3} value={modalEdit.observacoes} onChange={(e)=>setModalEdit(v=>({ ...v, observacoes: e.target.value }))}></textarea>
              </div>
            </div>
            <div className="p-3 border-t border-blue-100 flex justify-end gap-2">
              <button className="px-3 py-1 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>setModalEdit({ open: false, receitaId: null, itemIdx: -1, nome: '', dose: '', frequencia: '', observacoes: '' })}>Cancelar</button>
              <button className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={salvarEditarItem}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


