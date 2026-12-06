import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_BASE = 'http://localhost:8080/api/v1';

export function DashboardControlView() {
  const [cargando, setCargando] = useState(true);
  const [contactos, setContactos] = useState([]);
  const [conversaciones, setConversaciones] = useState([]);
  const [productos, setProductos] = useState([]);
  const [campanas, setCampanas] = useState([]);
  const [kanban, setKanban] = useState({ etapas: [], tarjetas: [] });
  const navegar = useNavigate();

  const cargarDashboard = async () => {
    try {
      setCargando(true);
      const [resCont, resConv, resProd, resCamp, resKanban] = await Promise.all([
        fetch(`${API_BASE}/contactos`),
        fetch(`${API_BASE}/conversaciones`),
        fetch(`${API_BASE}/productos`),
        fetch(`${API_BASE}/campanas`),
        fetch(`${API_BASE}/kanban/tablero`)
      ]);

      if (resCont.ok) setContactos(await resCont.json());
      if (resConv.ok) setConversaciones(await resConv.json());
      if (resProd.ok) setProductos(await resProd.json());
      if (resCamp.ok) setCampanas(await resCamp.json());
      if (resKanban.ok) setKanban(await resKanban.json());
    } catch {
      // Silencioso
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDashboard();
  }, []);

  const totalNoLeidos = conversaciones.reduce((acc, c) => acc + (c.mensajesNoLeidos || 0), 0);
  const productosActivos = productos.filter((p) => p.activo);
  const productosStockBajo = productosActivos.filter((p) => (p.stock || 0) <= 5).length;
  const totalMensajesCampanas = campanas.reduce((acc, c) => acc + (c.enviados || 0), 0);
  const totalTarjetasKanban = kanban.tarjetas?.length || 0;

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">space_dashboard</span>
            Dashboard de Control
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Resumen en vivo de tus contactos, conversaciones, catálogo, campañas y embudo Kanban.
          </p>
        </div>
        <button
          onClick={cargarDashboard}
          className="p-2.5 rounded-lg border border-surface-container hover:bg-surface-container-low text-on-surface transition-colors inline-flex items-center gap-2 cursor-pointer self-start md:self-auto text-xs font-semibold"
        >
          <span className={`material-symbols-outlined text-[18px] ${cargando ? 'animate-spin' : ''}`}>
            refresh
          </span>
          Actualizar
        </button>
      </div>

      {/* 1. 4 Tarjetas KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => navegar('/contactos')}
          className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm hover:border-primary/40 transition-all cursor-pointer flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-on-surface-variant">Contactos</span>
            <span className="material-symbols-outlined text-primary text-[22px]">contacts</span>
          </div>
          <span className="text-3xl font-bold text-on-surface font-mono">{contactos.length}</span>
          <span className="text-xs text-on-surface-variant">Clientes registrados</span>
        </div>

        <div
          onClick={() => navegar('/bandeja-entrada')}
          className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm hover:border-primary/40 transition-all cursor-pointer flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-on-surface-variant">Conversaciones</span>
            <span className="material-symbols-outlined text-primary text-[22px]">chat</span>
          </div>
          <span className="text-3xl font-bold text-on-surface font-mono">{conversaciones.length}</span>
          <span className="text-xs text-on-surface-variant">
            {totalNoLeidos > 0 ? `${totalNoLeidos} mensaje(s) sin leer` : 'Todo al día'}
          </span>
        </div>

        <div
          onClick={() => navegar('/catalogo-productos')}
          className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm hover:border-primary/40 transition-all cursor-pointer flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-on-surface-variant">Productos Activos</span>
            <span className="material-symbols-outlined text-primary text-[22px]">inventory_2</span>
          </div>
          <span className="text-3xl font-bold text-on-surface font-mono">{productosActivos.length}</span>
          <span className="text-xs text-on-surface-variant">
            {productosStockBajo > 0 ? `${productosStockBajo} con stock bajo (≤5)` : 'Stock saludable'}
          </span>
        </div>

        <div
          onClick={() => navegar('/campanas')}
          className="bg-surface-container-lowest p-5 rounded-xl border border-surface-container shadow-sm hover:border-primary/40 transition-all cursor-pointer flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-on-surface-variant">Campañas</span>
            <span className="material-symbols-outlined text-primary text-[22px]">campaign</span>
          </div>
          <span className="text-3xl font-bold text-on-surface font-mono">{campanas.length}</span>
          <span className="text-xs text-on-surface-variant">
            {totalMensajesCampanas} mensajes enviados
          </span>
        </div>
      </div>

      {/* 2. Resumen del Embudo Kanban */}
      <div className="bg-surface-container-lowest p-space-lg rounded-xl border border-surface-container shadow-sm flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">view_kanban</span>
            Resumen del Embudo Kanban
          </h2>
          <button
            onClick={() => navegar('/kanban')}
            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
          >
            Ver tablero →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(kanban.etapas || []).map((etapa) => {
            const cantidad = (kanban.tarjetas || []).filter((t) => t.etapaKanbanId === etapa.id).length;
            const porcentaje = totalTarjetasKanban > 0 ? Math.round((cantidad / totalTarjetasKanban) * 100) : 0;

            return (
              <div
                key={etapa.id}
                className="p-3.5 rounded-xl bg-surface-container-low border-2 flex flex-col gap-2"
                style={{ borderColor: etapa.color || '#2A2B2E' }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-on-surface truncate">{etapa.nombre}</span>
                  <span className="text-xs font-mono font-bold text-on-surface">{cantidad}</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${porcentaje}%`, backgroundColor: etapa.color || '#2A2B2E' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Actividad Reciente (2 columnas) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Últimos Chats */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl border border-surface-container shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">forum</span>
              Últimas Conversaciones
            </h2>
            <button
              onClick={() => navegar('/bandeja-entrada')}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Abrir bandeja →
            </button>
          </div>
          {conversaciones.length === 0 ? (
            <p className="text-xs text-on-surface-variant py-4 text-center">No hay conversaciones aún.</p>
          ) : (
            <div className="divide-y divide-surface-container">
              {conversaciones.slice(0, 5).map((conv) => (
                <div key={conv.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">
                      {conv.contactoNombre || `+${conv.contactoTelefono}`}
                    </p>
                    <p className="text-xs text-on-surface-variant truncate">
                      {conv.ultimoMensaje || 'Archivo adjunto'}
                    </p>
                  </div>
                  {conv.mensajesNoLeidos > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#25d366] text-white text-[10px] font-bold">
                      {conv.mensajesNoLeidos}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Últimas Campañas */}
        <div className="bg-surface-container-lowest p-space-lg rounded-xl border border-surface-container shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-on-surface flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">campaign</span>
              Últimas Campañas
            </h2>
            <button
              onClick={() => navegar('/campanas')}
              className="text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Ver campañas →
            </button>
          </div>
          {campanas.length === 0 ? (
            <p className="text-xs text-on-surface-variant py-4 text-center">No has lanzado campañas aún.</p>
          ) : (
            <div className="divide-y divide-surface-container">
              {campanas.slice(0, 5).map((camp) => (
                <div key={camp.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">{camp.titulo}</p>
                    <p className="text-xs text-on-surface-variant">
                      {camp.enviados} / {camp.totalContactos} enviados • Cada {camp.intervaloSegundos}s
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      camp.estado === 'COMPLETADA'
                        ? 'bg-emerald-100 text-emerald-800'
                        : camp.estado === 'CANCELADA'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {camp.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
