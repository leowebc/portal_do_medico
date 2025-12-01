// Utilitário para gerar HTML imprimível (A4) para receitas/exames
// Sem dependências externas; usa window.print() no chamador

export function buildPrintHtml({
  title = 'Receituário',
  subtitle = '',
  clinicName = '🩺 Portal Médico MedicSys',
  logoUrl = '/logo.png',
  patient = {}, // { nome, id }
  dateISO = new Date().toISOString(),
  items = [], // array de strings ou {nome, dose, frequencia, observacoes}
  footerNote = 'Assinatura e carimbo do médico',
  doctorName = 'Dr(a). ____________________',
  doctorCRM = '______',
  clinicAddress = '',
  clinicPhone = '',
  clinicEmail = '',
  clinicWebsite = '',
  doctorSignatureUrl = '',
}) {
  const formatDate = (iso) => {
    try { return new Date(iso).toLocaleString('pt-BR'); } catch { return iso; }
  };

  const renderItems = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) {
      return '<div class="empty">—</div>';
    }
    return `
      <ol class="items">
        ${arr.map((it) => {
          if (typeof it === 'string') {
            return `<li>${escapeHtml(it)}</li>`;
          }
          const parts = [`<strong class="name">${escapeHtml(it?.nome || '')}</strong>`];
          if (it?.dose) parts.push(`<span class="muted">— ${escapeHtml(it.dose)}</span>`);
          if (it?.frequencia) parts.push(`<span class="muted"> — uso: ${escapeHtml(it.frequencia)}</span>`);
          const obs = it?.observacoes ? `<div class="obs">Obs.: ${escapeHtml(it.observacoes)}</div>` : '';
          return `<li>${parts.join('')}${obs}</li>`;
        }).join('')}
      </ol>
    `;
  };

  const contacts = [clinicAddress, clinicPhone, clinicEmail, clinicWebsite].filter(Boolean).join(' • ');

  const section = (via) => `
    <div class="doc">
      <header class="hdr">
        <div class="brand">
          <div class="logo"><img src="${logoUrl}" onerror="this.style.display='none'"/></div>
          <div class="clinic">
            <div class="name">${escapeHtml(clinicName)}</div>
            <div class="sub">${escapeHtml(subtitle)}</div>
          </div>
        </div>
        <div class="meta">
          <div><strong>Paciente:</strong> ${escapeHtml(patient?.nome || '—')}</div>
          <div><strong>Data:</strong> ${formatDate(dateISO)}</div>
          <div class="via">${via} via</div>
        </div>
      </header>
      ${contacts ? `<div class="contact">${escapeHtml(contacts)}</div>` : ''}
      <main>
        <h1>${escapeHtml(title)}</h1>
        ${renderItems(items)}
      </main>
      <footer>
        <div class="provider">
          <div class="doc-name">${escapeHtml(doctorName || '')}</div>
          <div class="doc-crm">CRM: ${escapeHtml(doctorCRM || '')}</div>
        </div>
        <div class="signature">
          ${doctorSignatureUrl ? `<div class="sigimg"><img src="${doctorSignatureUrl}" onerror="this.style.display='none'"/></div>` : ''}
          <div class="sign">${escapeHtml(footerNote)}</div>
        </div>
      </footer>
    </div>
  `;

  return `<!doctype html>
  <html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)} — ${escapeHtml(clinicName)}</title>
    <style>
      @page { size: A4; margin: 14mm; }
      * { box-sizing: border-box; }
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif; color: #0f172a; }
      .doc { page-break-inside: avoid; border: 1px solid #bfdbfe; border-left: 5px solid #3b82f6; border-radius: 12px; padding: 16px; margin-bottom: 16px; min-height: 134mm; display: flex; flex-direction: column; }
      .hdr { display: flex; justify-content: space-between; gap: 12px; border-bottom: 1px dashed #cbd5e1; padding-bottom: 8px; }
      .brand { display: flex; align-items: center; gap: 10px; }
      .logo img { width: 48px; height: 48px; object-fit: contain; }
      .clinic .name { font-weight: 700; color: #1e40af; }
      .clinic .sub { font-size: 12px; color: #475569; }
      .meta { text-align: right; font-size: 12px; color: #334155; }
      .meta .via { margin-top: 4px; font-weight: 600; color: #2563eb; }
      .contact { font-size: 11px; color: #475569; margin-top: 6px; }
      h1 { font-size: 16px; color: #1e40af; margin: 12px 0 6px; }
      main { flex: 1; }
      .items { margin: 0 0 0 18px; padding: 0; }
      .items li { margin-bottom: 8px; }
      .items .name { color: #0f172a; }
      .muted { color: #475569; }
      .obs { font-size: 12px; color: #334155; margin-top: 2px; }
      .empty { color: #94a3b8; }
      footer { margin-top: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
      .provider { font-size: 12px; color: #334155; }
      .provider .doc-name { font-weight: 600; }
      .signature { width: 55%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 6px; }
      .sigimg img { max-height: 44px; object-fit: contain; }
      .sign { width: 100%; border-top: 1px solid #94a3b8; text-align: center; padding-top: 6px; color: #334155; }
      .cut { border-top: 1px dashed #94a3b8; margin: 0; }
      @media print { .cut { margin: 0; } }
    </style>
  </head>
  <body>
    ${section('1ª')}
    <div class="cut"></div>
    ${section('2ª')}
    <script>window.onload = () => window.print();</script>
  </body>
  </html>`;
}

function escapeHtml (str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}


