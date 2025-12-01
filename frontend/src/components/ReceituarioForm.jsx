import React, { useState } from "react";

const MODOS = [
  { value: "oral", label: "Oral" },
  { value: "nasal", label: "Nasal" },
  { value: "injetavel", label: "Injetável" },
];

export default function ReceituarioForm({ onSubmit }) {
  const [itens, setItens] = useState([
    { modo: "oral", nome: "", mg: "", quantidade: "", uso: "" },
  ]);
  const [orientacoes, setOrientacoes] = useState("");

  function handleItemChange(index, field, value) {
    setItens((prev) => prev.map((it, i) => (i === index ? { ...it, [field]: value } : it)));
  }

  function addItem() {
    setItens((prev) => [...prev, { modo: "oral", nome: "", mg: "", quantidade: "", uso: "" }]);
  }

  function removeItem(index) {
    setItens((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const medicamentos = itens
      .filter((it) => it.nome.trim())
      .map((it) => {
        const partes = [];
        if (it.nome) partes.push(it.nome.trim());
        if (it.mg) partes.push(`${it.mg}mg`);
        if (it.quantidade) partes.push(`${it.quantidade} cp`);
        if (it.uso) partes.push(`uso: ${it.uso}`);
        if (it.modo) partes.push(`(${MODOS.find((m) => m.value === it.modo)?.label || it.modo})`);
        return partes.join(" — ");
      });
    if (medicamentos.length === 0) return;
    const rx = {
      id: `RX-${Date.now().toString().slice(-6)}`,
      dataISO: new Date().toISOString().slice(0, 10),
      medicamentos,
      orientacoes: orientacoes || "",
    };
    onSubmit && onSubmit(rx);
    // reset
    setItens([{ modo: "oral", nome: "", mg: "", quantidade: "", uso: "" }]);
    setOrientacoes("");
  }

  return (
    <div className="bg-white rounded-xl shadow overflow-hidden">
      <div className="w-full bg-gradient-to-r from-blue-700 to-blue-800 py-4 px-6 text-white font-semibold flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-lg">Novo Receituário</span>
        </div>
        <button 
          className="btn btn-sm bg-white text-blue-700 hover:bg-blue-50 border-0 shadow-md hover:shadow-lg transition-all duration-300" 
          onClick={addItem} 
          type="button"
        >
          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Adicionar Medicamento
        </button>
      </div>
      <form className="p-4 space-y-4" onSubmit={handleSubmit}>
        {itens.map((it, idx) => (
          <div key={idx} className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-lg border border-blue-200 p-5 relative overflow-hidden" style={{ boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.12), 0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-100 rounded-full -mr-10 -mt-10 opacity-30"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 bg-blue-200 rounded-full -ml-8 -mb-8 opacity-20"></div>
            
            {/* Header do card do medicamento */}
            <div className="relative z-10 flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900">Medicamento #{idx + 1}</h3>
              </div>
              <button 
                type="button" 
                className="btn btn-sm btn-ghost text-red-600 hover:bg-red-50 hover:text-red-700" 
                onClick={() => removeItem(idx)}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Remover
              </button>
            </div>

            {/* Grid de campos */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              {/* Modo de administração */}
              <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Modo</label>
                <select
                  className="select select-bordered w-full text-sm"
                  value={it.modo}
                  onChange={(e) => handleItemChange(idx, "modo", e.target.value)}
                >
                  {MODOS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>

              {/* Nome do medicamento */}
              <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200 md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Medicamento</label>
                <input
                  className="input input-bordered w-full text-sm"
                  value={it.nome}
                  onChange={(e) => handleItemChange(idx, "nome", e.target.value)}
                  placeholder="Ex.: Dipirona"
                  required
                />
              </div>

              {/* Dosagem */}
              <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Dosagem (mg)</label>
                <input
                  className="input input-bordered w-full text-sm"
                  value={it.mg}
                  onChange={(e) => handleItemChange(idx, "mg", e.target.value)}
                  placeholder="500"
                  inputMode="numeric"
                />
              </div>

              {/* Quantidade */}
              <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-200">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Quantidade</label>
                <input
                  className="input input-bordered w-full text-sm"
                  value={it.quantidade}
                  onChange={(e) => handleItemChange(idx, "quantidade", e.target.value)}
                  placeholder="10"
                  inputMode="numeric"
                />
              </div>
            </div>

            {/* Forma de uso */}
            <div className="relative z-10">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Forma de Uso</label>
                <input
                  className="input input-bordered w-full"
                  value={it.uso}
                  onChange={(e) => handleItemChange(idx, "uso", e.target.value)}
                  placeholder="Ex.: 1 comprimido pela manhã e 1 comprimido à noite"
                />
              </div>
            </div>
          </div>
        ))}

        <div className="bg-gradient-to-br from-white to-green-50 rounded-xl shadow-lg border border-green-200 p-5 relative overflow-hidden" style={{ boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.12), 0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-20 h-20 bg-green-100 rounded-full -mr-10 -mt-10 opacity-30"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-green-200 rounded-full -ml-8 -mb-8 opacity-20"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-900">Orientações Gerais</h3>
            </div>
            <textarea
              className="textarea textarea-bordered w-full bg-white border-green-300 focus:border-green-500"
              rows={3}
              value={orientacoes}
              onChange={(e) => setOrientacoes(e.target.value)}
              placeholder="Observações adicionais para o paciente (ex: evitar álcool, tomar com alimentos, etc.)"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            className="btn btn-primary bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 border-0 shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-3 text-lg font-semibold"
          >
            <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Salvar Receituário
          </button>
        </div>
      </form>
    </div>
  );
}


