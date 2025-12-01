import React from "react";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const initials = (user?.pessoa?.nome || "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f5f7fa" }}>
      <Sidebar />
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <header
          style={{
            height: 70,
            background: "white",
            boxShadow: "0 2px 8px rgba(25,118,210,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 32px",
            zIndex: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "14px",
                background: "linear-gradient(135deg,#38bdf8,#6366f1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span style={{ fontSize: 22, color: "white" }}>🩺</span>
            </div>
            <div style={{ lineHeight: 1.1 }}>
              <span style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.3em", color: "#64748b" }}>
                MedicSys
              </span>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#1d4ed8" }}>Portal Médico</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span title="Notificações" style={{ fontSize: 20, color: "#1976D2", cursor: "pointer" }}>
              🔔
            </span>
            {user && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "8px 16px",
                  borderRadius: "16px",
                  background: "#f1f5f9",
                  border: "1px solid #e2e8f0",
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "12px",
                    background: "#1d4ed8",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 15,
                  }}
                >
                  {initials || "MS"}
                </div>
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#0f172a" }}>
                    {user.pessoa?.nome || "Usuário"}
                  </div>
                  <div style={{ fontSize: 12, textTransform: "uppercase", color: "#475569", letterSpacing: "0.1em" }}>
                    {user.papel?.nome || "Sem papel"}
                  </div>
                </div>
                <button
                  onClick={logout}
                  style={{
                    border: "none",
                    background: "#60a5fa",
                    color: "white",
                    borderRadius: "12px",
                    padding: "6px 14px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Sair
                </button>
              </div>
            )}
          </div>
        </header>
        <div style={{ flex: 1, padding: "32px 24px" }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}