import React, { useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

function loadRegistros() {
  try {
    const raw = localStorage.getItem('prontuarioRegistros');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    localStorage.removeItem('prontuarioRegistros');
    return [];
  }
}

function parseMedsFromDescricao(descricao, medicacoesField) {
  const lines = [];
  const medsText = (medicacoesField && String(medicacoesField)) || '';
  if (medsText.trim()) {
    medsText.split(/\r?\n/).forEach((l) => {
      const s = String(l).trim();
      if (s) lines.push(s.replace(/^•\s*/, '• '));
    });
  } else {
    const text = String(descricao || '');
    const m = /Prescrição sugerida\s*:\s*([\s\S]*)$/i.exec(text);
    if (m && m[1]) {
      m[1].split(/\r?\n/).forEach((l) => {
        const s = String(l).trim();
        if (s) lines.push(s.replace(/^•\s*/, '• '));
      });
    }
  }
  // Remove duplicados mantendo ordem
  const seen = new Set();
  return lines.filter((l) => {
    if (seen.has(l)) return false;
    seen.add(l);
    return true;
  });
}

export default function Receituario() {
  const MySwal = useMemo(() => withReactContent(Swal), []);
  const [disponiveis, setDisponiveis] = useState([]);
  const [receitas, setReceitas] = useState(() => ([
    { id: Date.now(), titulo: 'Receita 1', itens: [] },
  ]));
  const [busca, setBusca] = useState('');
  const [sugestoes, setSugestoes] = useState([]);
  const [selIdx, setSelIdx] = useState(-1);
  const [clinic, setClinic] = useState({
    clinicName: 'Clínica Modelo',
    address: 'Rua Exemplo, 123 - Cidade/UF',
    phone: '(00) 0000-0000',
    doctorName: 'Dr. João da Silva',
    crm: 'CRM 000000',
    logoUrl: '/medico.png'
  });

  useEffect(() => {
    const regs = loadRegistros();
    const last = regs && regs[0];
    const meds = parseMedsFromDescricao(last?.descricao, last?.medicacoes);
    setDisponiveis(meds);
  }, []);

  // Carregar dados da clínica do backend
  useEffect(() => {
    let stopped = false;
    const urls = [
      'http://127.0.0.1:3001/config/clinic',
      'http://localhost:3001/config/clinic',
    ];
    (async () => {
      for (const url of urls) {
        try {
          const r = await fetch(url);
          if (r.ok) {
            const data = await r.json();
            if (!stopped) setClinic((prev) => ({ ...prev, ...data }));
            break;
          }
        } catch (_) { /* tenta próximo */ }
      }
    })();
    return () => { stopped = true; };
  }, []);

  function handleDragStart(ev, item) {
    try { ev.dataTransfer.setData('text/plain', item); } catch (_) {}
  }

  function handleDrop(ev, receitaId) {
    ev.preventDefault();
    let payload = '';
    try { payload = ev.dataTransfer.getData('text/plain'); } catch (_) {}
    if (!payload) return;
    setReceitas((prev) => prev.map((r) => {
      if (r.id !== receitaId) return r;
      const exists = r.itens.includes(payload);
      return exists ? r : { ...r, itens: [...r.itens, payload] };
    }));
  }

  function handleCreateReceita() {
    setReceitas((prev) => ([...prev, { id: Date.now(), titulo: `Receita ${prev.length + 1}`, itens: [] }]));
  }

  function handleRemoveItem(receitaId, idx) {
    setReceitas((prev) => prev.map((r) => r.id === receitaId ? { ...r, itens: r.itens.filter((_, i) => i !== idx) } : r));
  }

  function copiarParaArea(itens) {
    const text = itens.join('\n');
    const onOk = () => { try { MySwal.fire({ icon: 'success', title: 'Copiado para a área de transferência', timer: 1200, showConfirmButton: false }); } catch (_) {} };
    const onErr = () => { try { MySwal.fire({ icon: 'error', title: 'Falha ao copiar', text: 'Selecione e copie manualmente.' }); } catch (_) {} };
    // Tentativa moderna
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onOk).catch(() => {
        // Fallback
        try {
          const ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          ok ? onOk() : onErr();
        } catch (e) { onErr(); }
      });
    } else {
      // Fallback direto
      try {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? onOk() : onErr();
      } catch (e) { onErr(); }
    }
  }

  function gerarPdf(r) {
    const doc = window.open('', '_blank', 'noopener,noreferrer');
    if (!doc) return;
    const origin = window.location.origin;
    const clinicInfo = clinic;
    const css = `
      body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
      .header { display: flex; gap: 12px; align-items: center; border-bottom: 1px solid #bfdbfe; padding-bottom: 10px; margin-bottom: 12px; }
      .logo { width: 48px; height: 48px; object-fit: contain; }
      .clinic { font-size: 18px; font-weight: 700; color: #0f397e; }
      .addr { font-size: 11px; color: #475569; }
      .doctor { font-size: 12px; color: #0f397e; margin-top: 4px; }
      h1 { font-size: 16px; margin: 8px 0 8px; color: #0f397e; }
      ul { margin: 12px 0; padding-left: 18px; }
      li { margin: 6px 0; }
      .foot { margin-top: 24px; font-size: 12px; color: #64748b; }
      .sig { margin-top: 36px; text-align: center; }
      .sig .line { border-top: 1px solid #0f397e; width: 60%; margin: 0 auto 4px; }
      .sig .sig-text { font-size: 12px; color: #0f397e; }
      .box { border: 1px solid #bfdbfe; border-radius: 8px; padding: 16px; }
    `;
    const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${r.titulo}</title><style>${css}</style></head><body>
      <div class="box">
        <div class="header">
          <img class="logo" src="${origin + clinicInfo.logoUrl}" alt="logo" onerror="this.style.display='none'" />
          <div>
            <div class="clinic">${clinicInfo.clinicName}</div>
            <div class="addr">${clinicInfo.address} · ${clinicInfo.phone}</div>
            <div class="doctor">${clinicInfo.doctorName} — ${clinicInfo.crm}</div>
          </div>
        </div>
        <h1>${r.titulo}</h1>
        <ul>${r.itens.map(it => `<li>${String(it).replace(/^•\s*/, '')}</li>`).join('')}</ul>
        <div class="foot">Emitido em ${new Date().toLocaleString('pt-BR')}</div>
        <div class="sig">
          <div class="line"></div>
          <div class="sig-text">${clinicInfo.doctorName} — ${clinicInfo.crm}</div>
        </div>
      </div>
      <script>window.print(); setTimeout(()=>window.close(), 300);</script>
    </body></html>`;
    doc.document.open();
    doc.document.write(html);
    doc.document.close();
  }

  // Autocomplete de medicamentos via backend
  useEffect(() => {
    const q = busca.trim();
    if (q.length < 1) { setSugestoes([]); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      const endpoints = [
        `http://127.0.0.1:3001/medicamentos/buscar?q=${encodeURIComponent(q)}`,
        `http://localhost:3001/medicamentos/buscar?q=${encodeURIComponent(q)}`,
      ];
      let found = [];
      for (const url of endpoints) {
        try {
          const r = await fetch(url, { signal: ctrl.signal });
          if (r.ok) { found = await r.json(); break; }
        } catch (err) { try { console.warn('autocomplete falhou:', err); } catch (_) {} }
      }
      setSugestoes(Array.isArray(found) ? found : []);
    }, 200);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [busca]);

  function adicionarSugestao(m) {
    const line = `• ${m.nome} ${m.apresentacao || ''} — ${m.via_administracao || ''}`.trim();
    setDisponiveis((prev) => {
      if (prev.includes(line)) return prev;
      return [line, ...prev];
    });
    setBusca('');
    setSugestoes([]);
    setSelIdx(-1);
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="px-6 pt-4 pb-3 mb-4">
        <div className="text-blue-800 font-bold text-lg">Receituário</div>
        <div className="text-gray-500 text-sm">Arraste as medicações disponíveis para uma das receitas.</div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {/* Coluna de Medicações disponíveis */}
        <div className="bg-white rounded-xl shadow border border-blue-100 p-4">
          <div className="text-blue-800 font-semibold mb-2">Medicações disponíveis</div>
          {/* Autocomplete */}
          <div className="mb-3">
            <input
              value={busca}
              onChange={(e) => { setBusca(e.target.value); setSelIdx(-1); }}
              onKeyDown={(e) => {
                if (sugestoes.length === 0) return;
                if (e.key === 'ArrowDown') { e.preventDefault(); setSelIdx((i) => Math.min(i + 1, sugestoes.length - 1)); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setSelIdx((i) => Math.max(i - 1, 0)); }
                else if (e.key === 'Enter' && selIdx >= 0) { e.preventDefault(); adicionarSugestao(sugestoes[selIdx]); }
              }}
              placeholder="Buscar medicamento..."
              className="w-full border border-blue-200 rounded px-3 py-2 text-sm"
            />
            {sugestoes.length > 0 && (
              <div className="mt-1 max-h-56 overflow-auto border border-blue-200 rounded bg-white shadow text-sm">
                {sugestoes.map((m, idx) => (
                  <button key={m.id}
                          className={`w-full text-left px-3 py-2 hover:bg-blue-50 ${selIdx===idx ? 'bg-blue-50' : ''}`}
                          onClick={() => adicionarSugestao(m)}
                  >
                    <div className="font-semibold text-blue-700">{m.nome}</div>
                    <div className="text-gray-600">{(m.apresentacao || '').trim()} {(m.dosagem ? `— ${m.dosagem}mg` : '')} {(m.via_administracao ? `— ${m.via_administracao}` : '')}</div>
                  </button>
                ))}
              </div>
            )}
          </div>
          {disponiveis.length === 0 ? (
            <div className="text-gray-400 text-sm">Sem medicações no último prontuário.</div>
          ) : (
            <div className="space-y-2">
              {disponiveis.map((l, idx) => (
                <div
                  key={idx}
                  className="border rounded p-2 text-sm bg-white hover:bg-blue-50 cursor-move"
                  draggable
                  onDragStart={(ev) => handleDragStart(ev, l)}
                  title="Arraste para uma receita"
                >
                  {l}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Coluna de Receitas (duas colunas em md:grid-cols-3 => 2/3) */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-blue-800 font-semibold">Receitas</div>
            <button onClick={handleCreateReceita} className="px-3 py-1 rounded bg-blue-600 text-white text-sm hover:bg-blue-700">Nova receita</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4 items-stretch">
            {receitas.map((r) => (
              <div key={r.id} className="bg-white rounded-xl shadow border border-blue-100 p-4 flex flex-col"
                   onDragOver={(e) => e.preventDefault()}
                   onDrop={(e) => handleDrop(e, r.id)}>
                <div className="flex items-center justify-between mb-2">
                  <input
                    className="font-semibold text-blue-700 bg-transparent outline-none border-b border-blue-200 focus:border-blue-500"
                    value={r.titulo}
                    onChange={(e) => setReceitas((prev) => prev.map((x) => x.id === r.id ? { ...x, titulo: e.target.value } : x))}
                  />
                  <div className="flex items-center gap-2">
                    <button className="text-xs px-2 py-1 rounded bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                            onClick={() => copiarParaArea(r.itens)} disabled={r.itens.length === 0}
                    >Copiar</button>
                    <button className="text-xs px-2 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
                            onClick={() => gerarPdf(r)}
                    >Gerar PDF</button>
                  </div>
                </div>
                <div className="min-h-[200px] flex-1 border border-dashed border-blue-200 rounded p-2">
                  {r.itens.length === 0 ? (
                    <div className="text-gray-400 text-sm">Arraste aqui…</div>
                  ) : (
                    <ul className="space-y-2">
                      {r.itens.map((it, idx) => (
                        <li key={idx} className="flex items-start justify-between gap-2 bg-blue-50 border border-blue-200 rounded px-2 py-1 text-sm">
                          <span className="whitespace-pre-wrap">{it}</span>
                          <button className="text-xs px-2 py-0.5 rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-100"
                                  onClick={() => handleRemoveItem(r.id, idx)}
                          >Remover</button>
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
    </div>
  );
}


