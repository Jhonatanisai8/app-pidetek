import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logoVendeBot from '../assets/logo-vendebot-transparente.png';

export function BarraLateral({ visible = true }) {
  const { usuario, cerrarSesion } = useAuth();
  const enlaceNavClase = ({ isActive }) =>
    `flex items-center gap-space-sm px-space-md py-space-sm rounded-lg transition-colors text-left w-full ${
      isActive
        ? 'bg-primary-container text-on-primary font-medium shadow-2xs'
        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
    }`;

  const enlaceNavBadgeClase = ({ isActive }) =>
    `flex items-center justify-between px-space-md py-space-sm rounded-lg transition-colors text-left w-full ${
      isActive
        ? 'bg-primary-container text-on-primary font-medium shadow-2xs'
        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
    }`;

  return (
    <aside
      className={`fixed left-0 top-0 h-screen w-64 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-50 flex flex-col justify-between select-none transition-transform duration-200 ${
        visible ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex flex-col flex-1 overflow-y-auto">
        {/* Logo del Sistema */}
        <Link
          to="/dashboard-control"
          className="h-16 px-4 flex items-center justify-center border-b border-surface-container overflow-hidden transition-colors"
        >
          <img
            src={logoVendeBot}
            alt="Logo Vende-Bot"
            className="w-44 h-auto object-contain"
          />
        </Link>

        {/* Sección: Operaciones */}
        <div className="px-space-md pt-space-md pb-space-xs">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider px-space-xs font-semibold">
            Operaciones
          </span>
        </div>
        <nav className="px-space-sm flex flex-col gap-space-xs">
          <NavLink
            to="/dashboard-control"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">space_dashboard</span>
            <span className="font-body-md text-body-md">Dashboard de Control</span>
          </NavLink>

          <NavLink
            to="/catalogo-productos"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">inventory_2</span>
            <span className="font-body-md text-body-md">Catálogo de Productos</span>
          </NavLink>

          <NavLink
            to="/categorias"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">category</span>
            <span className="font-body-md text-body-md">Categorías</span>
          </NavLink>
        </nav>

        {/* Sección: Marketing & Difusión */}
        <div className="px-space-md pt-space-md pb-space-xs">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider px-space-xs font-semibold">
            Marketing & Difusión
          </span>
        </div>
        <nav className="px-space-sm flex flex-col gap-space-xs">
          <NavLink
            to="/campanas"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">campaign</span>
            <span className="font-body-md text-body-md">Campañas Masivas</span>
          </NavLink>

          <NavLink
            to="/listas-contactos"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">group_add</span>
            <span className="font-body-md text-body-md">Listas de Contactos</span>
          </NavLink>
        </nav>

        {/* Sección: Mensajería & WhatsApp */}
        <div className="px-space-md pt-space-md pb-space-xs">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider px-space-xs font-semibold">
            Mensajería & WhatsApp
          </span>
        </div>
        <nav className="px-space-sm flex flex-col gap-space-xs">
          <NavLink
            to="/canales-whatsapp"
            className={enlaceNavBadgeClase}
          >
            <div className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-[20px]">hub</span>
              <span className="font-body-md text-body-md">Canales WhatsApp</span>
            </div>
            <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-space-xs py-0.5 rounded-full font-semibold">
              Live
            </span>
          </NavLink>

          <NavLink
            to="/bandeja-entrada"
            className={enlaceNavBadgeClase}
          >
            <div className="flex items-center gap-space-sm">
              <span className="material-symbols-outlined text-[20px]">chat</span>
              <span className="font-body-md text-body-md">Bandeja de Entrada</span>
            </div>
            <span className="font-label-sm text-label-sm bg-surface-container-highest text-on-surface-variant px-space-xs py-0.5 rounded-full font-medium">
              Bot
            </span>
          </NavLink>

          <NavLink
            to="/contactos"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">contacts</span>
            <span className="font-body-md text-body-md">Contactos</span>
          </NavLink>
        </nav>

        {/* Sección: Embudo & Seguimiento */}
        <div className="px-space-md pt-space-md pb-space-xs">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider px-space-xs font-semibold">
            Embudo & Seguimiento
          </span>
        </div>
        <nav className="px-space-sm flex flex-col gap-space-xs">
          <NavLink
            to="/kanban"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">view_kanban</span>
            <span className="font-body-md text-body-md">Embudo Kanban</span>
          </NavLink>

          <NavLink
            to="/etapas-kanban"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
            <span className="font-body-md text-body-md">Etapas Kanban</span>
          </NavLink>

          <NavLink
            to="/configuracion"
            className={enlaceNavClase}
          >
            <span className="material-symbols-outlined text-[20px]">smart_toy</span>
            <span className="font-body-md text-body-md">Configurar Bot IA</span>
          </NavLink>
        </nav>
      </div>

      {/* Info Tenant & Usuario */}
      <div className="p-space-md flex flex-col gap-space-sm bg-surface-container-low border-t border-surface-container">
        <div className="bg-surface-container-lowest p-space-sm rounded-lg shadow-sm flex flex-col gap-space-xs">
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/perfil"
              className="font-label-sm text-label-sm text-on-surface truncate font-semibold hover:underline"
              title="Ver y editar mi perfil"
            >
              {usuario?.nombre || 'Admin Emprendedor'}
            </Link>
            <button
              onClick={cerrarSesion}
              title="Cerrar sesión"
              className="p-1 rounded-md hover:bg-red-50 text-on-surface-variant hover:text-red-600 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
            </button>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm text-on-surface-variant truncate">
              {usuario?.correo || 'admin@pedidoflow.pe'}
            </span>
            <span className="font-label-sm text-label-sm bg-secondary-container text-on-secondary-container px-space-xs py-0.5 rounded-full font-semibold">
              {usuario?.rol || 'ADMIN'}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
