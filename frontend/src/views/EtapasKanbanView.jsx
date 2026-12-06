import React, { useState, useEffect } from 'react';

const URL_KANBAN = 'http://localhost:8080/api/v1/kanban';

export function EtapasKanbanView() {
  const [etapas, setEtapas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [etapaEnEdicion, setEtapaEnEdicion] = useState(null);
  const [nombre, setNombre] = useState('');
  const [color, setColor] = useState('#2A2B2E');
  const [guardando, setGuardando] = useState(false);

  const cargarEtapas = async () => {
    try {
      setCargando(true);
      const res = await fetch(`${URL_KANBAN}/tablero`);
      if (res.ok) {
        const data = await res.json();
        setEtapas(Array.isArray(data.etapas) ? data.etapas : []);
      }
    } catch {
      // Silencioso
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEtapas();
  }, []);

  const abrirModalCrear = () => {
    setEtapaEnEdicion(null);
    setNombre('');
    setColor('#3b82f6');
    setModalAbierto(true);
  };

  const abrirModalEditar = (etapa) => {
    setEtapaEnEdicion(etapa);
    setNombre(etapa.nombre || '');
    setColor(etapa.color || '#2A2B2E');
    setModalAbierto(true);
  };

  const guardarEtapa = async (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    try {
      setGuardando(true);
      const url = etapaEnEdicion
        ? `${URL_KANBAN}/etapas/${etapaEnEdicion.id}`
        : `${URL_KANBAN}/etapas`;
      const metodo = etapaEnEdicion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre: nombre.trim(), color })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.mensaje || 'No se pudo guardar la etapa.');
      }

      await cargarEtapas();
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
      await cargarEtapas();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">tune</span>
            Gestión de Etapas Kanban
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Crea, edita o elimina las etapas de tu embudo comercial. Las etapas con clientes asignados no pueden eliminarse.
          </p>
        </div>
        <button
          onClick={abrirModalCrear}
          className="bg-[#87FF65] text-[#2A2B2E] border border-[#87FF65] font-bold px-4 py-2.5 rounded-lg hover:bg-[#ACEB98] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Nueva Etapa
        </button>
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container overflow-hidden">
        {cargando && etapas.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined text-[36px] animate-spin text-primary">progress_activity</span>
            <p className="text-sm">Cargando etapas...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant border-b border-surface-container font-semibold tracking-wider">
                <tr>
                  <th className="p-space-md w-20">Orden</th>
                  <th className="p-space-md">Nombre de la Etapa</th>
                  <th className="p-space-md">Color</th>
                  <th className="p-space-md text-right w-28">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {etapas.map((etapa) => (
                  <tr key={etapa.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="p-space-md font-mono text-xs text-on-surface-variant">#{etapa.orden}</td>
                    <td className="p-space-md font-semibold text-on-surface">{etapa.nombre}</td>
                    <td className="p-space-md">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-5 h-5 rounded-md border border-surface-container inline-block"
                          style={{ backgroundColor: etapa.color || '#2A2B2E' }}
                        />
                        <span className="font-mono text-xs text-on-surface-variant">{etapa.color}</span>
                      </div>
                    </td>
                    <td className="p-space-md text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => abrirModalEditar(etapa)}
                          className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary cursor-pointer"
                          title="Editar etapa"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => eliminarEtapa(etapa)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-on-surface-variant hover:text-red-600 cursor-pointer"
                          title="Eliminar etapa"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">tune</span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    {etapaEnEdicion ? 'Editar Etapa' : 'Nueva Etapa'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Define el nombre y color de la columna en tu embudo.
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
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Por Confirmar Pago"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-12 h-10 rounded-lg border border-slate-200 cursor-pointer"
                  />
                  <span className="text-xs font-mono text-slate-500">{color}</span>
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
