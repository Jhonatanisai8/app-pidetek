import React, { useState, useEffect } from 'react';

const URL_CATEGORIAS = 'http://localhost:8080/api/v1/categorias';

export function CategoriasView() {
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState('');

  // Modal Crear / Editar
  const [modalAbierto, setModalAbierto] = useState(false);
  const [categoriaEnEdicion, setCategoriaEnEdicion] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [formulario, setFormulario] = useState({
    nombre: '',
    descripcion: '',
    activo: true
  });

  const cargarCategorias = async () => {
    try {
      setCargando(true);
      setError(null);
      const res = await fetch(URL_CATEGORIAS);
      if (!res.ok) {
        throw new Error('No se pudo conectar con el servicio de categorías.');
      }
      const data = await res.json();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar categorías');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  const abrirModalCrear = () => {
    setCategoriaEnEdicion(null);
    setFormulario({
      nombre: '',
      descripcion: '',
      activo: true
    });
    setModalAbierto(true);
  };

  const abrirModalEditar = (cat) => {
    setCategoriaEnEdicion(cat);
    setFormulario({
      nombre: cat.nombre || '',
      descripcion: cat.descripcion || '',
      activo: cat.activo !== undefined ? cat.activo : true
    });
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) return;
    setModalAbierto(false);
    setCategoriaEnEdicion(null);
  };

  const manejarGuardar = async (e) => {
    e.preventDefault();
    if (!formulario.nombre.trim()) {
      alert('Por favor ingresa el nombre de la categoría.');
      return;
    }

    try {
      setGuardando(true);
      const payload = {
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim(),
        activo: formulario.activo
      };

      const url = categoriaEnEdicion ? `${URL_CATEGORIAS}/${categoriaEnEdicion.id}` : URL_CATEGORIAS;
      const metodo = categoriaEnEdicion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.mensaje || 'Ocurrió un error al guardar la categoría.');
      }

      await cargarCategorias();
      cerrarModal();
    } catch (err) {
      alert(err.message || 'Error al guardar');
    } finally {
      setGuardando(false);
    }
  };

  const alternarEstadoActivo = async (cat) => {
    try {
      const nuevoEstado = !cat.activo;
      await fetch(`${URL_CATEGORIAS}/${cat.id}/estado?activo=${nuevoEstado}`, {
        method: 'PATCH'
      });
      setCategorias((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, activo: nuevoEstado } : c))
      );
    } catch {
      alert('Error al cambiar el estado de la categoría.');
    }
  };

  const eliminarCategoria = async (cat) => {
    if (cat.cantidadProductos > 0) {
      alert(`No se puede eliminar la categoría "${cat.nombre}" porque tiene ${cat.cantidadProductos} producto(s) relacionado(s).`);
      return;
    }

    if (!window.confirm(`¿Estás seguro de eliminar la categoría "${cat.nombre}"?`)) return;

    try {
      const res = await fetch(`${URL_CATEGORIAS}/${cat.id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.mensaje || 'No se pudo eliminar la categoría.');
      }
      setCategorias((prev) => prev.filter((c) => c.id !== cat.id));
    } catch (err) {
      alert(err.message || 'Error al eliminar la categoría.');
    }
  };

  const categoriasFiltradas = categorias.filter((c) =>
    c.nombre?.toLowerCase().includes(filtro.toLowerCase()) ||
    c.descripcion?.toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
      {/* 1. ENCABEZADO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">category</span>
            Gestión de Categorías
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Organiza tus productos en categorías. Las categorías con productos asociados no pueden eliminarse.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={cargarCategorias}
            title="Recargar categorías"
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
            Nueva Categoría
          </button>
        </div>
      </div>

      {/* 2. BUSCADOR */}
      <div className="bg-surface-container-lowest p-2.5 px-3 rounded-xl shadow-sm border border-surface-container flex items-center gap-2">
        <span className="material-symbols-outlined text-on-surface-variant text-[20px]">search</span>
        <input
          type="text"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Buscar categoría por nombre o descripción..."
          className="bg-transparent border-none outline-none text-sm w-full text-on-surface placeholder:text-on-surface-variant/60"
        />
        {filtro && (
          <button onClick={() => setFiltro('')} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        )}
      </div>

      {/* 3. TABLA */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container overflow-hidden">
        {cargando && categorias.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined text-[36px] animate-spin text-primary">progress_activity</span>
            <p className="text-sm">Cargando categorías...</p>
          </div>
        ) : error ? (
          <div className="p-10 flex flex-col items-center justify-center gap-3 text-error text-center">
            <span className="material-symbols-outlined text-[40px]">error</span>
            <p className="font-semibold text-sm">{error}</p>
            <button
              onClick={cargarCategorias}
              className="px-4 py-1.5 bg-surface-container text-xs rounded-lg font-semibold hover:bg-surface-container-high text-on-surface cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        ) : categoriasFiltradas.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-3 text-on-surface-variant">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary mb-1">
              <span className="material-symbols-outlined text-[32px]">category</span>
            </div>
            <p className="text-base font-semibold text-on-surface">No se encontraron categorías</p>
            <p className="text-xs max-w-sm text-on-surface-variant">
              {filtro
                ? 'Intenta cambiar los términos de búsqueda.'
                : 'Aún no has creado ninguna categoría. Haz clic en "Nueva Categoría" para empezar.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant border-b border-surface-container font-semibold tracking-wider">
                <tr>
                  <th className="p-space-md">Categoría</th>
                  <th className="p-space-md">Descripción</th>
                  <th className="p-space-md text-center">Productos</th>
                  <th className="p-space-md text-center">Estado</th>
                  <th className="p-space-md text-right w-28">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {categoriasFiltradas.map((cat) => {
                  const tieneProductos = cat.cantidadProductos > 0;
                  return (
                    <tr key={cat.id} className="hover:bg-surface-container-low/40 transition-colors">
                      <td className="p-space-md font-semibold text-on-surface">{cat.nombre}</td>
                      <td className="p-space-md text-xs text-on-surface-variant max-w-md">
                        {cat.descripcion || '—'}
                      </td>
                      <td className="p-space-md text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-surface-container text-on-surface">
                          {cat.cantidadProductos}
                        </span>
                      </td>
                      <td className="p-space-md text-center">
                        <button
                          onClick={() => alternarEstadoActivo(cat)}
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-opacity hover:opacity-80 ${
                            cat.activo
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                          title="Haz clic para alternar estado"
                        >
                          {cat.activo ? 'Activo' : 'Inactivo'}
                        </button>
                      </td>
                      <td className="p-space-md text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => abrirModalEditar(cat)}
                            className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                            title="Editar categoría"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button
                            onClick={() => eliminarCategoria(cat)}
                            disabled={tieneProductos}
                            className={`p-1.5 rounded-lg transition-colors ${
                              tieneProductos
                                ? 'text-slate-300 cursor-not-allowed'
                                : 'hover:bg-red-50 text-on-surface-variant hover:text-red-600 cursor-pointer'
                            }`}
                            title={
                              tieneProductos
                                ? `No se puede eliminar: tiene ${cat.cantidadProductos} producto(s) relacionado(s)`
                                : 'Eliminar categoría'
                            }
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. MODAL CREAR / EDITAR CATEGORÍA */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-lg overflow-hidden flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">
                    {categoriaEnEdicion ? 'edit_square' : 'category'}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    {categoriaEnEdicion ? 'Editar Categoría' : 'Registrar Nueva Categoría'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Define el nombre y descripción para agrupar tus productos.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={cerrarModal}
                disabled={guardando}
                className="p-2 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={manejarGuardar} className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Nombre de la Categoría <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formulario.nombre}
                  onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                  placeholder="Ej: Polos Oversize"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Descripción <span className="text-slate-400 font-normal">(Opcional)</span>
                </label>
                <textarea
                  rows="2"
                  value={formulario.descripcion}
                  onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                  placeholder="Descripción breve de los productos en esta categoría..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all resize-none"
                />
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <div className="relative inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={formulario.activo}
                      onChange={(e) => setFormulario({ ...formulario, activo: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                  </div>
                  <span className="text-sm text-slate-700 font-medium">Categoría activa</span>
                </label>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={cerrarModal}
                    disabled={guardando}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando}
                    className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    {guardando ? (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
                        Guardando...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        {categoriaEnEdicion ? 'Actualizar' : 'Guardar Categoría'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
