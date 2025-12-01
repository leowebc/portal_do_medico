import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", senha: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.senha);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-blue-200 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 shadow-2xl rounded-3xl overflow-hidden border border-blue-100 bg-white">
        <div className="relative hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-blue-600 via-blue-500 to-purple-500 text-white">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-blue-100/80">
              MedicSys
            </p>
            <h1 className="text-4xl font-extrabold leading-tight mt-3">
              Cuidado integrado, gestão inteligente.
            </h1>
            <p className="text-blue-100 mt-3 text-sm">
              Acesse o painel para acompanhar pacientes, equipes e decisões
              clínicas em tempo real.
            </p>
          </div>
          <div className="mt-10">
            <img
              src="/medico.png"
              alt="Profissional de saúde"
              className="mx-auto max-h-80 object-contain drop-shadow-2xl"
            />
          </div>
          <div className="text-xs text-blue-100/80 mt-6">
            © {new Date().getFullYear()} MedicSys • Plataforma de Gestão Clínica
          </div>
        </div>

        <div className="p-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-lg font-bold shadow-lg shadow-blue-200">
              MS
            </div>
            <div>
              <p className="text-xs uppercase text-blue-500 font-semibold tracking-wide">
                Portal MedicSys
              </p>
              <h2 className="text-2xl font-black text-blue-900">Entrar</h2>
            </div>
          </div>

          <form className="mt-10 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="text-xs uppercase font-semibold tracking-wide text-blue-500">
                E-mail
              </label>
              <div className="mt-2">
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input input-bordered w-full focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="usuario@clinic.com"
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase font-semibold tracking-wide text-blue-500">
                Senha
              </label>
              <div className="mt-2">
                <input
                  name="senha"
                  type="password"
                  value={form.senha}
                  onChange={handleChange}
                  className="input input-bordered w-full focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Digite sua senha"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all shadow-lg shadow-blue-200 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Entrando..." : "Acessar painel"}
            </button>
          </form>

          <div className="mt-10 text-xs text-blue-400">
            Ao entrar você concorda com os termos de uso e políticas de
            confidencialidade do MedicSys.
          </div>
        </div>
      </div>
    </div>
  );
}

