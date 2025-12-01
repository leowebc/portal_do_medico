import React, { useCallback, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  FileText,
  Pill,
  Shield,
  Stethoscope,
  UserCheck,
  Users,
  UserPlus,
} from "lucide-react";

import LoadingLink from "./LoadingLink";
import { useAuth } from "../contexts/AuthContext";

const baseLink =
  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer group relative overflow-hidden";

const sectionsConfig = [
  {
    key: "operacoes",
    title: "Operações",
    collapsible: false,
    icon: <Activity size={18} className="text-blue-600" />,
    items: [
      { to: "/prontuario", icon: <ClipboardList size={20} />, label: "Prontuário", permission: "prontuario" },
      { to: "/painel", icon: <BarChart3 size={20} />, label: "Painel", permission: "painel" },
      { to: "/recituario", icon: <FileText size={20} />, label: "Receituário", permission: "recituario" },
      { to: "/agenda", icon: <Calendar size={20} />, label: "Agenda", permission: "agenda" },
      { to: "/horarios", icon: <Clock size={20} />, label: "Horários", permission: "horarios" },
    ],
  },
  {
    key: "cadastros",
    title: "Cadastros",
    collapsible: true,
    defaultOpen: true,
    icon: <Users size={18} className="text-blue-600" />,
    items: [
      { to: "/controle-pacientes", icon: <Users size={18} />, label: "Pacientes", permission: "controle-pacientes" },
      { to: "/controle-medicos", icon: <Stethoscope size={18} />, label: "Médicos", permission: "controle-medicos" },
      { to: "/controle-funcionarios", icon: <UserCheck size={18} />, label: "Funcionários", permission: "controle-funcionarios" },
      { to: "/controle-pessoas", icon: <Users size={18} />, label: "Pessoas", permission: "controle-pessoas" },
      { to: "/controle-usuarios", icon: <UserPlus size={18} />, label: "Usuários", permission: "controle-usuarios" },
      { to: "/controle-medicamentos", icon: <Pill size={18} />, label: "Medicamentos", permission: "controle-medicamentos" },
      { to: "/controle-especialidades", icon: <Activity size={18} />, label: "Especialidades", permission: "controle-especialidades" },
    ],
  },
  {
    key: "basicos",
    title: "Cadastro Básico",
    collapsible: true,
    defaultOpen: false,
    icon: <Shield size={18} className="text-blue-600" />,
    items: [
      { to: "/controle-departamentos", icon: <Activity size={18} />, label: "Departamentos", permission: "controle-departamentos" },
      { to: "/controle-cargos", icon: <Activity size={18} />, label: "Cargos", permission: "controle-cargos" },
    ],
  },
  {
    key: "acesso",
    title: "Controle de Acesso",
    collapsible: true,
    defaultOpen: false,
    icon: <Shield size={18} className="text-blue-600" />,
    items: [
      { to: "/controle-papeis", icon: <UserCheck size={18} />, label: "Papéis", permission: "controle-papeis" },
      { to: "/controle-permissoes", icon: <Shield size={18} />, label: "Permissões", permission: "controle-permissoes" },
      { to: "/atribuir-permissoes", icon: <UserPlus size={18} />, label: "Atribuir Permissões", permission: "atribuir-permissoes" },
    ],
  },
];

export default function Sidebar() {
  const location = useLocation();
  const { permissions, isAdmin } = useAuth();
  const [open, setOpen] = useState(true);
  const [expanded, setExpanded] = useState(() =>
    sectionsConfig.reduce((acc, section) => {
      acc[section.key] = section.defaultOpen ?? false;
      return acc;
    }, {})
  );

  const toggleSection = (key) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  const linkClass = useCallback(
    (active, isCompact) =>
      `${baseLink} ${active
        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-400/30"
        : "text-blue-700 hover:bg-blue-50/70"
      } ${isCompact ? "justify-center px-2" : ""}`,
    []
  );

  const canSee = useCallback(
    (permission) => {
      if (!permission) return true;
      if (isAdmin) return true;
      return permissions.includes(permission);
    },
    [permissions, isAdmin]
  );

  const renderedSections = useMemo(() => {
    return sectionsConfig
      .map((section) => {
        const items = section.items.filter((item) =>
          canSee(item.permission)
        );
        return { ...section, items };
      })
      .filter((section) => section.items.length > 0);
  }, [permissions, canSee]);

  return (
    <aside
      className="relative overflow-hidden"
      style={{
        width: open ? 250 : 78,
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        background: "linear-gradient(135deg, #eef2ff 0%, #e0f2fe 100%)",
        minHeight: "100vh",
        boxShadow: "4px 0 20px rgba(59, 130, 246, 0.15)",
      }}
    >
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.4),_transparent_65%)]" />
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between p-4">
          {open && (
            <div className="flex flex-col leading-tight">
              <span className="text-xs tracking-[0.3em] text-blue-400 uppercase">MedicSys</span>
              <span className="text-lg font-bold text-blue-900">Portal Médico</span>
            </div>
          )}
          <button
            onClick={() => setOpen((prev) => !prev)}
            className="p-2 rounded-lg bg-white shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          >
            {open ? (
              <ChevronLeft size={18} className="text-blue-600" />
            ) : (
              <ChevronRight size={18} className="text-blue-600" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-3 pb-4 space-y-5 overflow-y-auto">
          {renderedSections.map((section) => {
            const isCollapsible = section.collapsible;
            const isExpanded = expanded[section.key];

            return (
              <div key={section.key}>
                <button
                  onClick={() => isCollapsible && toggleSection(section.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs uppercase tracking-wide font-semibold text-blue-600 ${isCollapsible ? "hover:bg-white/60" : ""}`}
                >
                  <span className="flex items-center justify-center w-6 h-6">
                    {section.icon}
                  </span>
                  {open && (
                    <>
                      <span className="flex-1 text-left">{section.title}</span>
                      {isCollapsible && (
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                        />
                      )}
                    </>
                  )}
                </button>

                {(!isCollapsible || isExpanded) && (
                  <div className={`mt-2 space-y-1 ${open ? "" : "flex flex-col items-center"}`}>
                    {section.items.map((item) => {
                      const active = location.pathname === item.to;
                      return (
                        <LoadingLink
                          key={item.to}
                          to={item.to}
                          className={linkClass(active, !open)}
                        >
                          <div className="flex items-center justify-center w-6 h-6 text-blue-600">
                            {item.icon}
                          </div>
                          {open && <span>{item.label}</span>}
                          {!open && (
                            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {item.label}
                            </div>
                          )}
                        </LoadingLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {open && (
          <div className="p-4 border-t border-blue-100/60">
            <div className="rounded-2xl bg-white/80 p-3 text-xs text-blue-500 text-center">
              Sistema Médico v1.0
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}