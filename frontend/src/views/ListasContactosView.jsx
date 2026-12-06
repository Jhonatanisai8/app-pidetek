import React, { useState, useEffect } from 'react';

const URL_LISTAS = 'http://localhost:8080/api/v1/listas-contactos';
const URL_CONTACTOS = 'http://localhost:8080/api/v1/campanas/contactos';

export function ListasContactosView() {
  const [listas, setListas] = useState([]);
  const [contactos, setContactos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [listaEnEdicion, setListaEnEdicion] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroContacto, setFiltroContacto] = useState('');

  const [formulario, setFormulario] = useState({
    nombre: '',
    descripcion: '',
    contactoIds: []
  });

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [resListas, resContactos] = await Promise.all([
        fetch(URL_LISTAS),
        fetch(URL_CONTACTOS)
      ]);
      if (resListas.ok) {
        const dataL = await resListas.json();
        setListas(Array.isArray(dataL) ? dataL : []);
      }
      if (resContactos.ok) {
        const dataC = await resContactos.json();
        setContactos(Array.isArray(dataC) ? dataC : []);
      }
    } catch {
      // Silencioso
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const abrirModalCrear = () => {
    setListaEnEdicion(null);
    setFormulario({ nombre: '', descripcion: '', contactoIds: [] });
    setFiltroContacto('');
    setModalAbierto(true);
  };

  const abrirModalEditar = (lista) => {
    setListaEnEdicion(lista);
    setFormulario({
      nombre: lista.nombre || '',
      descripcion: lista.descripcion || '',
      contactoIds: Array.isArray(lista.contactos) ? lista.contactos.map((c) => c.id) : []
    });
    setFiltroContacto('');
    setModalAbierto(true);
  };

  const manejarGuardar = async (e) => {
    e.preventDefault();
    if (!formulario.nombre.trim()) {
      alert('El nombre de la lista es obligatorio.');
      return;
    }

    try {
      setGuardando(true);
      const url = listaEnEdicion ? `${URL_LISTAS}/${listaEnEdicion.id}` : URL_LISTAS;
      const metodo = listaEnEdicion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formulario.nombre.trim(),
          descripcion: formulario.descripcion.trim(),
          contactoIds: formulario.contactoIds
        })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.mensaje || 'Error al guardar la lista.');
      }

      await cargarDatos();
      setModalAbierto(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const eliminarLista = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar la lista "${nombre}"?`)) return;
    try {
      await fetch(`${URL_LISTAS}/${id}`, { method: 'DELETE' });
      setListas((prev) => prev.filter((l) => l.id !== id));
    } catch {
      alert('Error al eliminar la lista.');
    }
  };

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">group_add</span>
            Listas de Contactos para Campañas
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Crea grupos segmentados de clientes (ej. VIP, Mayoristas, Blusas) para enviarles campañas específicas.
          </p>
        </div>
        <button
          onClick={abrirModalCrear}
          className="bg-[#87FF65] text-[#2A2B2E] border border-[#87FF65] font-bold px-4 py-2.5 rounded-lg hover:bg-[#ACEB98] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Nueva Lista
        </button>
      </div>

      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container overflow-hidden">
        {cargando && listas.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined text-[36px] animate-spin text-primary">progress_activity</span>
            <p className="text-sm">Cargando listas...</p>
          </div>
        ) : listas.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-3 text-on-surface-variant">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary mb-1">
              <span className="material-symbols-outlined text-[32px]">group_add</span>
            </div>
            <p className="text-base font-semibold text-on-surface">Aún no tienes listas creadas</p>
            <p className="text-xs max-w-sm text-on-surface-variant">
              Crea tu primera lista de contactos para organizar a tus clientes y usarla en tus campañas masivas.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant border-b border-surface-container font-semibold tracking-wider">
                <tr>
                  <th className="p-space-md">Nombre de la Lista</th>
                  <th className="p-space-md">Descripción</th>
                  <th className="p-space-md text-center">Contactos</th>
                  <th className="p-space-md text-right w-28">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {listas.map((lista) => (
                  <tr key={lista.id} className="hover:bg-surface-container-low/40 transition-colors">
                    <td className="p-space-md font-semibold text-on-surface">{lista.nombre}</td>
                    <td className="p-space-md text-xs text-on-surface-variant">{lista.descripcion || '—'}</td>
                    <td className="p-space-md text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-secondary-container text-on-secondary-container">
                        {Array.isArray(lista.contactos) ? lista.contactos.length : 0}
                      </span>
                    </td>
                    <td className="p-space-md text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => abrirModalEditar(lista)}
                          className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary cursor-pointer"
                          title="Editar lista"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button
                          onClick={() => eliminarLista(lista.id, lista.nombre)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-on-surface-variant hover:text-red-600 cursor-pointer"
                          title="Eliminar lista"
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
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">group_add</span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    {listaEnEdicion ? 'Editar Lista de Contactos' : 'Nueva Lista de Contactos'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Selecciona los clientes que formarán parte de esta lista.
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

            <form onSubmit={manejarGuardar} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Nombre de la Lista <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formulario.nombre}
                    onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                    placeholder="Ej: Clientes VIP Lima"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Descripción <span className="text-slate-400 font-normal">(Opcional)</span>
                  </label>
                  <input
                    type="text"
                    value={formulario.descripcion}
                    onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                    placeholder="Ej: Compradores frecuentes"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Contactos en esta lista ({formulario.contactoIds.length} seleccionados)
                  </label>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setFormulario((p) => ({ ...p, contactoIds: contactos.map((c) => c.id) }))}
                      className="text-primary font-semibold hover:underline cursor-pointer"
                    >
                      Todos
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setFormulario((p) => ({ ...p, contactoIds: [] }))}
                      className="text-slate-500 hover:underline cursor-pointer"
                    >
                      Ninguno
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={filtroContacto}
                  onChange={(e) => setFiltroContacto(e.target.value)}
                  placeholder="Buscar contacto..."
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-primary"
                />
                <div className="max-h-40 overflow-y-auto border border-slate-200 rounded-xl divide-y divide-slate-100 bg-white">
                  {contactos.length === 0 ? (
                    <div className="p-4 text-xs text-slate-400 text-center">No hay contactos registrados aún.</div>
                  ) : (
                    contactos
                      .filter((c) =>
                        (c.nombre || '').toLowerCase().includes(filtroContacto.toLowerCase()) ||
                        (c.numeroTelefono || '').includes(filtroContacto)
                      )
                      .map((c) => {
                        const marcado = formulario.contactoIds.includes(c.id);
                        return (
                          <label key={c.id} className="flex items-center gap-2.5 px-3 py-2 hover:bg-slate-50 cursor-pointer text-xs">
                            <input
                              type="checkbox"
                              checked={marcado}
                              onChange={() =>
                                setFormulario((prev) => ({
                                  ...prev,
                                  contactoIds: marcado
                                    ? prev.contactoIds.filter((id) => id !== c.id)
                                    : [...prev.contactoIds, c.id]
                                }))
                              }
                              className="w-3.5 h-3.5 accent-primary cursor-pointer"
                            />
                            <span className="font-semibold text-slate-800 truncate">{c.nombre || 'Sin nombre'}</span>
                            <span className="text-slate-400 font-mono ml-auto">{c.numeroTelefono || c.jid}</span>
                          </label>
                        );
                      })
                  )}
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
                  {guardando ? 'Guardando...' : 'Guardar Lista'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
