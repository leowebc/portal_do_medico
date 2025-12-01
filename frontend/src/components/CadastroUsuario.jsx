import React, { useState } from "react";
import { API_URLS, authenticatedFetch } from "../config/api";

export default function CadastroUsuario() {
  const [form, setForm] = useState({ nome: "", email: "", senha: "", tipo: "" });
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setSucesso("");
    setLoading(true);
    try {
      const res = await authenticatedFetch(API_URLS.USUARIOS, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) {
        setErro(data.error || "Erro ao cadastrar usuário");
      } else {
        setSucesso("Usuário cadastrado com sucesso!");
        setForm({ nome: "", email: "", senha: "", tipo: "" });
      }
    } catch (err) {
      setErro("Erro de conexão com o servidor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto mt-6">
      <div className="bg-white rounded-xl shadow border border-blue-200" style={{borderLeftWidth: 4, borderLeftColor: '#3b82f6'}}>
        <div className="p-4 border-b border-blue-200 bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-xl">
          <h2 className="text-lg font-bold text-blue-800">Cadastro de Usuário</h2>
          <p className="text-xs text-blue-700/80">Crie contas para acesso ao Portal Médico</p>
        </div>
        <form className="p-4 grid grid-cols-1 gap-3" onSubmit={handleSubmit}>
          <div>
            <label className="text-xs text-gray-600">Nome completo</label>
            <input name="nome" value={form.nome} onChange={handleChange} type="text" placeholder="Nome completo" className="input input-bordered w-full input-sm" required />
          </div>
          <div>
            <label className="text-xs text-gray-600">E-mail</label>
            <input name="email" value={form.email} onChange={handleChange} type="email" placeholder="nome@dominio.com" className="input input-bordered w-full input-sm" required />
          </div>
          <div>
            <label className="text-xs text-gray-600">Senha</label>
            <input name="senha" value={form.senha} onChange={handleChange} type="password" placeholder="••••••••" className="input input-bordered w-full input-sm" required />
          </div>
          <div>
            <label className="text-xs text-gray-600">Tipo de usuário</label>
            <select name="tipo" value={form.tipo} onChange={handleChange} className="select select-bordered w-full select-sm" required>
          <option value="">Tipo de usuário</option>
          <option value="admin">Administrador</option>
          <option value="medico">Médico</option>
          <option value="recepcionista">Recepcionista</option>
        </select>
          </div>
          {erro && <div className="text-red-700 bg-red-50 border border-red-200 rounded p-2 text-xs">{erro}</div>}
          {sucesso && <div className="text-green-700 bg-green-50 border border-green-200 rounded p-2 text-xs">{sucesso}</div>}
          <div className="flex justify-end">
            <button type="submit" className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white hover:bg-blue-700" disabled={loading}>
              {loading ? "Salvando..." : "Cadastrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}