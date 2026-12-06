import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { BarraLateral } from './components/BarraLateral';
import { EncabezadoSuperior } from './components/EncabezadoSuperior';
import { CanalesWhatsAppView } from './views/CanalesWhatsAppView';
import { BandejaEntradaView } from './views/BandejaEntradaView';
import { DashboardControlView } from './views/DashboardControlView';
import { CatalogoProductosView } from './views/CatalogoProductosView';
import { CategoriasView } from './views/CategoriasView';
import { CampanasView } from './views/CampanasView';
import { ListasContactosView } from './views/ListasContactosView';
import { PuntoVentaView } from './views/PuntoVentaView';
import { PerfilUsuarioView } from './views/PerfilUsuarioView';
import { ContactosView } from './views/ContactosView';
import { KanbanVentasView } from './views/KanbanVentasView';
import { EtapasKanbanView } from './views/EtapasKanbanView';
import { ConfiguracionBotView } from './views/ConfiguracionBotView';
import { LoginView } from './views/LoginView';
import { ModalRegistrarVenta } from './components/ModalRegistrarVenta';
import { AuthProvider, useAuth } from './context/AuthContext';

function LayoutProtegido() {
  const { usuario, cargando } = useAuth();
  const [modalVentaAbierto, setModalVentaAbierto] = useState(false);
  const [menuVisible, setMenuVisible] = useState(() => window.innerWidth >= 768);
  const navegar = useNavigate();

  if (cargando) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <span className="material-symbols-outlined text-[36px] animate-spin text-primary">progress_activity</span>
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="bg-surface font-sans text-on-surface min-h-screen">
      {/* Backdrop en móvil cuando el menú está abierto */}
      {menuVisible && (
        <div
          onClick={() => setMenuVisible(false)}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      {/* Barra lateral de navegación sincronizada con React Router */}
      <BarraLateral visible={menuVisible} />

      {/* Contenedor Principal (con offset dinámico solo en md+) */}
      <div className={`${menuVisible ? 'md:pl-64' : 'pl-0'} flex flex-col min-h-screen transition-all duration-200`}>
        {/* Cabecera Superior Fija */}
        <EncabezadoSuperior
          menuVisible={menuVisible}
          onToggleMenu={() => setMenuVisible((v) => !v)}
          onAbrirRegistrarVenta={() => setModalVentaAbierto(true)}
        />

        {/* Vistas Dinámicas con Enrutamiento URL */}
        <main className="w-full pt-16 bg-surface min-h-screen">
          <Routes>
            {/* Ruta inicial por defecto */}
            <Route path="/" element={<Navigate to="/canales-whatsapp" replace />} />

            {/* Rutas principales en kebab-case en español */}
            <Route
              path="/dashboard-control"
              element={<DashboardControlView onIrACanales={() => navegar('/canales-whatsapp')} />}
            />
            <Route path="/catalogo-productos" element={<CatalogoProductosView />} />
            <Route path="/categorias" element={<CategoriasView />} />
            <Route path="/canales-whatsapp" element={<CanalesWhatsAppView />} />
            <Route path="/bandeja-entrada" element={<BandejaEntradaView />} />
            <Route path="/contactos" element={<ContactosView />} />
            <Route path="/kanban" element={<KanbanVentasView />} />
            <Route path="/etapas-kanban" element={<EtapasKanbanView />} />
            <Route path="/configuracion" element={<ConfiguracionBotView />} />
            <Route path="/campanas" element={<CampanasView />} />
            <Route path="/listas-contactos" element={<ListasContactosView />} />
            <Route path="/perfil" element={<PerfilUsuarioView />} />

            {/* Aliases cortos convenientes */}
            <Route path="/dashboard" element={<Navigate to="/dashboard-control" replace />} />
            <Route path="/catalogo" element={<Navigate to="/catalogo-productos" replace />} />
            <Route path="/pos" element={<Navigate to="/punto-venta" replace />} />
            <Route path="/canales" element={<Navigate to="/canales-whatsapp" replace />} />
            <Route path="/bandeja" element={<Navigate to="/bandeja-entrada" replace />} />

            {/* Ruta fallback si la URL no existe */}
            <Route path="*" element={<Navigate to="/canales-whatsapp" replace />} />
          </Routes>
        </main>
      </div>

      {/* Modal de Registro Rápido de Venta */}
      <ModalRegistrarVenta
        abierto={modalVentaAbierto}
        onCerrar={() => setModalVentaAbierto(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginView />} />
        <Route path="/*" element={<LayoutProtegido />} />
      </Routes>
    </AuthProvider>
  );
}
