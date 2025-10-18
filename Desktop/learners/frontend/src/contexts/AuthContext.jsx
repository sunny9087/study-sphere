// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { decodeJwtPayload } from "../utils/jwt";
import { getToken as _getToken, setToken as _setToken, removeToken as _removeToken } from "../utils/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => _getToken());
  const [user, setUser] = useState(() => {
    const t = _getToken();
    return t ? decodeJwtPayload(t) : null;
  });

  useEffect(() => {
    // keep user in sync when token changes
    if (token) {
      const p = decodeJwtPayload(token);
      setUser(p || null);
      // If token lacks name/email, fetch /auth/me once
      if (!p?.name || !p?.email) {
        import("../utils/api").then(({ default: api }) => {
          api.get("/auth/me").then((res) => {
            setUser((prev) => ({ ...(prev || {}), ...res.data }));
          }).catch(() => {});
        });
      }
    } else {
      setUser(null);
    }
  }, [token]);

  async function login(newToken) {
    // store token and update user
    _setToken(newToken);
    setToken(newToken);
    const p = decodeJwtPayload(newToken);
    setUser(p || null);
    // return user for convenience
    return p;
  }

  function logout() {
    _removeToken();
    setToken(null);
    setUser(null);
  }

  const value = {
    token,
    user,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
