import React, { useState, useMemo } from 'react';
import { useNavigation } from '../context/NavigationContext';
import { PRODUCTS } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function CatalogView() {
  const { catalogFilters, setCatalogFilters, navigateTo } = useNavigation();
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Filter options
  const genders = ['Todos', 'Hombre', 'Mujer', 'Unisex'];
  const families = ['Todas', 'Amaderada', 'Cítrica', 'Floral', 'Oriental', 'Fresca', 'Gourmand', 'Cuero'];
  const concentrations = ['Todas', 'Eau de Parfum', 'Parfum', 'Extrait de Parfum', 'Eau de Toilette', 'Elixir'];
  const brands = ['Todas', 'DIOR', 'CHANEL', 'CREED', 'YVES SAINT LAURENT', 'TOM FORD', 'MAISON FRANCIS KURKDJIAN', 'CAROLINA HERRERA', 'VERSACE'];

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(product => {
      // Gender filter
      if (catalogFilters.gender !== 'Todos' && product.gender !== catalogFilters.gender) {
        return false;
      }
      // Family filter
      if (catalogFilters.family !== 'Todas' && product.family !== catalogFilters.family) {
        return false;
      }
      // Concentration filter
      if (catalogFilters.concentration !== 'Todas' && product.concentration !== catalogFilters.concentration) {
        return false;
      }
      // Brand filter
      if (catalogFilters.brand !== 'Todas' && product.brand !== catalogFilters.brand) {
        return false;
      }
      // Price filter
      if (catalogFilters.maxPrice && product.price > catalogFilters.maxPrice) {
        return false;
      }
      // In stock
      if (catalogFilters.inStockOnly && !product.inStock) {
        return false;
      }
      // Search
      if (catalogFilters.search) {
        const q = catalogFilters.search.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesBrand = product.brand.toLowerCase().includes(q);
        const matchesFamily = product.family.toLowerCase().includes(q);
        if (!matchesName && !matchesBrand && !matchesFamily) return false;
      }
      return true;
    }).sort((a, b) => {
      if (catalogFilters.sortBy === 'price-asc') return a.price - b.price;
      if (catalogFilters.sortBy === 'price-desc') return b.price - a.price;
      if (catalogFilters.sortBy === 'rating') return b.rating - a.rating;
      return 0; // relevance
    });
  }, [catalogFilters]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const currentProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const resetFilters = () => {
    setCatalogFilters({
      gender: 'Todos',
      family: 'Todas',
      concentration: 'Todas',
      brand: 'Todas',
      search: '',
      sortBy: 'relevance',
      maxPrice: 2000,
      inStockOnly: false
    });
    setCurrentPage(1);
  };

  return (
    <div className="w-full flex flex-col bg-surface">
      {/* Editorial Catalog Header Banner */}
      <section className="w-full bg-surface-container-lowest border-b border-surface-container-high/40 px-margin lg:px-margin-desktop py-space-lg">
        {/* Breadcrumb Bar */}
        <div className="flex items-center gap-2 font-technical-mono text-xs text-on-surface-variant uppercase tracking-widest mb-4">
          <button onClick={() => navigateTo('inicio')} className="hover:text-secondary">
            Inicio
          </button>
          <span>/</span>
          <span className="text-secondary">Catálogo de Perfumes</span>
          {catalogFilters.gender !== 'Todos' && (
            <>
              <span>/</span>
              <span className="text-on-surface">{catalogFilters.gender}</span>
            </>
          )}
        </div>

        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-label-caps text-xs text-secondary uppercase tracking-[0.25em] block mb-1">
              Curaduría de Alta Gama
            </span>
            <h1 className="font-display-hero text-3xl lg:text-5xl text-on-surface uppercase tracking-tight">
              {catalogFilters.gender !== 'Todos'
                ? `Perfumes Para ${catalogFilters.gender}`
                : 'Catálogo de Perfumes'}
            </h1>
          </div>
          <p className="font-body-md text-sm text-on-surface-variant max-w-md">
            Colección de autor, extractos puros y creaciones maestras importadas con estricto control de origen.
          </p>
        </div>
      </section>

      {/* Dynamic Search & Filter Utility Bar */}
      <section className="w-full bg-surface-container-low px-margin lg:px-margin-desktop py-4 border-b border-surface-container-high/40">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
              search
            </span>
            <input
              type="text"
              value={catalogFilters.search}
              onChange={(e) => {
                setCatalogFilters(prev => ({ ...prev, search: e.target.value }));
                setCurrentPage(1);
              }}
              placeholder="Filtrar por nombre, casa o nota olfativa..."
              className="w-full bg-surface-container pl-10 pr-4 py-2.5 text-xs font-body-md text-on-surface placeholder:text-on-surface-variant/60 border border-surface-container-high focus:outline-none focus:border-secondary"
            />
            {catalogFilters.search && (
              <button
                onClick={() => setCatalogFilters(prev => ({ ...prev, search: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Quick Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            {genders.map((g) => (
              <button
                key={g}
                onClick={() => {
                  setCatalogFilters(prev => ({ ...prev, gender: g }));
                  setCurrentPage(1);
                }}
                className={`font-label-caps text-[11px] uppercase tracking-wider px-3 py-1.5 border transition-colors whitespace-nowrap ${
                  catalogFilters.gender === g
                    ? 'border-secondary bg-secondary text-surface-container-lowest font-semibold'
                    : 'border-surface-container-high text-on-surface-variant hover:text-on-surface bg-surface-container'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="font-technical-mono text-xs text-on-surface-variant uppercase tracking-wider whitespace-nowrap">
              Ordenar por:
            </span>
            <select
              value={catalogFilters.sortBy}
              onChange={(e) => setCatalogFilters(prev => ({ ...prev, sortBy: e.target.value }))}
              className="bg-surface-container border border-surface-container-high text-on-surface font-technical-mono text-xs uppercase px-3 py-2 focus:outline-none focus:border-secondary"
            >
              <option value="relevance">Relevancia</option>
              <option value="price-asc">Precio: Menor a Mayor</option>
              <option value="price-desc">Precio: Mayor a Menor</option>
              <option value="rating">Mejor Calificados</option>
            </select>
          </div>
        </div>
      </section>

      {/* Main Catalog Space: 12-Column Grid */}
      <section className="w-full px-margin lg:px-margin-desktop py-space-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop">
          {/* LEFT SIDEBAR: FILTERS PANEL (3 Columns) */}
          <aside className="lg:col-span-3 flex flex-col gap-6">
            <div className="bg-surface-container p-5 border border-surface-container-high">
              <div className="flex items-center justify-between pb-3 border-b border-surface-container-high mb-4">
                <span className="font-label-caps text-xs text-secondary uppercase tracking-widest font-semibold">
                  Filtros Activos
                </span>
                <button
                  onClick={resetFilters}
                  className="font-technical-mono text-[11px] text-on-surface-variant hover:text-secondary underline uppercase"
                >
                  Restablecer
                </button>
              </div>

              {/* Filter Group: Familia Olfativa */}
              <div className="mb-6">
                <h4 className="font-technical-mono text-xs text-on-surface uppercase tracking-wider mb-2.5">
                  Familia Olfativa
                </h4>
                <div className="flex flex-col gap-1.5">
                  {families.map((fam) => (
                    <label
                      key={fam}
                      className="flex items-center gap-2 cursor-pointer text-xs font-body-sm text-on-surface-variant hover:text-on-surface"
                    >
                      <input
                        type="radio"
                        name="family"
                        checked={catalogFilters.family === fam}
                        onChange={() => {
                          setCatalogFilters(prev => ({ ...prev, family: fam }));
                          setCurrentPage(1);
                        }}
                        className="accent-secondary"
                      />
                      <span>{fam}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Group: Concentración */}
              <div className="mb-6">
                <h4 className="font-technical-mono text-xs text-on-surface uppercase tracking-wider mb-2.5">
                  Concentración
                </h4>
                <div className="flex flex-col gap-1.5">
                  {concentrations.map((conc) => (
                    <label
                      key={conc}
                      className="flex items-center gap-2 cursor-pointer text-xs font-body-sm text-on-surface-variant hover:text-on-surface"
                    >
                      <input
                        type="radio"
                        name="concentration"
                        checked={catalogFilters.concentration === conc}
                        onChange={() => {
                          setCatalogFilters(prev => ({ ...prev, concentration: conc }));
                          setCurrentPage(1);
                        }}
                        className="accent-secondary"
                      />
                      <span>{conc}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Group: Marcas de Prestigio */}
              <div className="mb-6">
                <h4 className="font-technical-mono text-xs text-on-surface uppercase tracking-wider mb-2.5">
                  Casas & Marcas
                </h4>
                <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                  {brands.map((b) => (
                    <label
                      key={b}
                      className="flex items-center gap-2 cursor-pointer text-xs font-body-sm text-on-surface-variant hover:text-on-surface"
                    >
                      <input
                        type="radio"
                        name="brand"
                        checked={catalogFilters.brand === b}
                        onChange={() => {
                          setCatalogFilters(prev => ({ ...prev, brand: b }));
                          setCurrentPage(1);
                        }}
                        className="accent-secondary"
                      />
                      <span>{b}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Filter Group: Rango de Precio */}
              <div className="mb-4">
                <div className="flex justify-between items-center text-xs font-technical-mono mb-2">
                  <span className="text-on-surface uppercase">Precio Máximo</span>
                  <span className="text-secondary font-bold">
                    S/. {catalogFilters.maxPrice || 2000}
                  </span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="2000"
                  step="50"
                  value={catalogFilters.maxPrice || 2000}
                  onChange={(e) => setCatalogFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }))}
                  className="w-full accent-secondary cursor-pointer"
                />
              </div>

              {/* Filter Group: Disponibilidad */}
              <div className="pt-3 border-t border-surface-container-high">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-body-sm text-on-surface">
                  <input
                    type="checkbox"
                    checked={catalogFilters.inStockOnly}
                    onChange={(e) => setCatalogFilters(prev => ({ ...prev, inStockOnly: e.target.checked }))}
                    className="accent-secondary"
                  />
                  <span>Solo unidades disponibles</span>
                </label>
              </div>
            </div>

            {/* Curated Discovery Module */}
            <div className="bg-surface-container-lowest p-5 border border-secondary/30 hidden lg:block">
              <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block mb-1">
                Servicio Privado
              </span>
              <h5 className="font-headline-sm text-sm text-on-surface uppercase mb-2">
                ¿Buscas una fragancia especial?
              </h5>
              <p className="font-body-sm text-xs text-on-surface-variant mb-4 leading-relaxed">
                Importamos ediciones descontinuadas, nicho o formatos especiales por encargo directo desde París y Milán.
              </p>
              <a
                href="https://wa.me/51987654321?text=Hola,%20deseo%20consultar%20por%20un%20perfume%20especifico"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-label-caps text-[11px] text-secondary uppercase hover:underline"
              >
                <span>Hablar con un Sommelier</span>
                <span className="material-symbols-outlined text-xs">arrow_forward</span>
              </a>
            </div>
          </aside>

          {/* MAIN PRODUCT CATALOG GRID (9 Columns) */}
          <main className="lg:col-span-9 flex flex-col">
            {/* Status Bar */}
            <div className="flex items-center justify-between pb-3 mb-6 border-b border-surface-container-high/40 font-technical-mono text-xs text-on-surface-variant">
              <span>
                MOSTRANDO {currentProducts.length} DE {filteredProducts.length} FRAGANCIAS
              </span>
              {catalogFilters.gender !== 'Todos' && (
                <span className="text-secondary uppercase">
                  Filtro: {catalogFilters.gender}
                </span>
              )}
            </div>

            {/* Grid of Products */}
            {currentProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter mb-space-xl">
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="bg-surface-container p-12 text-center my-8 border border-surface-container-high">
                <span className="material-symbols-outlined text-secondary text-4xl mb-3">
                  search_off
                </span>
                <h3 className="font-headline-sm text-xl text-on-surface uppercase mb-2">
                  No se encontraron fragancias
                </h3>
                <p className="font-body-md text-sm text-on-surface-variant mb-6 max-w-md mx-auto">
                  No hay productos que coincidan con la combinación de filtros seleccionada. Prueba a restablecer los filtros para ver el catálogo completo.
                </p>
                <button
                  onClick={resetFilters}
                  className="bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase px-6 py-3 tracking-widest hover:bg-on-surface transition-colors"
                >
                  Restablecer Todos los Filtros
                </button>
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-6 border-t border-surface-container-high/40">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="px-4 py-2 border border-surface-container-high text-xs font-technical-mono uppercase disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-container"
                >
                  Anterior
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i + 1)}
                    className={`w-9 h-9 flex items-center justify-center font-technical-mono text-xs uppercase border ${
                      currentPage === i + 1
                        ? 'border-secondary bg-secondary text-surface-container-lowest font-bold'
                        : 'border-surface-container-high text-on-surface hover:bg-surface-container'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 border border-surface-container-high text-xs font-technical-mono uppercase disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-container"
                >
                  Siguiente
                </button>
              </div>
            )}

            {/* Bottom Reassurance Banner */}
            <div className="mt-space-xl p-6 bg-surface-container border border-surface-container-high flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-secondary text-3xl">
                  support_agent
                </span>
                <div>
                  <h4 className="font-label-caps text-xs uppercase text-on-surface tracking-wider">
                    ¿Dudas con la concentración o fijación?
                  </h4>
                  <p className="font-body-sm text-xs text-on-surface-variant">
                    Conversa con nuestro sommelier olfativo en tiempo real para elegir la fragancia ideal.
                  </p>
                </div>
              </div>
              <a
                href="https://wa.me/51987654321?text=Hola,%20deseo%20asesoria%20olfativa%20del%20catalogo"
                target="_blank"
                rel="noreferrer"
                className="bg-surface-container-highest text-on-surface hover:text-secondary font-label-caps text-xs uppercase px-5 py-3 tracking-widest whitespace-nowrap transition-colors"
              >
                Abrir WhatsApp →
              </a>
            </div>
          </main>
        </div>
      </section>
    </div>
  );
}
