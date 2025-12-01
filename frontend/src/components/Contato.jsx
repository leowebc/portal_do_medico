import React, { useState } from "react";

export default function Contato() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    // Aqui poderíamos enviar para um endpoint futuro
    alert("Mensagem enviada! Obrigado por entrar em contato.");
    setNome("");
    setEmail("");
    setMensagem("");
  }

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Entre em Contato</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
          <input className="input input-bordered w-full" value={nome} onChange={e => setNome(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input type="email" className="input input-bordered w-full" value={email} onChange={e => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem</label>
          <textarea className="textarea textarea-bordered w-full" rows={5} value={mensagem} onChange={e => setMensagem(e.target.value)} required />
        </div>
        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary">Enviar</button>
        </div>
      </form>
    </div>
  );
}





