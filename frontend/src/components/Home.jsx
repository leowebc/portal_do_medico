import React from "react";

const DoctorIllustration = () => (
  <svg width="260" height="220" viewBox="0 0 260 220" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Corpo */}
    <ellipse cx="130" cy="180" rx="60" ry="20" fill="#E6F0FA" />
    <rect x="110" y="90" width="40" height="60" rx="15" fill="#1976D2" />
    {/* Cabeça */}
    <circle cx="130" cy="70" r="22" fill="#90CAF9" />
    {/* Rosto */}
    <ellipse cx="130" cy="75" rx="10" ry="8" fill="#fff" />
    {/* Braço esquerdo */}
    <rect x="90" y="110" width="20" height="10" rx="5" fill="#1976D2" transform="rotate(-20 90 110)" />
    {/* Braço direito */}
    <rect x="150" y="110" width="20" height="10" rx="5" fill="#1976D2" transform="rotate(20 150 110)" />
    {/* Perna esquerda */}
    <rect x="115" y="150" width="10" height="30" rx="5" fill="#1565C0" />
    {/* Perna direita */}
    <rect x="135" y="150" width="10" height="30" rx="5" fill="#1565C0" />
    {/* Estetoscópio */}
    <ellipse cx="130" cy="100" rx="12" ry="6" fill="#fff" stroke="#1976D2" strokeWidth="2" />
    <rect x="127" y="105" width="6" height="10" rx="3" fill="#1976D2" />
  </svg>
);

const Home = () => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '70vh', gap: '3rem' }}>
      <div style={{ background: '#fff', boxShadow: '0 4px 24px 0 rgba(25, 118, 210, 0.10)', borderRadius: '18px', padding: '2.5rem 2.5rem 2rem 2.5rem', maxWidth: 440, border: '1.5px solid #E3EAF5' }}>
        <h1 style={{ fontSize: '2.5rem', color: '#1976D2', fontWeight: 700, marginBottom: '1.2rem', textAlign: 'center', letterSpacing: '0.5px' }}>Bem-vindo ao Portal Médico</h1>
        <p style={{ fontSize: '1.2rem', color: '#333', marginTop: '0.5rem', textAlign: 'center' }}>
          Acesse informações, gerencie pacientes e utilize ferramentas exclusivas para facilitar o seu dia a dia na área da saúde.
        </p>
      </div>
      <DoctorIllustration />
    </div>
  );
};

export default Home; 