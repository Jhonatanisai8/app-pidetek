import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);
const URL_AUTH = 'http://localhost:8080/api/v1/auth';

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const verificarSesion = async () => {
    try {
      const res = await fetch(`${URL_AUTH}/me`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        setUsuario(data);
      } else {
        setUsuario(null);
      }
    } catch {
      setUsuario(null);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    verificarSesion();
  }, []);

  const iniciarSesion = async (correo, password) => {
    const res = await fetch(`${URL_AUTH}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ correo, password })
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.mensaje || 'Credenciales incorrectas.');
    }

    const data = await res.json();
    setUsuario(data);
    return data;
  };

  const cerrarSesion = async () => {
    try {
      await fetch(`${URL_AUTH}/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } finally {
      setUsuario(null);
    }
  };

  const actualizarPerfil = async (datos) => {
    const res = await fetch(`${URL_AUTH}/perfil`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(datos)
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.mensaje || 'No se pudo actualizar el perfil.');
    }

    const data = await res.json();
    setUsuario(data);
    return data;
  };

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, cerrarSesion, actualizarPerfil }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
