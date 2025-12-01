import React, { useState } from 'react';
import ReactApexChart from 'react-apexcharts';

const cardStyle = {
  background: '#fff',
  borderRadius: 16,
  boxShadow: '0 2px 12px 0 rgba(25, 118, 210, 0.06)',
  padding: 16,
  margin: '0 8px 0 8px', // sem margem superior
  flex: 1,
  minWidth: 320,
  minHeight: 340,
  display: 'flex',
  flexDirection: 'column',
};

const rowStyle = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 24,
  justifyContent: 'space-between',
  marginTop: 0, // sem margem extra
};

export default function PainelDashboard() {
  // Filtros globais
  const [periodo, setPeriodo] = useState('2024');
  const [especialidade, setEspecialidade] = useState('Todas');
  const [tipoMedicamento, setTipoMedicamento] = useState('Todos');

  // Dados mockados
  const medicamentosMaisPrescritos = {
    options: {
      chart: { id: 'medicamentos-bar' },
      xaxis: { categories: ['Dipirona', 'Amoxicilina', 'Omeprazol', 'Paracetamol', 'Ibuprofeno'] },
      colors: ['#1976D2'],
    },
    series: [{ name: 'Qtd', data: [16, 12, 7, 5, 3] }],
  };

  const pacientesPorEspecialidade = {
    options: {
      labels: ['Cardiologia', 'Clínico Geral', 'Dermatologia', 'Ortopedia', 'Pediatria'],
      colors: ['#1E90FF', '#FF3366', '#FFB800', '#00D97E', '#7C3AED'], // cores vibrantes
      legend: { position: 'bottom' },
      dataLabels: {
        enabled: true,
        style: {
          fontSize: '16px',
          fontWeight: 'bold',
          colors: ['#fff']
        },
        dropShadow: {
          enabled: true,
          top: 2,
          left: 2,
          blur: 2,
          color: '#000',
          opacity: 0.35
        }
      },
      stroke: {
        show: true,
        width: 3,
        colors: ['#fff'] // borda branca entre as fatias
      },
      fill: {
        type: 'gradient',
      },
      tooltip: {
        enabled: true,
        y: {
          formatter: val => `${val} pacientes`
        }
      }
    },
    series: [8, 14, 3, 4, 6],
  };

  const pacientesPorMedicamento = {
    options: {
      chart: { id: 'pacientes-medicamento' },
      xaxis: { categories: ['Normal', 'Tarja Preta'] },
      colors: ['#1976D2', '#FF6384'],
    },
    series: [{ name: 'Pacientes', data: [22, 5] }],
  };

  const assiduidadePacientes = {
    options: {
      chart: { id: 'assiduidade-linha' },
      xaxis: { categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'] },
      colors: ['#1976D2'],
    },
    series: [{ name: 'Consultas', data: [5, 8, 6, 10, 7, 9] }],
  };

  return (
    <div style={{ padding: '0 24px 16px 24px' }}> {/* padding superior zero */}
      <h2 style={{ color: '#1976D2', fontWeight: 700, margin: '0 0 12px 0' }}>Dashboard</h2>
      <div style={rowStyle}>
        {/* Card 1: Medicamentos Mais Prescritos */}
        <div style={cardStyle}>
          <div style={{ marginBottom: 12, fontWeight: 600, color: '#1976D2' }}>Medicamentos Mais Prescritos</div>
          <div style={{ marginBottom: 12 }}>
            <label>Período: </label>
            <select value={periodo} onChange={e => setPeriodo(e.target.value)}>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
            <label style={{ marginLeft: 12 }}>Tipo: </label>
            <select value={tipoMedicamento} onChange={e => setTipoMedicamento(e.target.value)}>
              <option value="Todos">Todos</option>
              <option value="Normal">Normal</option>
              <option value="Tarja Preta">Tarja Preta</option>
            </select>
          </div>
          <ReactApexChart options={medicamentosMaisPrescritos.options} series={medicamentosMaisPrescritos.series} type="bar" height={220} />
        </div>
        {/* Card 2: Pacientes por Especialidade */}
        <div style={cardStyle}>
          <div style={{ marginBottom: 12, fontWeight: 600, color: '#1976D2' }}>Pacientes por Especialidade</div>
          <div style={{ marginBottom: 12 }}>
            <label>Período: </label>
            <select value={periodo} onChange={e => setPeriodo(e.target.value)}>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>
          <ReactApexChart options={pacientesPorEspecialidade.options} series={pacientesPorEspecialidade.series} type="pie" height={220} />
        </div>
      </div>
      <div style={rowStyle}>
        {/* Card 3: Pacientes por Medicamento */}
        <div style={cardStyle}>
          <div style={{ marginBottom: 12, fontWeight: 600, color: '#1976D2' }}>Pacientes por Medicamento</div>
          <div style={{ marginBottom: 12 }}>
            <label>Tipo: </label>
            <select value={tipoMedicamento} onChange={e => setTipoMedicamento(e.target.value)}>
              <option value="Todos">Todos</option>
              <option value="Normal">Normal</option>
              <option value="Tarja Preta">Tarja Preta</option>
            </select>
          </div>
          <ReactApexChart options={pacientesPorMedicamento.options} series={pacientesPorMedicamento.series} type="bar" height={220} />
        </div>
        {/* Card 4: Assiduidade dos Pacientes */}
        <div style={cardStyle}>
          <div style={{ marginBottom: 12, fontWeight: 600, color: '#1976D2' }}>Assiduidade dos Pacientes</div>
          <div style={{ marginBottom: 12 }}>
            <label>Período: </label>
            <select value={periodo} onChange={e => setPeriodo(e.target.value)}>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
            <label style={{ marginLeft: 12 }}>Especialidade: </label>
            <select value={especialidade} onChange={e => setEspecialidade(e.target.value)}>
              <option value="Todas">Todas</option>
              <option value="Cardiologia">Cardiologia</option>
              <option value="Clínico Geral">Clínico Geral</option>
              <option value="Dermatologia">Dermatologia</option>
              <option value="Ortopedia">Ortopedia</option>
              <option value="Pediatria">Pediatria</option>
            </select>
          </div>
          <ReactApexChart options={assiduidadePacientes.options} series={assiduidadePacientes.series} type="line" height={220} />
        </div>
      </div>
    </div>
  );
} 