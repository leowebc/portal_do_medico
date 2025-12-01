import { API_URLS, authenticatedFetch as fetchAPI } from '../config/api';

const BASE_URL = API_URLS.CONSULTAS;

export async function criarConsultaMedica(pacienteId, tipo = 1) {
  console.log('criarConsultaMedica chamado', { BASE_URL, pacienteId, tipo });
  const payload = { paciente_id: pacienteId, tipo };
  console.log('Payload:', payload);
  
  const res = await fetchAPI(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  console.log('Resposta do servidor:', { status: res.status, ok: res.ok });
  const data = await res.json().catch((err) => {
    console.error('Erro ao parsear JSON da resposta:', err);
    return {};
  });
  
  if (!res.ok) {
    const message = data.detail || data.message || 'Erro ao registrar consulta';
    console.error('Erro na resposta:', { status: res.status, data });
    throw new Error(message);
  }
  
  console.log('Consulta criada com sucesso:', data);
  return data;
}

