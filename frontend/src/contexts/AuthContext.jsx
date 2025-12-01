import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { API_URLS, AUTH_TOKEN_KEY, authenticatedFetch } from "../config/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      setBooting(false);
      return;
    }
    authenticatedFetch(API_URLS.AUTH_ME)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Token inválido");
        }
        const data = await res.json();
        setUser(data);
      })
      .catch(() => {
        localStorage.removeItem(AUTH_TOKEN_KEY);
        setUser(null);
      })
      .finally(() => setBooting(false));
  }, []);

  const login = async (email, senha) => {
    const res = await fetch(API_URLS.AUTH_LOGIN, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.detail || "Falha no login");
    }
    localStorage.setItem(AUTH_TOKEN_KEY, data.token);
    setUser(data.usuario);
    return data.usuario;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
  };

  const value = useMemo(() => {
    const papel = (user?.papel?.nome || "").toLowerCase();
    const permissions = user?.permissoes || [];
    return {
      user,
      booting,
      login,
      logout,
      papel,
      isAdmin: papel === "admin",
      isMedico: papel === "medico",
      isRecepcao: papel === "recepcao" || papel === "recepcionista",
      permissions,
    };
  }, [user, booting]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
}

