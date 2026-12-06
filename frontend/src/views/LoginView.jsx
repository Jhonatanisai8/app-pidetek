import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoVendeBot from '../assets/logo-vendebot.jpg';
import fondoLoginVideo from '../assets/fondo-login.mp4';

export function LoginView() {
  const [correo, setCorreo] = useState('admin@pedidoflow.pe');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const { iniciarSesion } = useAuth();
  const navegar = useNavigate();

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      setCargando(true);
      await iniciarSesion(correo, password);
      navegar('/canales-whatsapp', { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-[#2A2B2E]">
      {/* Video de fondo animado */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0"
      >
        <source src={fondoLoginVideo} type="video/mp4" />
      </video>

      {/* Capa sutil oscura para resaltar la tarjeta */}
      <div className="absolute inset-0 bg-black/35 z-0" />

      <div className="relative z-10 bg-[#2A2B2E]/85 backdrop-blur-md rounded-2xl shadow-2xl border border-white/15 w-full max-w-4xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        
        {/* Lado Izquierdo: Formulario */}
        <div className="p-8 md:p-10 flex flex-col justify-center text-white">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white tracking-tight">Bienvenido a Vende-Bot</h1>
            <p className="text-sm text-slate-300 mt-1">Ingresa tus credenciales para acceder al panel comercial.</p>
          </div>

          <form onSubmit={manejarSubmit} className="flex flex-col gap-4">
            {error && (
              <div className="px-3.5 py-2.5 rounded-xl bg-red-500/15 border border-red-400/30 text-red-200 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                {error}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-200">
                Correo electrónico
              </label>
              <input
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="admin@pedidoflow.pe"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#87FF65] focus:ring-2 focus:ring-[#87FF65]/25 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-200">
                Contraseña
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-white/10 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#87FF65] focus:ring-2 focus:ring-[#87FF65]/25 transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="mt-2 w-full py-2.5 rounded-xl bg-[#87FF65] text-[#2A2B2E] text-sm font-bold hover:bg-[#ACEB98] shadow-sm transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {cargando ? (
                <>
                  <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                  Verificando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  Iniciar Sesión
                </>
              )}
            </button>
          </form>
        </div>

        {/* Lado Derecho: Logo grande integrado */}
        <div className="hidden md:flex bg-white/95 items-center justify-center p-6">
          <img
            src={logoVendeBot}
            alt="Logo Vende-Bot"
            className="w-full max-w-[320px] h-auto object-contain"
          />
        </div>

      </div>
    </div>
  );
}
