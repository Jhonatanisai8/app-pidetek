import React, { useState, useEffect } from 'react';

const URL_CONTACTOS = 'http://localhost:8080/api/v1/contactos';

export function ContactosView() {
  const [contactos, setContactos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [contactoEnEdicion, setContactoEnEdicion] = useState(null);
  const [nombreEditado, setNombreEditado] = useState('');
  const [telefonoNuevo, setTelefonoNuevo] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [exportando, setExportando] = useState(false);
  const [paginaActual, setPaginaActual] = useState(1);
  const elementosPorPagina = 10;

  const cargarContactos = async () => {
    try {
      setCargando(true);
      const res = await fetch(URL_CONTACTOS);
      if (res.ok) {
        const data = await res.json();
        setContactos(Array.isArray(data) ? data : []);
      }
    } catch {
      // Silencioso
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarContactos();
  }, []);

  const exportarExcel = async () => {
    try {
      setExportando(true);
      const res = await fetch(`${URL_CONTACTOS}/exportar-excel`);
      if (!res.ok) {
        throw new Error('No se pudo generar el archivo Excel.');
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = 'contactos-vendebot.xlsx';
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(err.message || 'Error al exportar Excel.');
    } finally {
      setExportando(false);
    }
  };

  const abrirModalCrear = () => {
    setContactoEnEdicion(null);
    setNombreEditado('');
    setTelefonoNuevo('');
    setModalAbierto(true);
  };

  const abrirModalEditar = (contacto) => {
    setContactoEnEdicion(contacto);
    setNombreEditado(contacto.nombre || '');
    setTelefonoNuevo(contacto.numeroTelefono || '');
    setModalAbierto(true);
  };

  const manejarGuardar = async (e) => {
    e.preventDefault();
    if (!nombreEditado.trim()) return;

    try {
      setGuardando(true);
      if (contactoEnEdicion) {
        const res = await fetch(`${URL_CONTACTOS}/${contactoEnEdicion.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nombre: nombreEditado.trim() })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.mensaje || 'No se pudo actualizar el contacto.');
        }
        const actualizado = await res.json();
        setContactos((prev) =>
          prev.map((c) => (c.id === actualizado.id ? actualizado : c))
        );
      } else {
        const res = await fetch(URL_CONTACTOS, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: nombreEditado.trim(),
            numeroTelefono: telefonoNuevo.trim()
          })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.mensaje || 'No se pudo crear el contacto.');
        }
        const creado = await res.json();
        setContactos((prev) => [creado, ...prev]);
      }

      setModalAbierto(false);
      setContactoEnEdicion(null);
    } catch (err) {
      alert(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const contactosFiltrados = contactos.filter((c) =>
    (c.nombre || '').toLowerCase().includes(filtro.toLowerCase()) ||
    (c.numeroTelefono || '').includes(filtro) ||
    (c.jid || '').toLowerCase().includes(filtro.toLowerCase())
  );

  const totalPaginas = Math.max(1, Math.ceil(contactosFiltrados.length / elementosPorPagina));
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const contactosPaginados = contactosFiltrados.slice(
    (paginaSegura - 1) * elementosPorPagina,
    paginaSegura * elementosPorPagina
  );

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">contacts</span>
            Directorio de Contactos
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Todos los clientes que te escriben por WhatsApp se guardan aquí automáticamente. Edita sus nombres para identificarlos mejor.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            onClick={cargarContactos}
            title="Recargar contactos"
            className="p-2.5 rounded-lg border border-slate-500/40 hover:border-[#ACEB98] hover:bg-surface-container-low text-on-surface transition-colors flex items-center justify-center cursor-pointer"
          >
            <span className={`material-symbols-outlined text-[20px] ${cargando ? 'animate-spin' : ''}`}>
              refresh
            </span>
          </button>
          <button
            onClick={exportarExcel}
            disabled={exportando}
            className="px-4 py-2.5 rounded-lg border border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-[#ACEB98] font-semibold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[19px]">download</span>
            {exportando ? 'Exportando...' : 'Exportar Excel'}
          </button>
          <button
            onClick={abrirModalCrear}
            className="bg-[#87FF65] text-[#2A2B2E] border border-[#87FF65] font-bold px-4 py-2.5 rounded-lg hover:bg-[#ACEB98] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[20px]">person_add</span>
            Nuevo Contacto
          </button>
        </div>
      </div>

      {/* Buscador */}
      <div className="bg-surface-container-lowest p-2.5 px-3 rounded-xl shadow-sm border border-surface-container flex items-center gap-2">
        <span className="material-symbols-outlined text-on-surface-variant text-[20px]">search</span>
        <input
          type="text"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Buscar contacto por nombre o número de teléfono..."
          className="bg-transparent border-none outline-none text-sm w-full text-on-surface placeholder:text-on-surface-variant/60"
        />
        {filtro && (
          <button onClick={() => setFiltro('')} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}
      </div>

      {/* Tabla */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container overflow-hidden">
        {cargando && contactos.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined text-[36px] animate-spin text-primary">progress_activity</span>
            <p className="text-sm">Cargando contactos...</p>
          </div>
        ) : contactosFiltrados.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-3 text-on-surface-variant">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary mb-1">
              <span className="material-symbols-outlined text-[32px]">contacts</span>
            </div>
            <p className="text-base font-semibold text-on-surface">No se encontraron contactos</p>
            <p className="text-xs max-w-sm text-on-surface-variant">
              {filtro
                ? 'Intenta con otro nombre o número.'
                : 'Cuando alguien te escriba por WhatsApp aparecerá aquí automáticamente.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant border-b border-surface-container font-semibold tracking-wider">
                <tr>
                  <th className="p-space-md">Nombre / Usuario</th>
                  <th className="p-space-md">Teléfono</th>
                  <th className="p-space-md">JID WhatsApp</th>
                  <th className="p-space-md text-right w-24">Editar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {contactosPaginados.map((c) => {
                  const inicial = c.nombre ? c.nombre.trim()[0].toUpperCase() : 'C';
                  return (
                    <tr key={c.id} className="hover:bg-surface-container-low/40 transition-colors">
                      <td className="p-space-md">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary text-[#87FF65] flex items-center justify-center font-bold text-sm flex-shrink-0">
                            {inicial}
                          </div>
                          <span className="font-semibold text-on-surface">{c.nombre || 'Sin nombre'}</span>
                        </div>
                      </td>
                      <td className="p-space-md font-mono text-xs text-on-surface">
                        {c.numeroTelefono ? `+${c.numeroTelefono}` : '—'}
                      </td>
                      <td className="p-space-md font-mono text-xs text-on-surface-variant">
                        {c.jid}
                      </td>
                      <td className="p-space-md text-right">
                        <button
                          onClick={() => abrirModalEditar(c)}
                          className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                          title="Editar nombre del contacto"
                        >
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {totalPaginas > 1 && (
              <div className="px-space-md py-3 border-t border-surface-container flex items-center justify-between text-xs text-on-surface-variant">
                <span>
                  Mostrando {(paginaSegura - 1) * elementosPorPagina + 1} -{' '}
                  {Math.min(paginaSegura * elementosPorPagina, contactosFiltrados.length)} de{' '}
                  {contactosFiltrados.length} contactos
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                    disabled={paginaSegura === 1}
                    className="px-3 py-1 rounded-lg border border-surface-container hover:bg-surface-container disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Anterior
                  </button>
                  <span className="font-semibold text-on-surface">
                    Página {paginaSegura} de {totalPaginas}
                  </span>
                  <button
                    onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
                    disabled={paginaSegura === totalPaginas}
                    className="px-3 py-1 rounded-lg border border-surface-container hover:bg-surface-container disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal Editar Nombre */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">edit</span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    {contactoEnEdicion ? 'Editar Contacto' : 'Nuevo Contacto'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {contactoEnEdicion
                      ? `+${contactoEnEdicion.numeroTelefono || contactoEnEdicion.jid}`
                      : 'Agrega un cliente manualmente a tu directorio.'}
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
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Nombre o Alias del Cliente <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={nombreEditado}
                  onChange={(e) => setNombreEditado(e.target.value)}
                  placeholder="Ej: María Pérez (Clienta VIP)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                />
              </div>

              {!contactoEnEdicion && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Número de WhatsApp (con código de país) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={telefonoNuevo}
                    onChange={(e) => setTelefonoNuevo(e.target.value)}
                    placeholder="Ej: 51987654321"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-mono text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
              )}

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
                  {guardando ? 'Guardando...' : 'Guardar Nombre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
