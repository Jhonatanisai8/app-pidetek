import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export function PerfilUsuarioView() {
  const { usuario, actualizarPerfil } = useAuth();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [passwordActual, setPasswordActual] = useState('');
  const [passwordNueva, setPasswordNueva] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (usuario) {
      setNombre(usuario.nombre || '');
      setCorreo(usuario.correo || '');
    }
  }, [usuario]);

  const manejarGuardar = async (e) => {
    e.preventDefault();
    setError(null);
    setMensajeExito(null);

    if (passwordNueva && passwordNueva !== confirmarPassword) {
      setError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    try {
      setGuardando(true);
      await actualizarPerfil({
        nombre: nombre.trim(),
        correo: correo.trim(),
        passwordActual: passwordNueva ? passwordActual : null,
        passwordNueva: passwordNueva || null
      });
      setPasswordActual('');
      setPasswordNueva('');
      setConfirmarPassword('');
      setMensajeExito('Tus datos y credenciales se actualizaron correctamente.');
    } catch (err) {
      setError(err.message || 'Ocurrió un error al actualizar el perfil.');
    } finally {
      setGuardando(false);
    }
  };

  const inicial = usuario?.nombre ? usuario.nombre.trim()[0].toUpperCase() : 'A';

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg max-w-4xl mx-auto">
      {/* Encabezado */}
      <div className="bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container flex items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary text-[#87FF65] flex items-center justify-center font-bold text-2xl shadow-sm flex-shrink-0">
          {inicial}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="font-headline-lg text-headline-lg text-on-surface font-bold truncate">
              {usuario?.nombre || 'Usuario'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-secondary-container text-on-secondary-container">
              {usuario?.rol || 'ADMIN'}
            </span>
          </div>
          <p className="text-sm text-on-surface-variant truncate">{usuario?.correo}</p>
          {Array.isArray(usuario?.permisos) && usuario.permisos.length > 0 && (
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              <span className="text-[11px] text-on-surface-variant font-semibold mr-1">Permisos:</span>
              {usuario.permisos.map((perm) => (
                <span
                  key={perm}
                  className="px-2 py-0.5 rounded-md bg-surface-container text-[10px] font-mono font-semibold text-on-surface"
                >
                  {perm}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Formulario de actualización */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[22px]">manage_accounts</span>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 leading-tight">
              Editar Perfil y Seguridad
            </h2>
            <p className="text-xs text-slate-500">
              Actualiza tu información personal o cambia tu contraseña de acceso.
            </p>
          </div>
        </div>

        <form onSubmit={manejarGuardar} className="p-6 flex flex-col gap-5">
          {error && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}
          {mensajeExito && (
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              {mensajeExito}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Nombre Completo <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">
                Correo Electrónico <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
              />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Cambiar Contraseña (Opcional)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Contraseña Actual
                </label>
                <input
                  type="password"
                  value={passwordActual}
                  onChange={(e) => setPasswordActual(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Nueva Contraseña
                </label>
                <input
                  type="password"
                  value={passwordNueva}
                  onChange={(e) => setPasswordNueva(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Confirmar Contraseña
                </label>
                <input
                  type="password"
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  placeholder="Repite la nueva contraseña"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end border-t border-slate-100">
            <button
              type="submit"
              disabled={guardando}
              className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 shadow-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              {guardando ? 'Guardando cambios...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
