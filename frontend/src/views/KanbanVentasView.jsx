import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const URL_KANBAN = 'http://localhost:8080/api/v1/kanban';

export function KanbanVentasView() {
  const [etapas, setEtapas] = useState([]);
  const [tarjetas, setTarjetas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [arrastrandoId, setArrastrandoId] = useState(null);

  // Modal Crear / Editar Etapa
  const [modalAbierto, setModalAbierto] = useState(false);
  const [etapaEnEdicion, setEtapaEnEdicion] = useState(null);
  const [nombreEtapa, setNombreEtapa] = useState('');
  const [colorEtapa, setColorEtapa] = useState('#2A2B2E');
  const [guardando, setGuardando] = useState(false);

  const navegar = useNavigate();

  const cargarTablero = async () => {
    try {
      setCargando(true);
      const res = await fetch(`${URL_KANBAN}/tablero`);
      if (res.ok) {
        const data = await res.json();
        setEtapas(Array.isArray(data.etapas) ? data.etapas : []);
        setTarjetas(Array.isArray(data.tarjetas) ? data.tarjetas : []);
      }
    } catch {
      // Silencioso
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTablero();
  }, []);

  const abrirModalCrear = () => {
    setEtapaEnEdicion(null);
    setNombreEtapa('');
    setColorEtapa('#3b82f6');
    setModalAbierto(true);
  };

  const abrirModalEditar = (etapa) => {
    setEtapaEnEdicion(etapa);
    setNombreEtapa(etapa.nombre || '');
    setColorEtapa(etapa.color || '#2A2B2E');
    setModalAbierto(true);
  };

  const guardarEtapa = async (e) => {
    e.preventDefault();
    if (!nombreEtapa.trim()) return;

    try {
      setGuardando(true);
      const url = etapaEnEdicion
        ? `${URL_KANBAN}/etapas/${etapaEnEdicion.id}`
        : `${URL_KANBAN}/etapas`;
      const metodo = etapaEnEdicion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: nombreEtapa.trim(), color: colorEtapa })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.mensaje || 'No se pudo guardar la etapa.');
      }

      await cargarTablero();
      setModalAbierto(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const eliminarEtapa = async (etapa) => {
    if (!window.confirm(`¿Eliminar la etapa "${etapa.nombre}"?`)) return;
    try {
      const res = await fetch(`${URL_KANBAN}/etapas/${etapa.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.mensaje || 'No se pudo eliminar la etapa.');
      }
      await cargarTablero();
    } catch (err) {
      alert(err.message);
    }
  };

  const moverTarjeta = async (conversacionId, nuevaEtapaId) => {
    setTarjetas((prev) =>
      prev.map((t) => (t.id === conversacionId ? { ...t, etapaKanbanId: nuevaEtapaId } : t))
    );
    try {
      await fetch(`${URL_KANBAN}/conversaciones/${conversacionId}/mover`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ etapaId: nuevaEtapaId })
      });
    } catch {
      await cargarTablero();
    }
  };

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg h-[calc(100vh-4rem)]">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container flex-shrink-0">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">view_kanban</span>
            Embudo Kanban de Ventas
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Arrastra tus clientes entre etapas o configura tus propias columnas según tu flujo de atención.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={cargarTablero}
            title="Actualizar tablero"
            className="p-2.5 rounded-lg border border-surface-container hover:bg-surface-container-low text-on-surface transition-colors flex items-center justify-center cursor-pointer"
          >
            <span className={`material-symbols-outlined text-[20px] ${cargando ? 'animate-spin' : ''}`}>
              refresh
            </span>
          </button>
          <button
            onClick={abrirModalCrear}
            className="bg-[#87FF65] text-[#2A2B2E] border border-[#87FF65] font-bold px-4 py-2.5 rounded-lg hover:bg-[#ACEB98] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px]">add</span>
            Nueva Etapa
          </button>
        </div>
      </div>

      {/* Columnas Kanban */}
      <div className="flex-1 overflow-x-auto pb-4">
        <div className="flex gap-4 h-full min-w-max">
          {etapas.map((etapa) => {
            const tarjetasEtapa = tarjetas.filter((t) => t.etapaKanbanId === etapa.id);
            return (
              <div
                key={etapa.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (arrastrandoId) {
                    moverTarjeta(arrastrandoId, etapa.id);
                    setArrastrandoId(null);
                  }
                }}
                className="w-80 bg-surface-container-lowest rounded-xl border-2 shadow-sm flex flex-col max-h-full overflow-hidden"
                style={{ borderColor: etapa.color || '#2A2B2E' }}
              >
                {/* Cabecera de Columna */}
                <div className="p-3.5 border-b border-surface-container flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-bold text-sm text-on-surface truncate">{etapa.nombre}</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-surface-container text-on-surface-variant">
                      {tarjetasEtapa.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => abrirModalEditar(etapa)}
                      className="p-1 rounded-md hover:bg-surface-container text-on-surface-variant hover:text-primary cursor-pointer"
                      title="Editar etapa"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                    </button>
                    <button
                      onClick={() => eliminarEtapa(etapa)}
                      className="p-1 rounded-md hover:bg-red-50 text-on-surface-variant hover:text-red-600 cursor-pointer"
                      title="Eliminar etapa"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>

                {/* Lista de Tarjetas */}
                <div className="p-3 flex-1 overflow-y-auto flex flex-col gap-2.5">
                  {tarjetasEtapa.length === 0 ? (
                    <div className="p-6 text-center text-xs text-on-surface-variant border border-dashed border-surface-container rounded-lg">
                      Arrastra clientes aquí
                    </div>
                  ) : (
                    tarjetasEtapa.map((t) => (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={() => setArrastrandoId(t.id)}
                        className="p-3 rounded-xl bg-surface-container-low border border-surface-container hover:border-primary/40 shadow-2xs cursor-grab active:cursor-grabbing flex flex-col gap-2 transition-all"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-on-surface truncate">
                            {t.contactoNombre}
                          </span>
                          <button
                            onClick={() => navegar('/bandeja-entrada')}
                            className="p-1 rounded-md hover:bg-surface-container text-primary cursor-pointer"
                            title="Ir al chat"
                          >
                            <span className="material-symbols-outlined text-[16px]">chat</span>
                          </button>
                        </div>
                        {t.contactoTelefono && (
                          <span className="text-[11px] font-mono text-on-surface-variant">
                            +{t.contactoTelefono}
                          </span>
                        )}
                        {t.ultimoMensaje && (
                          <p className="text-xs text-on-surface-variant line-clamp-2">
                            {t.ultimoMensaje}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Crear / Editar Etapa */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">view_kanban</span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    {etapaEnEdicion ? 'Editar Etapa' : 'Nueva Etapa Kanban'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Personaliza las columnas de tu embudo comercial.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !guardando && setModalAbierto(false)}
                className="p-2 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={guardarEtapa} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Nombre de la Etapa <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={nombreEtapa}
                  onChange={(e) => setNombreEtapa(e.target.value)}
                  placeholder="Ej: Por Confirmar Pago"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Color identificador
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={colorEtapa}
                    onChange={(e) => setColorEtapa(e.target.value)}
                    className="w-12 h-10 rounded-lg border border-slate-200 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-500">{colorEtapa}</span>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  disabled={guardando}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardando}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 shadow-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  {guardando ? 'Guardando...' : 'Guardar Etapa'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
