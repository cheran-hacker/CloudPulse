import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { login as loginRequest } from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cloudpulse-user")) || null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    function handleSessionExpired() {
      setUser(null);
    }
    window.addEventListener("cloudpulse:session-expired", handleSessionExpired);
    return () => window.removeEventListener("cloudpulse:session-expired", handleSessionExpired);
  }, []);

  async function login(email, password) {
    const session = await loginRequest(email, password);
    localStorage.setItem("cloudpulse-token", session.token);
    localStorage.setItem("cloudpulse-user", JSON.stringify(session.user));
    setUser(session.user);
    return session.user;
  }

  function logout() {
    localStorage.removeItem("cloudpulse-token");
    localStorage.removeItem("cloudpulse-user");
    setUser(null);
  }

  function updateUser(updates) {
    setUser((current) => {
      if (!current) return current;
      const next = { ...current, ...updates };
      localStorage.setItem("cloudpulse-user", JSON.stringify(next));
      return next;
    });
  }

  const value = useMemo(() => ({ user, login, logout, updateUser }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
