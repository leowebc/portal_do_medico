// src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
// @ts-ignore
import Layout from './components/Layout';
// @ts-ignore
import CadastroPaciente from "./components/CadastroPaciente";
import ControleMedicamentos from './components/ControleMedicamentos';
import ControlePacientes from "./components/ControlePacientes";
import ControleMedicos from "./components/ControleMedicos";
import ControleFuncionarios from "./components/ControleFuncionarios";
import ControleUsuarios from "./components/ControleUsuarios";
import ControlePessoas from "./components/ControlePessoas";
import Login from "./components/Login";
import PainelDashboard from './components/PainelDashboard';
import ControleEspecialidades from './components/ControleEspecialidades';
// @ts-ignore
import ProjetosPessoais from './components/ProjetosPessoais';
// @ts-ignore
import ProjetosProfissionais from './components/ProjetosProfissionais';
// @ts-ignore
import Contato from './components/Contato';
// @ts-ignore
import Prontuario from './components/Prontuario';
// @ts-ignore
import ReceituarioPage from './components/ReceituarioPage';
// @ts-ignore
import ControleDepartamentos from './components/ControleDepartamentos';
// @ts-ignore
import ControleCargos from './components/ControleCargos';
// @ts-ignore
import ControlePermissoes from './components/ControlePermissoes';
// @ts-ignore
import ControlePapeis from './components/ControlePapeis';
import { LoadingProvider } from './contexts/LoadingContext';
import { useAuth } from "./contexts/AuthContext.jsx";
// @ts-ignore
import AgendaPage from './components/AgendaPage';
// @ts-ignore
import AtribuirPermissoes from "./components/AtribuirPermissoes";

function EmBreve({ nome }: { nome: string }) {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="bg-white rounded-xl shadow p-10 w-full max-w-4xl min-h-[220px] flex items-center justify-center">
        <span className="text-gray-400 text-lg text-center">
          Em breve: {nome}
        </span>
      </div>
    </div>
  );
}

function HomeCard() {
  return (
    <div className="bg-base-200 rounded-2xl shadow flex items-center justify-start p-7 min-h-40 max-w-lg mt-6 ml-6 gap-6">
      <div className="flex-1">
        <h1 className="text-primary text-2xl font-extrabold tracking-wide mb-1">
          Bem-vindo ao Portal Médico
        </h1>
        <p className="text-primary/70 text-sm font-normal">Gerencie pacientes, médicos e muito mais de forma simples e eficiente.</p>
      </div>
      <img src="/medico.png" alt="Médico" className="h-36 rounded-xl shadow" />
    </div>
  );
}


function ProtectedLayout() {
  const { user, booting } = useAuth();

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center text-blue-700">
        Carregando...
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return <Layout />;
}

function App() {
  return (
    <LoadingProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedLayout />}>
            <Route index element={<HomeCard />} />
            <Route path="cadastro" element={<CadastroPaciente />} />
            <Route path="/controle-medicamentos" element={<ControleMedicamentos />} />
            <Route path="/prontuario" element={<Prontuario />} />
            <Route path="/painel" element={<PainelDashboard />} />
            <Route path="/recituario" element={<ReceituarioPage />} />
            <Route path="/agenda" element={<AgendaPage />} />
            <Route path="/horarios" element={<EmBreve nome="Horários" />} />
            <Route path="/controle-pacientes" element={<ControlePacientes />} />
            <Route path="/controle-medicos" element={<ControleMedicos />} />
            <Route path="/controle-funcionarios" element={<ControleFuncionarios />} />
            <Route path="/controle-pessoas" element={<ControlePessoas />} />
            <Route path="/controle-usuarios" element={<ControleUsuarios />} />
            <Route path="/controle-especialidades" element={<ControleEspecialidades />} />
            <Route path="/controle-departamentos" element={<ControleDepartamentos />} />
            <Route path="/controle-cargos" element={<ControleCargos />} />
            <Route path="/controle-permissoes" element={<ControlePermissoes />} />
            <Route path="/controle-papeis" element={<ControlePapeis />} />
            <Route path="/atribuir-permissoes" element={<AtribuirPermissoes />} />
            <Route path="/projetos-pessoais" element={<ProjetosPessoais />} />
            <Route path="/projetos-profissionais" element={<ProjetosProfissionais />} />
            <Route path="/contato" element={<Contato />} />
            <Route path="/teste" element={<div className="flex items-center justify-center h-full"><h1 className="text-3xl font-bold text-green-700">Teste funcionando</h1></div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </LoadingProvider>
  );
}

export default App;
