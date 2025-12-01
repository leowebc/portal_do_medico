import React, { useEffect, useMemo, useRef, useState } from "react";
import { API_URLS, authenticatedFetch } from "../config/api";

function startOfWeek(d) {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // Monday=0
  date.setDate(date.getDate() - day);
  date.setHours(0,0,0,0);
  return date;
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0,0,0,0);
  return x;
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function formatDateISO(d) {
  const x = new Date(d);
  return x.toISOString();
}

function fmtTime(h, m) {
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
}

const HOURS = Array.from({ length: (18 - 8) * 2 + 1 }, (_, i) => {
  const total = 8 * 60 + i * 30; // 08:00 to 18:00 step 30m
  const h = Math.floor(total / 60);
  const m = total % 60;
  return { h, m, label: fmtTime(h, m) };
});

export default function AgendaPage() {
  const [current, setCurrent] = useState(() => new Date());
  const [view, setView] = useState('week'); // 'day' | 'week' | 'month'
  const [events, setEvents] = useState(() => {
    try { return JSON.parse(localStorage.getItem('agenda_events') || '[]'); } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem('agenda_events', JSON.stringify(events)); } catch {}
  }, [events]);

  const days = useMemo(() => {
    if (view === 'week') {
      const start = startOfWeek(current);
      return Array.from({ length: 7 }, (_, i) => addDays(start, i));
    }
    if (view === 'day') {
      return [startOfDay(current)];
    }
    // month view: 6 weeks grid starting at Monday of week containing 1st
    const first = new Date(current.getFullYear(), current.getMonth(), 1);
    const start = startOfWeek(first);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [current, view]);

  const [modal, setModal] = useState({ open: false, dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' });
  const [patientQuery, setPatientQuery] = useState('');
  const [patientResults, setPatientResults] = useState([]);
  const debounceRef = useRef(null);

  // Lista de médicos
  const [doctors, setDoctors] = useState([]);
  const [doctorFilter, setDoctorFilter] = useState('');
  useEffect(() => {
    (async () => {
      try {
        const url = `${API_URLS.MEDICOS}?t=${Date.now()}`;
        const res = await authenticatedFetch(url);
        const data = await res.json();
        const arr = Array.isArray(data?.medicos) ? data.medicos : (Array.isArray(data) ? data : []);
        setDoctors(arr.map(m => ({ id: m.id, nome: m.nome })));
      } catch {
        setDoctors([]);
      }
    })();
  }, []);

  // Modal de edição de evento
  const [edit, setEdit] = useState({ open: false, id: '', dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' });
  const openEdit = (ev) => {
    const start = new Date(ev.startISO);
    const dur = Math.max(5, Math.round((new Date(ev.endISO) - start) / 60000));
    setEdit({
      open: true,
      id: ev.id,
      dateISO: start.toISOString(),
      durationMin: dur,
      patientId: ev.patientId || '',
      patientName: ev.patientName || '',
      doctorId: ev.doctorId || '',
      doctorName: ev.doctorName || '',
      notes: ev.notes || ''
    });
  };
  const saveEdit = () => {
    const start = new Date(edit.dateISO);
    const end = new Date(start.getTime() + edit.durationMin * 60000);
    const conflict = events.some(ev => {
      if (ev.id === edit.id) return false;
      if (!ev.doctorId || String(ev.doctorId) !== String(edit.doctorId)) return false;
      const a1 = new Date(ev.startISO).getTime();
      const a2 = new Date(ev.endISO).getTime();
      const b1 = start.getTime();
      const b2 = end.getTime();
      return Math.max(a1, b1) < Math.min(a2, b2);
    });
    if (conflict) {
      alert('Conflito: já existe agendamento para este médico nesse horário.');
      return;
    }
    setEvents(prev => prev.map(e => {
      if (e.id !== edit.id) return e;
      return {
        ...e,
        startISO: start.toISOString(),
        endISO: end.toISOString(),
        patientId: edit.patientId || null,
        patientName: edit.patientName || '',
        doctorId: edit.doctorId || '',
        doctorName: edit.doctorName || '',
        notes: edit.notes || ''
      };
    }));
    setEdit({ open: false, id: '', dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' });
  };
  const deleteEdit = () => {
    setEvents(prev => prev.filter(e => e.id !== edit.id));
    setEdit({ open: false, id: '', dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' });
  };

  const openNew = (date, h, m) => {
    const dt = new Date(date);
    dt.setHours(h, m, 0, 0);
    setModal({ open: true, dateISO: dt.toISOString(), durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' });
    setPatientQuery('');
    setPatientResults([]);
  };

  const saveAppointment = () => {
    if (!modal.dateISO) return;
    if (!modal.doctorId) return;
    const start = new Date(modal.dateISO);
    const end = new Date(start.getTime() + modal.durationMin * 60000);
    // Conflito por médico
    const conflict = events.some(ev => {
      if (!ev.doctorId || String(ev.doctorId) !== String(modal.doctorId)) return false;
      const a1 = new Date(ev.startISO).getTime();
      const a2 = new Date(ev.endISO).getTime();
      const b1 = start.getTime();
      const b2 = end.getTime();
      return Math.max(a1, b1) < Math.min(a2, b2);
    });
    if (conflict) {
      alert('Conflito: já existe agendamento para este médico nesse horário.');
      return;
    }
    setEvents(prev => [
      ...prev,
      {
        id: 'ev_' + Math.random().toString(36).slice(2),
        startISO: start.toISOString(),
        endISO: end.toISOString(),
        patientId: modal.patientId || null,
        patientName: modal.patientName || '',
        doctorId: modal.doctorId,
        doctorName: modal.doctorName,
        notes: modal.notes || '',
        createdAt: new Date().toISOString(),
      }
    ]);
    setModal({ open: false, dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' });
  };

  const eventsByDay = useMemo(() => {
    const map = new Map();
    days.forEach((_, idx) => map.set(idx, []));
    const base = days[0] ? startOfDay(days[0]) : startOfDay(new Date());
    events.forEach(ev => {
      const d = startOfDay(new Date(ev.startISO));
      const idx = Math.floor((d - base) / (24*60*60*1000));
      if (idx >= 0 && idx < days.length) map.get(idx).push(ev);
    });
    return map;
  }, [events, days]);

  const onSearchPatients = (q) => {
    setPatientQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      if (!q || q.length < 2) { setPatientResults([]); return; }
      try {
        const url = `${API_URLS.PACIENTES}?q=${encodeURIComponent(q)}&t=${Date.now()}`;
        const res = await authenticatedFetch(url);
        const data = await res.json();
        const arr = Array.isArray(data?.pacientes) ? data.pacientes : (Array.isArray(data) ? data : []);
        setPatientResults(arr.map(p => ({ id: p.id, nome: p.nome })));
      } catch {
        setPatientResults([]);
      }
    }, 300);
  };

  const viewLabel = useMemo(() => {
    if (view === 'day') {
      const d = days[0];
      return d ? d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
    }
    if (view === 'week') {
      const a = days[0];
      const b = days[6];
      return a && b ? `${a.toLocaleDateString('pt-BR')} – ${b.toLocaleDateString('pt-BR')}` : '';
    }
    const any = days[15] || new Date();
    return any.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }, [days, view]);

  const goPrev = () => {
    setCurrent(d => {
      if (view === 'day') return addDays(d, -1);
      if (view === 'week') return addDays(d, -7);
      const m = new Date(d); m.setMonth(m.getMonth() - 1); return m;
    });
  };
  const goNext = () => {
    setCurrent(d => {
      if (view === 'day') return addDays(d, 1);
      if (view === 'week') return addDays(d, 7);
      const m = new Date(d); m.setMonth(m.getMonth() + 1); return m;
    });
  };
  const goToday = () => setCurrent(new Date());

  return (
    <div className="px-4 py-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={goPrev}>Semana -</button>
          <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={goToday}>Hoje</button>
          <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={goNext}>Semana +</button>
          <div className="ml-3 text-sm font-semibold text-blue-800">{viewLabel}</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm text-blue-700 hidden md:block">Clique em um horário para agendar</div>
          <div className="inline-flex rounded border border-blue-200 overflow-hidden">
            <button className={`px-2 py-1 text-xs ${view==='day'?'bg-blue-50 text-blue-800':'bg-white text-blue-700'} hover:bg-blue-50`} onClick={()=>setView('day')}>Dia</button>
            <button className={`px-2 py-1 text-xs ${view==='week'?'bg-blue-50 text-blue-800':'bg-white text-blue-700'} hover:bg-blue-50`} onClick={()=>setView('week')}>Semana</button>
            <button className={`px-2 py-1 text-xs ${view==='month'?'bg-blue-50 text-blue-800':'bg-white text-blue-700'} hover:bg-blue-50`} onClick={()=>setView('month')}>Mês</button>
          </div>
          <select className="select select-bordered select-xs ml-2" value={doctorFilter} onChange={(e)=>setDoctorFilter(e.target.value)}>
            <option value="">Todos os médicos</option>
            {doctors.map(d => (<option key={d.id} value={d.id}>{d.nome}</option>))}
          </select>
        </div>
      </div>

      {view !== 'month' ? (
        <div className="bg-white rounded-xl shadow border border-blue-200 overflow-hidden">
          <div className={`grid ${view==='week' ? 'grid-cols-8' : 'grid-cols-2'} border-b border-blue-100 bg-blue-50`}>
            <div className="p-2 text-xs text-blue-700">Horários</div>
            {days.map((d, i) => (
              <div key={i} className="p-2 text-xs font-semibold text-blue-800 border-l border-blue-100">
                {d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}
              </div>
            ))}
          </div>
          <div className={`grid ${view==='week' ? 'grid-cols-8' : 'grid-cols-2'}`}>
            <div className="border-r border-blue-100">
              {HOURS.map((t, idx) => (
                <div key={idx} className="h-12 border-b border-dashed border-blue-100 text-[11px] text-blue-700 flex items-center justify-end pr-2">
                  {t.label}
                </div>
              ))}
            </div>
            {days.map((d, di) => (
              <div key={di} className="border-l border-blue-100">
                {HOURS.map((t, ti) => (
                  <div
                    key={ti}
                    className="h-12 border-b border-dashed border-blue-100 hover:bg-blue-50/40 cursor-pointer"
                    onClick={() => openNew(d, t.h, t.m)}
                  >
                    <div className="h-full w-full relative">
                      {eventsByDay.get(di).filter(ev => {
                        const sd = new Date(ev.startISO); return sd.getHours() === t.h && sd.getMinutes() === t.m;
                      }).filter(ev => !doctorFilter || String(ev.doctorId) === String(doctorFilter)).map(ev => (
                        <div key={ev.id} className="absolute inset-1 bg-blue-100 border border-blue-300 rounded p-1 text-[11px] text-blue-900 overflow-hidden" onClick={(e)=>{ e.stopPropagation(); openEdit(ev); }}>
                          <div className="font-semibold truncate">{ev.patientName || 'Consulta'}</div>
                          {ev.doctorName ? (<div className="truncate text-blue-800/80">{ev.doctorName}</div>) : null}
                          <div className="truncate">{new Date(ev.startISO).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} - {new Date(ev.endISO).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow border border-blue-200 overflow-hidden">
          <div className="grid grid-cols-7 border-b border-blue-100 bg-blue-50">
            {["Seg","Ter","Qua","Qui","Sex","Sáb","Dom"].map((w, i) => (
              <div key={i} className="p-2 text-xs font-semibold text-blue-800 border-l first:border-l-0 border-blue-100">{w}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((d, idx) => {
              const inMonth = d.getMonth() === current.getMonth();
              const dayIdxEvents = eventsByDay.get(idx) || [];
              return (
                <div key={idx} className={`min-h-[110px] border-l border-b border-blue-100 p-2 ${inMonth ? 'bg-white' : 'bg-blue-50/40'}`} onClick={() => openNew(d, 8, 0)}>
                  <div className={`text-[11px] mb-1 ${inMonth ? 'text-blue-800' : 'text-blue-400'}`}>{d.getDate()}</div>
                  <div className="space-y-1">
                    {dayIdxEvents.filter(ev => !doctorFilter || String(ev.doctorId) === String(doctorFilter)).slice(0,3).map(ev => (
                      <div key={ev.id} className="text-[11px] px-1 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-800 truncate" onClick={(e)=>{ e.stopPropagation(); openEdit(ev); }}>
                        {new Date(ev.startISO).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} • {ev.patientName || 'Consulta'}{ev.doctorName ? ` — ${ev.doctorName}` : ''}
                      </div>
                    ))}
                    {dayIdxEvents.filter(ev => !doctorFilter || String(ev.doctorId) === String(doctorFilter)).length > 3 ? (
                      <div className="text-[10px] text-blue-600">+{dayIdxEvents.filter(ev => !doctorFilter || String(ev.doctorId) === String(doctorFilter)).length - 3} mais</div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {edit.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setEdit({ open: false, id: '', dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' })}></div>
          <div className="relative bg-white w-full max-w-md mx-4 rounded-xl shadow-xl border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
            <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center justify-between">
              <h4 className="text-base font-bold text-blue-800">Editar agendamento</h4>
              <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={() => setEdit({ open: false, id: '', dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' })}>Fechar</button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs text-gray-600">Médico</label>
                <select className="select select-bordered w-full select-sm" value={edit.doctorId} onChange={(e)=>{
                  const id = e.target.value; const found = doctors.find(d => String(d.id) === String(id));
                  setEdit(v => ({ ...v, doctorId: id, doctorName: found?.nome || '' }));
                }}>
                  <option value="">Selecione o médico</option>
                  {doctors.map(d => (<option key={d.id} value={d.id}>{d.nome}</option>))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600">Data</label>
                  <input type="date" className="input input-bordered w-full input-sm" value={edit.dateISO ? new Date(edit.dateISO).toISOString().slice(0,10) : ''} onChange={(e)=>{
                    const dt = new Date(edit.dateISO || new Date());
                    const [y,m,d] = e.target.value.split('-').map(Number);
                    dt.setFullYear(y, m-1, d);
                    setEdit(v => ({ ...v, dateISO: formatDateISO(dt) }));
                  }} />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Hora</label>
                  <input type="time" className="input input-bordered w-full input-sm" value={edit.dateISO ? new Date(edit.dateISO).toTimeString().slice(0,5) : ''} onChange={(e)=>{
                    const dt = new Date(edit.dateISO || new Date());
                    const [hh,mm] = e.target.value.split(':').map(Number);
                    dt.setHours(hh, mm, 0, 0);
                    setEdit(v => ({ ...v, dateISO: formatDateISO(dt) }));
                  }} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600">Duração (min)</label>
                  <input type="number" className="input input-bordered w-full input-sm" min={10} step={5} value={edit.durationMin} onChange={(e)=>setEdit(v=>({ ...v, durationMin: Number(e.target.value || 30) }))} />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Paciente</label>
                  <input className="input input-bordered w-full input-sm" value={edit.patientName} onChange={(e)=>setEdit(v=>({ ...v, patientName: e.target.value }))} />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600">Observações</label>
                <textarea className="textarea textarea-bordered w-full" rows={3} value={edit.notes} onChange={(e)=>setEdit(v=>({ ...v, notes: e.target.value }))}></textarea>
              </div>
            </div>
            <div className="p-3 border-t border-blue-100 flex justify-between gap-2">
              <button className="px-3 py-1 text-sm rounded bg-white text-red-700 border border-red-200 hover:bg-red-50" onClick={deleteEdit}>Excluir</button>
              <div className="flex gap-2">
                <button className="px-3 py-1 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={() => setEdit({ open: false, id: '', dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' })}>Cancelar</button>
                <button className="px-3 py-1 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" onClick={saveEdit}>Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModal({ open: false, dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' })}></div>
          <div className="relative bg-white w-full max-w-md mx-4 rounded-xl shadow-xl border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
            <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl flex items-center justify-between">
              <h4 className="text-base font-bold text-blue-800">Novo agendamento</h4>
              <button className="px-2 py-1 text-xs rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={() => setModal({ open: false, dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' })}>Fechar</button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs text-gray-600">Médico (obrigatório)</label>
                <select className="select select-bordered w-full select-sm" value={modal.doctorId} onChange={(e)=>{
                  const id = e.target.value;
                  const found = doctors.find(d => String(d.id) === String(id));
                  setModal(v => ({ ...v, doctorId: id, doctorName: found?.nome || '' }));
                }}>
                  <option value="">Selecione o médico</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>{d.nome}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-600">Data</label>
                  <input type="date" className="input input-bordered w-full input-sm" value={modal.dateISO ? new Date(modal.dateISO).toISOString().slice(0,10) : ''} onChange={(e)=>{
                    const dt = new Date(modal.dateISO || new Date());
                    const [y,m,d] = e.target.value.split('-').map(Number);
                    dt.setFullYear(y, m-1, d);
                    setModal(v => ({ ...v, dateISO: formatDateISO(dt) }));
                  }} />
                </div>
                <div>
                  <label className="text-xs text-gray-600">Hora</label>
                  <input type="time" className="input input-bordered w-full input-sm" value={modal.dateISO ? new Date(modal.dateISO).toTimeString().slice(0,5) : ''} onChange={(e)=>{
                    const dt = new Date(modal.dateISO || new Date());
                    const [hh,mm] = e.target.value.split(':').map(Number);
                    dt.setHours(hh, mm, 0, 0);
                    setModal(v => ({ ...v, dateISO: formatDateISO(dt) }));
                  }} />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-600">Duração (min)</label>
                <input type="number" className="input input-bordered w-full input-sm" min={10} step={5} value={modal.durationMin} onChange={(e)=>setModal(v=>({ ...v, durationMin: Number(e.target.value || 30) }))} />
              </div>
              <div>
                <label className="text-xs text-gray-600">Paciente (autocomplete)</label>
                <input className="input input-bordered w-full input-sm" placeholder="Digite 2+ letras" value={patientQuery} onChange={(e)=>onSearchPatients(e.target.value)} />
                {patientResults.length > 0 && (
                  <div className="mt-1 border border-blue-200 rounded-lg bg-white max-h-40 overflow-auto">
                    {patientResults.map(p => (
                      <div key={p.id} className="px-2 py-1 text-sm text-blue-800 hover:bg-blue-50 cursor-pointer" onClick={()=>{ setModal(v=>({ ...v, patientId: p.id, patientName: p.nome })); setPatientQuery(p.nome); setPatientResults([]); }}>
                        {p.nome}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="text-xs text-gray-600">Observações</label>
                <textarea className="textarea textarea-bordered w-full" rows={3} value={modal.notes} onChange={(e)=>setModal(v=>({ ...v, notes: e.target.value }))}></textarea>
              </div>
            </div>
            <div className="p-3 border-t border-blue-100 flex justify-end gap-2">
              <button className="px-3 py-1 text-sm rounded bg-white text-blue-700 border border-blue-200 hover:bg-blue-50" onClick={()=>setModal({ open: false, dateISO: '', durationMin: 30, patientId: '', patientName: '', doctorId: '', doctorName: '', notes: '' })}>Cancelar</button>
              <button className={`px-3 py-1 text-sm rounded ${!modal.doctorId ? 'bg-blue-600/50 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'} text-white`} disabled={!modal.doctorId} onClick={saveAppointment}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


