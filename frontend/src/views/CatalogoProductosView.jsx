import React, { useState, useEffect, useRef } from 'react';

const URL_PRODUCTOS = 'http://localhost:8080/api/v1/productos';
const URL_CATEGORIAS_ACTIVAS = 'http://localhost:8080/api/v1/categorias/activas';
const URL_SUBIR_IMAGEN = 'http://localhost:8080/api/v1/productos/subir-imagen';
const URL_BASE_BACKEND = 'http://localhost:8080';

export function CatalogoProductosView() {
  const [productos, setProductos] = useState([]);
  const [categoriasDisponibles, setCategoriasDisponibles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');

  // Modal de Crear / Editar
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEnEdicion, setProductoEnEdicion] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [subiendoImagen, setSubiendoImagen] = useState(false);

  // Formulario
  const [formulario, setFormulario] = useState({
    nombre: '',
    descripcion: '',
    codigo: '',
    precio: '',
    stock: '',
    categoria: '',
    tallas: '',
    colores: '',
    material: '',
    imagenUrl: '',
    activo: true
  });

  const inputFileRef = useRef(null);

  // Cargar productos del Backend
  const cargarProductos = async () => {
    try {
      setCargando(true);
      setError(null);
      const res = await fetch(URL_PRODUCTOS);
      if (!res.ok) {
        throw new Error('No se pudo conectar con el servicio de productos.');
      }
      const data = await res.json();
      setProductos(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Error al cargar productos');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarProductos();
    fetch(URL_CATEGORIAS_ACTIVAS)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setCategoriasDisponibles(data);
      })
      .catch(() => {});
  }, []);

  const abrirModalCrear = () => {
    setProductoEnEdicion(null);
    setFormulario({
      nombre: '',
      descripcion: '',
      codigo: '',
      precio: '',
      stock: '10',
      categoria: 'General',
      tallas: '',
      colores: '',
      material: '',
      imagenUrl: '',
      activo: true
    });
    setModalAbierto(true);
  };

  const abrirModalEditar = (prod) => {
    setProductoEnEdicion(prod);
    setFormulario({
      nombre: prod.nombre || '',
      descripcion: prod.descripcion || '',
      codigo: prod.codigo || '',
      precio: prod.precio !== undefined ? String(prod.precio) : '',
      stock: prod.stock !== undefined ? String(prod.stock) : '0',
      categoria: prod.categoria || 'General',
      tallas: prod.tallas || '',
      colores: prod.colores || '',
      material: prod.material || '',
      imagenUrl: prod.imagenUrl || '',
      activo: prod.activo !== undefined ? prod.activo : true
    });
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando || subiendoImagen) return;
    setModalAbierto(false);
    setProductoEnEdicion(null);
  };

  // Subir archivo a la carpeta /uploads del backend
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

      if (!res.ok) {
        throw new Error('Error al subir la imagen.');
      }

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

  const manejarGuardar = async (e) => {
    e.preventDefault();
    if (!formulario.nombre.trim()) {
      alert('Por favor ingrese el nombre del producto.');
      return;
    }
    const precioNum = parseFloat(formulario.precio);
    if (isNaN(precioNum) || precioNum < 0) {
      alert('Ingrese un precio válido.');
      return;
    }
    const stockNum = parseInt(formulario.stock, 10);
    if (isNaN(stockNum) || stockNum < 0) {
      alert('Ingrese un stock válido.');
      return;
    }

    try {
      setGuardando(true);
      const payload = {
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim(),
        codigo: formulario.codigo.trim(),
        precio: precioNum,
        stock: stockNum,
        categoria: formulario.categoria.trim() || 'General',
        tallas: formulario.tallas.trim(),
        colores: formulario.colores.trim(),
        material: formulario.material.trim(),
        imagenUrl: formulario.imagenUrl,
        activo: formulario.activo
      };

      const url = productoEnEdicion ? `${URL_PRODUCTOS}/${productoEnEdicion.id}` : URL_PRODUCTOS;
      const metodo = productoEnEdicion ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error('Ocurrió un error al guardar el producto.');
      }

      await cargarProductos();
      cerrarModal();
    } catch (err) {
      alert(err.message || 'Error al guardar');
    } finally {
      setGuardando(false);
    }
  };

  const alternarEstadoActivo = async (prod) => {
    try {
      const nuevoEstado = !prod.activo;
      await fetch(`${URL_PRODUCTOS}/${prod.id}/estado?activo=${nuevoEstado}`, {
        method: 'PATCH'
      });
      setProductos((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, activo: nuevoEstado } : p))
      );
    } catch (err) {
      alert('Error al cambiar el estado del producto.');
    }
  };

  const eliminarProducto = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar el producto "${nombre}"?`)) return;
    try {
      await fetch(`${URL_PRODUCTOS}/${id}`, { method: 'DELETE' });
      setProductos((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert('Error al eliminar el producto.');
    }
  };

  // Obtener categorías únicas
  const categorias = ['Todas', ...new Set(productos.map((p) => p.categoria).filter(Boolean))];

  // Filtrado
  const productosFiltrados = productos.filter((p) => {
    const coincideTexto =
      p.nombre?.toLowerCase().includes(filtro.toLowerCase()) ||
      p.descripcion?.toLowerCase().includes(filtro.toLowerCase()) ||
      p.codigo?.toLowerCase().includes(filtro.toLowerCase()) ||
      p.categoria?.toLowerCase().includes(filtro.toLowerCase());

    const coincideCategoria = filtroCategoria === 'Todas' || p.categoria === filtroCategoria;
    return coincideTexto && coincideCategoria;
  });

  const formatearUrlImagen = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    if (url.startsWith('/')) return `${URL_BASE_BACKEND}${url}`;
    return `${URL_BASE_BACKEND}/${url}`;
  };

  return (
    <div className="px-space-lg py-space-lg flex flex-col gap-space-lg">
      
      {/* 1. ENCABEZADO Y ACCIONES */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md bg-surface-container-lowest p-space-lg rounded-xl shadow-sm border border-surface-container">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[28px]">inventory_2</span>
            Catálogo Comercial de Productos
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Registra y gestiona los productos, fotos, precios y stock que tu negocio ofrece.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={cargarProductos}
            title="Recargar catálogo"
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
            Nuevo Producto
          </button>
        </div>
      </div>

      {/* 2. FILTROS Y BÚSQUEDA */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="bg-surface-container-lowest p-2.5 px-3 rounded-xl shadow-sm border border-surface-container flex items-center gap-2 flex-1 w-full">
          <span className="material-symbols-outlined text-on-surface-variant text-[20px]">search</span>
          <input
            type="text"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            placeholder="Buscar por nombre, código o descripción..."
            className="bg-transparent border-none outline-none text-sm w-full text-on-surface placeholder:text-on-surface-variant/60"
          />
          {filtro && (
            <button onClick={() => setFiltro('')} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>

        {/* Selector de Categoría */}
        <div className="bg-surface-container-lowest p-2.5 px-3 rounded-xl shadow-sm border border-surface-container flex items-center gap-2 w-full sm:w-auto">
          <span className="material-symbols-outlined text-on-surface-variant text-[20px]">category</span>
          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            className="bg-transparent border-none outline-none text-sm text-on-surface font-medium cursor-pointer"
          >
            {categorias.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. TABLA DE PRODUCTOS */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm border border-surface-container overflow-hidden">
        {cargando && productos.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-on-surface-variant">
            <span className="material-symbols-outlined text-[36px] animate-spin text-primary">progress_activity</span>
            <p className="text-sm">Cargando catálogo de productos...</p>
          </div>
        ) : error ? (
          <div className="p-10 flex flex-col items-center justify-center gap-3 text-error text-center">
            <span className="material-symbols-outlined text-[40px]">error</span>
            <p className="font-semibold text-sm">{error}</p>
            <button
              onClick={cargarProductos}
              className="px-4 py-1.5 bg-surface-container text-xs rounded-lg font-semibold hover:bg-surface-container-high text-on-surface cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-center gap-3 text-on-surface-variant">
            <div className="w-16 h-16 rounded-full bg-surface-container flex items-center justify-center text-primary mb-1">
              <span className="material-symbols-outlined text-[32px]">inventory_2</span>
            </div>
            <p className="text-base font-semibold text-on-surface">No se encontraron productos</p>
            <p className="text-xs max-w-sm text-on-surface-variant">
              {filtro || filtroCategoria !== 'Todas'
                ? 'Intenta cambiar los términos de búsqueda o el filtro de categoría.'
                : 'Aún no has registrado ningún producto. Haz clic en "Nuevo Producto" para empezar.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant border-b border-surface-container font-semibold tracking-wider">
                <tr>
                  <th className="p-space-md w-16">Foto</th>
                  <th className="p-space-md">Producto / Descripción</th>
                  <th className="p-space-md">Código</th>
                  <th className="p-space-md">Categoría</th>
                  <th className="p-space-md text-right">Precio</th>
                  <th className="p-space-md text-center">Stock</th>
                  <th className="p-space-md text-center">Estado</th>
                  <th className="p-space-md text-right w-28">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container">
                {productosFiltrados.map((p) => {
                  const urlImg = formatearUrlImagen(p.imagenUrl);
                  return (
                    <tr key={p.id} className="hover:bg-surface-container-low/40 transition-colors">
                      {/* FOTO */}
                      <td className="p-space-md">
                        <div className="w-12 h-12 rounded-lg bg-surface-container flex items-center justify-center overflow-hidden border border-surface-container flex-shrink-0">
                          {urlImg ? (
                            <img
                              src={urlImg}
                              alt={p.nombre}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="material-symbols-outlined text-on-surface-variant/50 text-[22px]">
                              image
                            </span>
                          )}
                        </div>
                      </td>

                      {/* NOMBRE Y DESCRIPCION */}
                      <td className="p-space-md max-w-xs">
                        <div className="font-semibold text-on-surface text-sm">{p.nombre}</div>
                        {p.descripcion && (
                          <div className="text-xs text-on-surface-variant line-clamp-1 mt-0.5">
                            {p.descripcion}
                          </div>
                        )}
                      </td>

                      {/* CODIGO */}
                      <td className="p-space-md text-xs font-mono text-on-surface-variant">
                        {p.codigo || '—'}
                      </td>

                      {/* CATEGORIA */}
                      <td className="p-space-md">
                        <span className="bg-surface-container text-on-surface px-2.5 py-1 rounded-md text-xs font-medium">
                          {p.categoria || 'General'}
                        </span>
                      </td>

                      {/* PRECIO */}
                      <td className="p-space-md text-right font-bold text-primary text-sm font-mono">
                        S/ {Number(p.precio || 0).toFixed(2)}
                      </td>

                      {/* STOCK */}
                      <td className="p-space-md text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono ${
                            p.stock > 5
                              ? 'bg-secondary-container text-on-secondary-container'
                              : p.stock > 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {p.stock}
                        </span>
                      </td>

                      {/* ESTADO */}
                      <td className="p-space-md text-center">
                        <button
                          onClick={() => alternarEstadoActivo(p)}
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-opacity hover:opacity-80 ${
                            p.activo
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                          title="Haz clic para alternar estado"
                        >
                          {p.activo ? 'Activo' : 'Inactivo'}
                        </button>
                      </td>

                      {/* ACCIONES */}
                      <td className="p-space-md text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => abrirModalEditar(p)}
                            className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                            title="Editar producto"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                          </button>
                          <button
                            onClick={() => eliminarProducto(p.id, p.nombre)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-on-surface-variant hover:text-red-600 transition-colors cursor-pointer"
                            title="Eliminar producto"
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

      {/* 4. MODAL CREAR / EDITAR PRODUCTO */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 w-full max-w-2xl overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50/80 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">
                    {productoEnEdicion ? 'edit_square' : 'inventory_2'}
                  </span>
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 leading-tight">
                    {productoEnEdicion ? 'Editar Producto' : 'Registrar Nuevo Producto'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Completa la ficha comercial para mostrarlo en tu catálogo.
                  </p>
                </div>
              </div>
              <button
                onClick={cerrarModal}
                disabled={guardando || subiendoImagen}
                className="p-2 rounded-lg hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={manejarGuardar} className="p-6 flex flex-col gap-5">
              
              {/* Fila 1: Foto del Producto + Nombre */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                
                {/* Tarjeta de Imagen */}
                <div className="md:col-span-5 flex items-center gap-3.5 p-3 rounded-xl bg-slate-50 border border-dashed border-slate-300">
                  <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                    {formulario.imagenUrl ? (
                      <img
                        src={formatearUrlImagen(formulario.imagenUrl)}
                        alt="Previsualización"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-slate-300 text-[28px]">
                        add_a_photo
                      </span>
                    )}
                    {subiendoImagen && (
                      <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
                        <span className="material-symbols-outlined text-white animate-spin text-[20px]">
                          progress_activity
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 min-w-0">
                    <input
                      type="file"
                      ref={inputFileRef}
                      onChange={manejarSeleccionArchivo}
                      accept="image/*"
                      className="hidden"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => inputFileRef.current?.click()}
                        disabled={subiendoImagen || guardando}
                        className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 shadow-2xs text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-300 transition-all inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px] text-primary">upload</span>
                        {subiendoImagen ? 'Subiendo...' : 'Subir foto'}
                      </button>
                      {formulario.imagenUrl && (
                        <button
                          type="button"
                          onClick={() => setFormulario((prev) => ({ ...prev, imagenUrl: '' }))}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Quitar imagen"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 truncate">
                      JPG, PNG o WEBP
                    </span>
                  </div>
                </div>

                {/* Nombre del Producto */}
                <div className="md:col-span-7 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Nombre del Producto <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formulario.nombre}
                    onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
                    placeholder="Ej: Polo Oversize Navidad Oso"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
              </div>

              {/* Fila 2: Categoría, Código, Precio y Stock */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Categoría
                  </label>
                  <select
                    value={formulario.categoria}
                    onChange={(e) => setFormulario({ ...formulario, categoria: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all cursor-pointer"
                  >
                    <option value="General">General</option>
                    {categoriasDisponibles.map((cat) => (
                      <option key={cat.id} value={cat.nombre}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Código (SKU)
                  </label>
                  <input
                    type="text"
                    value={formulario.codigo}
                    onChange={(e) => setFormulario({ ...formulario, codigo: e.target.value })}
                    placeholder="POLO-01"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Precio <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                      S/
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formulario.precio}
                      onChange={(e) => setFormulario({ ...formulario, precio: e.target.value })}
                      placeholder="0.00"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-mono font-semibold text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Stock <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formulario.stock}
                    onChange={(e) => setFormulario({ ...formulario, stock: e.target.value })}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-mono font-semibold text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
              </div>

              {/* Fila 3: Tallas, Colores y Material / Tela */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Tallas
                  </label>
                  <input
                    type="text"
                    value={formulario.tallas}
                    onChange={(e) => setFormulario({ ...formulario, tallas: e.target.value })}
                    placeholder="Ej: Standard o S, M, L"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Colores
                  </label>
                  <input
                    type="text"
                    value={formulario.colores}
                    onChange={(e) => setFormulario({ ...formulario, colores: e.target.value })}
                    placeholder="Ej: Guinda, Negro, Blanco"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Material / Tela
                  </label>
                  <input
                    type="text"
                    value={formulario.material}
                    onChange={(e) => setFormulario({ ...formulario, material: e.target.value })}
                    placeholder="Ej: Suplex, Algodón 20/1"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all"
                  />
                </div>
              </div>

              {/* Fila 4: Descripción */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Descripción del Producto <span className="text-slate-400 font-normal">(Opcional)</span>
                </label>
                <textarea
                  rows="2"
                  value={formulario.descripcion}
                  onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
                  placeholder="Detalles, tela, colores o tallas disponibles..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-primary focus:ring-3 focus:ring-primary/15 transition-all resize-none"
                />
              </div>

              {/* Fila 4: Switch Estado + Botones */}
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
                  <span className="text-sm text-slate-700 font-medium">
                    Disponible para venta
                  </span>
                </label>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={cerrarModal}
                    disabled={guardando || subiendoImagen}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={guardando || subiendoImagen}
                    className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 shadow-sm transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    {guardando ? (
                      <>
                        <span className="material-symbols-outlined text-[18px] animate-spin">
                          progress_activity
                        </span>
                        Guardando...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        {productoEnEdicion ? 'Actualizar Producto' : 'Guardar Producto'}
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
