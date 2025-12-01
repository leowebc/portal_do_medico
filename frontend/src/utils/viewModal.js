// Helper to show a standardized blue/white info modal using SweetAlert2
// Usage: showViewModal(MySwal, { title: 'Detalhes', html: '<div>...</div>', width: '600px' })

export function showViewModal(MySwal, { title = '', html = '', width = '600px' } = {}) {
  const wrappedHtml = `
    <div style="position:relative;border:1px solid #bfdbfe;border-radius:12px;padding:16px;background:#ffffff;box-shadow:0 6px 18px rgba(30,58,138,.12)">
      <span style="position:absolute;left:-4px;top:6px;bottom:6px;width:4px;border-radius:9999px;background:linear-gradient(180deg,#60a5fa 0%, #2563eb 100%);"></span>
      <div style=\"max-width:600px;margin:0 auto;text-align:left;\">${html}</div>
    </div>
  `;
  return MySwal.fire({
    title,
    html: wrappedHtml,
    width,
    showCloseButton: true,
    showConfirmButton: false,
    focusConfirm: false,
    background: '#ffffff',
    customClass: {
      popup: 'rounded-xl',
      title: 'text-blue-800 font-bold text-lg',
      htmlContainer: 'text-blue-900 text-sm',
      closeButton: 'text-blue-600 hover:text-blue-700'
    }
  });
}


