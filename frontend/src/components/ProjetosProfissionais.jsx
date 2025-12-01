import React from "react";
import ProjetoCard from "./ProjetoCard";

export default function ProjetosProfissionais() {
  const projetos = [
    // Exemplo; substitua pelos seus projetos reais
    {
      title: "Sistema Clínico",
      logoSrc: "/medico.png",
      url: "https://example.com/clinico",
      gitUrl: "https://github.com/usuario/sistema-clinico",
      description: "Gestão de pacientes e médicos (React + Node).",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Projetos Profissionais</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projetos.map((p, idx) => (
          <ProjetoCard key={idx} {...p} />
        ))}
      </div>
    </div>
  );
}





