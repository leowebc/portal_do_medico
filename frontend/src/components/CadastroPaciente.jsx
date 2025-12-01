import React, { useState } from "react";

export default function CadastroPaciente() {
  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    data_nascimento: "",
    sexo: "",
    telefone: "",
    email: "",
    endereco: "",
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    // Aqui futuramente enviaremos para a API
    alert("Paciente salvo! (integração futura)");
  }

  function handleReset() {
    setForm({
      nome: "",
      cpf: "",
      data_nascimento: "",
      sexo: "",
      telefone: "",
      email: "",
      endereco: "",
    });
  }

  return (
    <div className="bg-white p-8 rounded-xl shadow max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold text-blue-700 mb-6">Cadastro de Paciente</h2>
      <form className="grid grid-cols-1 md:grid-cols-2 gap-4" onSubmit={handleSubmit}>
        <input name="nome" value={form.nome} onChange={handleChange} type="text" placeholder="Nome completo" className="input input-bordered w-full" required />
        <input name="cpf" value={form.cpf} onChange={handleChange} type="text" placeholder="CPF" className="input input-bordered w-full" required />
        <input name="data_nascimento" value={form.data_nascimento} onChange={handleChange} type="date" placeholder="Data de nascimento" className="input input-bordered w-full" required />
        <select name="sexo" value={form.sexo} onChange={handleChange} className="input input-bordered w-full" required>
          <option value="">Sexo</option>
          <option value="M">Masculino</option>
          <option value="F">Feminino</option>
          <option value="O">Outro</option>
        </select>
        <input name="telefone" value={form.telefone} onChange={handleChange} type="text" placeholder="Telefone" className="input input-bordered w-full" />
        <input name="email" value={form.email} onChange={handleChange} type="email" placeholder="E-mail" className="input input-bordered w-full" />
        <textarea name="endereco" value={form.endereco} onChange={handleChange} placeholder="Endereço" className="input input-bordered w-full md:col-span-2" rows={2} />
        <div className="md:col-span-2 flex justify-end gap-2 mt-2">
          <button type="button" className="btn btn-ghost" onClick={handleReset}>Limpar</button>
          <button type="submit" className="btn btn-primary">Salvar</button>
        </div>
      </form>
    </div>
  );
}
