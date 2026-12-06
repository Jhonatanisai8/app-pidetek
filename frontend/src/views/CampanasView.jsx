import React, { useState, useEffect, useRef } from 'react';

const URL_CAMPANAS = 'http://localhost:8080/api/v1/campanas';
const URL_LISTAS_CONTACTOS = 'http://localhost:8080/api/v1/listas-contactos';
const URL_CONTACTOS_CAMPANA = 'http://localhost:8080/api/v1/campanas/contactos';
const URL_PRODUCTOS = 'http://localhost:8080/api/v1/productos/activos';
const URL_SUBIR_IMAGEN = 'http://localhost:8080/api/v1/productos/subir-imagen';
const URL_BASE_BACKEND = 'http://localhost:8080';

export function CampanasView() {
  const [campanas, setCampanas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [listasContactos, setListasContactos] = useState([]);
  const [listaSeleccionadaId, setListaSeleccionadaId] = useState('');
  const [contactos, setContactos] = useState([]);
  const [contactosSeleccionados, setContactosSeleccionados] = useState([]);
  const [filtroContacto, setFiltroContacto] = useState('');
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  const [formulario, setFormulario] = useState({
    titulo: '',
    mensaje: '',
    imagenUrl: '',
    intervaloSegundos: '30'
  });

  const inputFileRef = useRef(null);

  const cargarCampanas = async () => {
    try {
      const res = await fetch(URL_CAMPANAS);
      if (res.ok) {
        const data = await res.json();
        setCampanas(Array.isArray(data) ? data : []);
      }
    } catch {
      // Silencioso en polling
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCampanas();
    fetch(URL_PRODUCTOS)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setProductos(data);
      })
      .catch(() => {});

    fetch(URL_LISTAS_CONTACTOS)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setListasContactos(data);
      })
      .catch(() => {});

    fetch(URL_CONTACTOS_CAMPANA)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          setContactos(data);
          setContactosSeleccionados(data.map((c) => c.id));
        }
      })
      .catch(() => {});

    const interval = setInterval(cargarCampanas, 3000);
    return () => clearInterval(interval);
  }, []);

  const manejarSeleccionArchivo = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    try {
      setSubiendoImagen(true);
      const dataForm = new FormData();
      dataForm.append('archivo', archivo);

      const res = await fetch(URL_SUBIR_IMAGEN, {
        method: 'POST',
        body: dataForm
      });
      if (!res.ok) throw new Error('Error al subir imagen');
      const data = await res.json();
      if (data.url) {
        setFormulario((prev) => ({ ...prev, imagenUrl: data.url }));
      }
    } catch (err) {
      alert('No se pudo subir la imagen: ' + err.message);
    } finally {
      setSubiendoImagen(false);
      if (inputFileRef.current) inputFileRef.current.value = '';
    }
  };

  const manejarIniciarCampana = async (e) => {
    e.preventDefault();
    if (!formulario.titulo.trim() || !formulario.mensaje.trim()) {
      alert('Completa el título y el mensaje de la campaña.');
      return;
    }

    const intervalo = parseInt(formulario.intervaloSegundos, 10);
    if (isNaN(intervalo) || intervalo < 5) {
      alert('El intervalo mínimo recomendado es de 5 segundos (por defecto 30s).');
      return;
    }

    try {
      setEnviando(true);
      const res = await fetch(URL_CAMPANAS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: formulario.titulo.trim(),
          mensaje: formulario.mensaje.trim(),
          imagenUrl: formulario.imagenUrl || null,
          intervaloSegundos: intervalo,
          listaContactosId: listaSeleccionadaId ? Number(listaSeleccionadaId) : null,
          contactoIds: listaSeleccionadaId ? null : contactosSeleccionados
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.mensaje || 'No se pudo iniciar la campaña.');
      }

      await cargarCampanas();
      setModalAbierto(false);
      setFormulario({ titulo: '', mensaje: '', imagenUrl: '', intervaloSegundos: '30' });
    } catch (err) {
      alert(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const cancelarCampana = async (id) => {
    if (!window.confirm('¿Deseas detener esta campaña en curso?')) return;
    try {
      await fetch(`${URL_CAMPANAS}/${id}/cancelar`, { method: 'POST' });
      await cargarCampanas();
    } catch {
      alert('Error al cancelar la campaña.');
    }
  };

  const formatearUrlImagen = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${URL_BASE_BACKEND}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">campaign</span>
            Campañas Masivas WhatsApp
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Envía ofertas a todos tus contactos con pausas configurables (ej. 30 segundos) para evitar bloqueos.
          </p>
        </div>
        <button
          onClick={() => setModalAbierto(true)}
          className="bg-[#87FF65] text-[#2A2B2E] border border-[#87FF65] font-bold px-4 py-2.5 rounded-lg hover:bg-[#ACEB98] transition-colors inline-flex items-center gap-2 shadow-xs cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[20px]">send</span>
          Nueva Campaña
        </button>
      </div>

      {/* Lista de Campañas */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container overflow-hidden">
        {cargando && campanas.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined text-[36px] animate-spin text-primary">progress_activity</span>
            <p className="text-sm">Cargando campañas...</p>
          </div>
        ) : campanas.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-3 text-on-surface-variant">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary mb-1">
              <span className="material-symbols-outlined text-[32px]">campaign</span>
            </div>
            <p className="text-base font-semibold text-on-surface">Aún no has lanzado campañas</p>
            <p className="text-xs max-w-sm text-on-surface-variant">
              Crea tu primera difusión masiva para enviar promociones a todos tus clientes registrados.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant border-b border-surface-container font-semibold tracking-wider">
                <tr>
                  <th className="p-space-md">Campaña</th>
                  <th className="p-space-md">Intervalo</th>
                  <th className="p-space-md">Progreso</th>
                  <th className="p-space-md text-center">Estado</th>
                  <th className="p-space-md text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {campanas.map((c) => {
                  const procesados = (c.enviados || 0) + (c.fallidos || 0);
                  const porcentaje = c.totalContactos > 0 ? Math.round((procesados / c.totalContactos) * 100) : 0;

                  return (
                    <tr key={c.id} className="hover:bg-surface-container-low/40 transition-colors">
                      <td className="p-space-md max-w-sm">
                        <div className="font-semibold text-on-surface">{c.titulo}</div>
                        <div className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">{c.mensaje}</div>
                      </td>
                      <td className="p-space-md font-mono text-xs text-on-surface-variant">
                        Cada {c.intervaloSegundos}s
                      </td>
                      <td className="p-space-md w-56">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-on-surface">
                            {c.enviados} / {c.totalContactos} enviados
                          </span>
                          <span className="font-mono text-on-surface-variant">{porcentaje}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div
                            className="h-full bg-secondary transition-all duration-500"
                            style={{ width: `${porcentaje}%` }}
                          />
                        </div>
                        {c.fallidos > 0 && (
                          <span className="text-[11px] text-red-600 mt-0.5 block">
                            {c.fallidos} fallido(s)
                          </span>
                        )}
                      </td>
                      <td className="p-space-md text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            c.estado === 'COMPLETADA'
                              ? 'bg-emerald-100 text-emerald-800'
                              : c.estado === 'CANCELADA'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {c.estado}
                        </span>
                      </td>
                      <td className="p-space-md text-right">
                        {c.estado === 'EN_PROGRESO' ? (
                          <button
                            onClick={() => cancelarCampana(c.id)}
                            className="px-3 py-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold cursor-pointer"
                          >
                            Detener
                          </button>
                        ) : (
                          <span className="text-xs text-on-surface-variant">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nueva Campaña */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">campaign</span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    Lanzar Nueva Campaña Masiva
                  </h2>
                  <p className="text-xs text-slate-500">
                    Se enviará a todos tus contactos registrados respetando la pausa anti-baneo.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => !enviando && setModalAbierto(false)}
                className="p-2 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <form onSubmit={manejarIniciarCampana} className="p-6 flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-8 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Título de la Campaña <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formulario.titulo}
                    onChange={(e) => setFormulario({ ...formulario, titulo: e.target.value })}
                    placeholder="Ej: Promo Fin de Semana Blusas Suplex"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
                <div className="md:col-span-4 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Pausa entre envíos (seg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="5"
                    required
                    value={formulario.intervaloSegundos}
                    onChange={(e) => setFormulario({ ...formulario, intervaloSegundos: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-mono font-semibold text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
              </div>

              {/* Imagen opcional: elegir de producto o subir */}
              <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300">
                <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center overflow-hidden flex-shrink-0">
                  {formulario.imagenUrl ? (
                    <img src={formatearUrlImagen(formulario.imagenUrl)} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-slate-300 text-[24px]">add_a_photo</span>
                  )}
                </div>
                <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <input type="file" ref={inputFileRef} onChange={manejarSeleccionArchivo} accept="image/*" className="hidden" />
                  <button
                    type="button"
                    onClick={() => inputFileRef.current?.click()}
                    disabled={subiendoImagen}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs text-xs font-semibold text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px] text-primary">upload</span>
                    {subiendoImagen ? 'Subiendo...' : 'Subir imagen'}
                  </button>
                  <select
                    value={formulario.imagenUrl}
                    onChange={(e) => setFormulario({ ...formulario, imagenUrl: e.target.value })}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 cursor-pointer max-w-xs"
                  >
                    <option value="">-- O elegir foto de un producto --</option>
                    {productos
                      .filter((p) => p.imagenUrl)
                      .map((p) => (
                        <option key={p.id} value={p.imagenUrl}>
                          {p.nombre}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Lista de Contactos <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={listaSeleccionadaId}
                  onChange={(e) => setListaSeleccionadaId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary cursor-pointer"
                >
                  <option value="">-- Selecciona una lista de contactos --</option>
                  {listasContactos.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre} ({Array.isArray(l.contactos) ? l.contactos.length : 0} contactos)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Mensaje de la Oferta <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows="3"
                  required
                  value={formulario.mensaje}
                  onChange={(e) => setFormulario({ ...formulario, mensaje: e.target.value })}
                  placeholder="¡Hola! 🔥 Tenemos nueva colección de Blusas Coreanas y Suplex con precio especial..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  disabled={enviando}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={enviando || subiendoImagen}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 shadow-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                  {enviando ? 'Iniciando...' : 'Iniciar Campaña'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
