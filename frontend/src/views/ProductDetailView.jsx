import React, { useState } from 'react';
import { useNavigation } from '../context/NavigationContext';
import { useCart } from '../context/CartContext';
import { PRODUCTS } from '../data/products';
import ProductCard from '../components/ProductCard';

export default function ProductDetailView() {
  const { selectedProduct, navigateTo, openProductDetail } = useNavigation();
  const { addToCart, wishlist, toggleWishlist } = useCart();

  const product = selectedProduct || PRODUCTS[0];

  // Active state
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[0] || { ml: 100, label: '100 ml', price: product.price, originalPrice: product.originalPrice }
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('descripcion');

  const isFavorite = wishlist.includes(product.id);

  // Related products (same family or different brand)
  const relatedProducts = PRODUCTS.filter(p => p.id !== product.id).slice(0, 4);

  const handleAddToCart = () => {
    addToCart(product, selectedSize, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, quantity);
    navigateTo('checkout');
  };

  return (
    <div className="w-full flex flex-col bg-surface">
      {/* BREADCRUMBS */}
      <div className="w-full bg-surface-container-lowest px-margin lg:px-margin-desktop py-4 border-b border-surface-container-high/40">
        <div className="flex items-center gap-2 font-technical-mono text-xs text-on-surface-variant uppercase tracking-widest">
          <button onClick={() => navigateTo('inicio')} className="hover:text-secondary">
            Inicio
          </button>
          <span>/</span>
          <button onClick={() => navigateTo('catalogo')} className="hover:text-secondary">
            Catálogo
          </button>
          <span>/</span>
          <span className="text-secondary">{product.brand}</span>
          <span>/</span>
          <span className="text-on-surface truncate max-w-[200px]">{product.name}</span>
        </div>
      </div>

      {/* MAIN PRODUCT SECTION: TWO-COLUMN LUXURY EDITORIAL */}
      <section className="w-full px-margin lg:px-margin-desktop py-space-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
          {/* LEFT COLUMN: PRODUCT GALLERY (5 COLUMNS) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Main Image Stage */}
            <div className="relative aspect-[3/4] w-full bg-surface-container-lowest overflow-hidden border border-surface-container-high group">
              <img
                src={product.images[selectedImageIndex] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Floating Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                {product.badge && (
                  <span className="bg-secondary text-surface-container-lowest font-technical-mono text-[10px] uppercase font-bold tracking-widest px-3 py-1">
                    {product.badge}
                  </span>
                )}
                <span className="bg-surface-container-lowest/80 backdrop-blur-sm text-on-surface font-technical-mono text-[10px] uppercase tracking-widest px-2.5 py-1">
                  100% Auténtico
                </span>
              </div>

              {/* Provenance Watermark Overlay */}
              <div className="absolute bottom-4 left-4 text-[10px] font-technical-mono uppercase tracking-[0.25em] text-on-surface-variant/70">
                CARLINFRAGANCE • LIMA
              </div>

              {/* Wishlist Icon Button */}
              <button
                onClick={() => toggleWishlist(product.id)}
                className="absolute top-4 right-4 w-10 h-10 bg-surface-container-lowest/80 text-on-surface hover:text-secondary flex items-center justify-center transition-colors z-10"
                aria-label="Favorito"
              >
                <span className={`material-symbols-outlined text-[20px] ${isFavorite ? 'text-secondary filled' : ''}`}>
                  favorite
                </span>
              </button>
            </div>

            {/* Thumbnails Row */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`aspect-square bg-surface-container-lowest overflow-hidden border transition-all ${
                      selectedImageIndex === idx
                        ? 'border-secondary'
                        : 'border-surface-container-high opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: PURCHASE DECISION ENGINE (7 COLUMNS) */}
          <div className="lg:col-span-7 flex flex-col gap-6 pl-0 lg:pl-6">
            {/* Brand & Title Header */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-technical-mono text-secondary uppercase tracking-[0.25em] text-xs">
                  {product.brand} • {product.gender}
                </span>
                <span className="font-technical-mono text-xs text-on-surface-variant uppercase">
                  Ref: {product.id.toUpperCase()}
                </span>
              </div>
              <h1 className="font-display-hero text-3xl lg:text-4xl text-on-surface uppercase tracking-tight mb-2">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-secondary">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-sm filled">star</span>
                  ))}
                </div>
                <span className="font-technical-mono text-xs text-on-surface font-semibold">
                  {product.rating.toFixed(1)} / 5.0
                </span>
                <span className="text-on-surface-variant/40">•</span>
                <span className="font-technical-mono text-xs text-on-surface-variant">
                  {product.reviewsCount} opiniones verificadas en Perú
                </span>
              </div>
            </div>

            {/* Pricing Block */}
            <div className="p-4 bg-surface-container border border-surface-container-high flex items-baseline justify-between">
              <div>
                <span className="font-technical-mono text-[11px] text-on-surface-variant uppercase tracking-wider block mb-1">
                  Precio de Adquisición
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="font-display-hero text-3xl text-on-surface font-semibold">
                    S/. {selectedSize.price.toFixed(2)}
                  </span>
                  {selectedSize.originalPrice && (
                    <span className="font-technical-mono text-sm text-on-surface-variant line-through">
                      S/. {selectedSize.originalPrice.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>
              <span className="font-technical-mono text-[11px] text-secondary uppercase tracking-widest bg-secondary/10 px-2.5 py-1">
                IGV INCLUIDO
              </span>
            </div>

            {/* Olfactory DNA Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-2">
              <div className="bg-surface-container-low p-3 border border-surface-container-high">
                <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block mb-0.5">
                  Familia
                </span>
                <span className="font-headline-sm text-xs text-on-surface uppercase">
                  {product.family}
                </span>
              </div>
              <div className="bg-surface-container-low p-3 border border-surface-container-high">
                <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block mb-0.5">
                  Concentración
                </span>
                <span className="font-headline-sm text-xs text-on-surface uppercase">
                  {product.concentration}
                </span>
              </div>
              <div className="bg-surface-container-low p-3 border border-surface-container-high">
                <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block mb-0.5">
                  Duración
                </span>
                <span className="font-headline-sm text-xs text-on-surface uppercase">
                  {product.specs.longevity}
                </span>
              </div>
              <div className="bg-surface-container-low p-3 border border-surface-container-high">
                <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block mb-0.5">
                  Estela
                </span>
                <span className="font-headline-sm text-xs text-on-surface uppercase">
                  {product.specs.sillage}
                </span>
              </div>
            </div>

            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <label className="font-label-caps text-xs text-secondary uppercase tracking-widest block mb-2 font-medium">
                  Seleccionar Formato & Volumen
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {product.sizes.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`p-3 text-left border transition-all ${
                        selectedSize.label === s.label
                          ? 'border-secondary bg-secondary/10'
                          : 'border-surface-container-high bg-surface-container hover:border-surface-container-highest'
                      }`}
                    >
                      <div className="flex justify-between items-baseline mb-1">
                        <span className="font-headline-sm text-sm text-on-surface uppercase">
                          {s.label}
                        </span>
                        {selectedSize.label === s.label && (
                          <span className="material-symbols-outlined text-secondary text-sm">
                            check
                          </span>
                        )}
                      </div>
                      <span className="font-price-editorial text-xs text-secondary font-medium">
                        S/. {s.price.toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Stock Alert */}
            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="flex items-center border border-surface-container-high bg-surface-container">
                <button
                  type="button"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-10 h-10 flex items-center justify-center text-on-surface hover:text-secondary"
                >
                  -
                </button>
                <span className="w-12 text-center font-technical-mono text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-10 h-10 flex items-center justify-center text-on-surface hover:text-secondary"
                >
                  +
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs font-technical-mono text-secondary">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>En stock en boutique Lima (Entrega Inmediata)</span>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                className="flex-1 bg-surface-container-high text-on-surface hover:bg-secondary hover:text-surface-container-lowest font-label-caps text-xs uppercase py-4 tracking-[0.2em] transition-colors flex items-center justify-center gap-2 font-semibold border border-surface-container-highest"
              >
                <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                <span>Añadir a la Bolsa</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase py-4 tracking-[0.2em] hover:bg-on-surface transition-colors flex items-center justify-center gap-2 font-semibold"
              >
                <span>Comprar Ahora</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
            </div>

            {/* Guarantee Matrix */}
            <div className="pt-4 border-t border-surface-container-high/40 grid grid-cols-1 sm:grid-cols-3 gap-3 font-technical-mono text-[11px] text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-base">verified</span>
                <span>Batch Code Verificable</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-base">local_shipping</span>
                <span>Envío Express a Perú</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-base">redeem</span>
                <span>Muestra de Cortesía</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ACCORDION / EDITORIAL TABS */}
      <section className="w-full bg-surface-container-lowest px-margin lg:px-margin-desktop py-space-xl border-t border-surface-container-high/40">
        <div className="max-w-4xl mx-auto">
          {/* Tab Navigation */}
          <div className="flex border-b border-surface-container-high overflow-x-auto mb-8">
            {[
              { id: 'descripcion', label: 'Descripción & Pirámide' },
              { id: 'uso', label: 'Modo de Uso y Fijación' },
              { id: 'envios', label: 'Envíos y Entregas' },
              { id: 'opiniones', label: `Opiniones (${product.reviewsCount})` }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`font-label-caps text-xs uppercase tracking-widest py-3 px-5 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-secondary text-secondary font-medium'
                    : 'border-transparent text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Panel Content */}
          {activeTab === 'descripcion' && (
            <div className="flex flex-col gap-6">
              <p className="font-body-md text-base text-on-surface-variant leading-relaxed">
                {product.description}
              </p>
              <p className="font-body-md text-sm text-on-surface-variant leading-relaxed italic bg-surface-container p-4 border-l-2 border-secondary">
                &ldquo;{product.story}&rdquo;
              </p>

              {/* 3-Tier Olfactory Pyramid */}
              <div className="mt-4">
                <h4 className="font-headline-sm text-lg text-on-surface uppercase mb-4">
                  Pirámide Olfativa Arquitectónica
                </h4>
                <div className="flex flex-col gap-4 border border-surface-container-high p-5 bg-surface-container">
                  {/* Top */}
                  <div className="pb-4 border-b border-surface-container-high">
                    <span className="font-technical-mono text-xs text-secondary uppercase tracking-widest block mb-1">
                      Notas de Salida (Primeros 15-30 minutos)
                    </span>
                    <div className="flex flex-wrap gap-2 mb-1">
                      {product.pyramid.top.map((note) => (
                        <span key={note} className="bg-surface-container-low px-3 py-1 font-technical-mono text-xs text-on-surface border border-surface-container-highest">
                          {note}
                        </span>
                      ))}
                    </div>
                    {product.pyramid.topDescription && (
                      <span className="font-body-sm text-xs text-on-surface-variant italic">
                        {product.pyramid.topDescription}
                      </span>
                    )}
                  </div>

                  {/* Heart */}
                  <div className="pb-4 border-b border-surface-container-high">
                    <span className="font-technical-mono text-xs text-secondary uppercase tracking-widest block mb-1">
                      Notas de Corazón (2 a 6 horas)
                    </span>
                    <div className="flex flex-wrap gap-2 mb-1">
                      {product.pyramid.heart.map((note) => (
                        <span key={note} className="bg-surface-container-low px-3 py-1 font-technical-mono text-xs text-on-surface border border-surface-container-highest">
                          {note}
                        </span>
                      ))}
                    </div>
                    {product.pyramid.heartDescription && (
                      <span className="font-body-sm text-xs text-on-surface-variant italic">
                        {product.pyramid.heartDescription}
                      </span>
                    )}
                  </div>

                  {/* Base */}
                  <div>
                    <span className="font-technical-mono text-xs text-secondary uppercase tracking-widest block mb-1">
                      Notas de Fondo (Hasta 24 horas)
                    </span>
                    <div className="flex flex-wrap gap-2 mb-1">
                      {product.pyramid.base.map((note) => (
                        <span key={note} className="bg-surface-container-low px-3 py-1 font-technical-mono text-xs text-on-surface border border-surface-container-highest">
                          {note}
                        </span>
                      ))}
                    </div>
                    {product.pyramid.baseDescription && (
                      <span className="font-body-sm text-xs text-on-surface-variant italic">
                        {product.pyramid.baseDescription}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'uso' && (
            <div className="flex flex-col gap-4 font-body-md text-sm text-on-surface-variant leading-relaxed">
              <h4 className="font-headline-sm text-lg text-on-surface uppercase mb-1">
                Protocolo de Aplicación para Máxima Fijación
              </h4>
              <p>{product.applicationGuide}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                <div className="bg-surface-container p-4 border border-surface-container-high">
                  <h5 className="font-technical-mono text-xs text-secondary uppercase mb-1">
                    Puntos de Calor Estratégicos
                  </h5>
                  <p className="text-xs">
                    Clavículas, base del cuello, pliegue interior del codo y detrás de las orejas. El calor corporal difunde la estela armónicamente.
                  </p>
                </div>
                <div className="bg-surface-container p-4 border border-surface-container-high">
                  <h5 className="font-technical-mono text-xs text-secondary uppercase mb-1">
                    Conservación del Flacon
                  </h5>
                  <p className="text-xs">
                    Mantener el frasco en su caja original o en un lugar fresco y sombreado, lejos de la luz solar directa y la humedad del baño.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'envios' && (
            <div className="flex flex-col gap-4 font-body-md text-sm text-on-surface-variant leading-relaxed">
              <h4 className="font-headline-sm text-lg text-on-surface uppercase mb-1">
                Tiempos & Cobertura de Despacho en Perú
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-surface-container p-4 border border-surface-container-high">
                  <span className="font-technical-mono text-xs text-secondary uppercase block mb-1">
                    Lima Metropolitana
                  </span>
                  <p className="text-xs mb-2">
                    Envíos Express el mismo día si realizas tu orden antes de las 2:00 PM. De lo contrario, entrega en 24 horas hábiles.
                  </p>
                  <span className="text-xs text-on-surface font-semibold">Costo: S/. 15.00 (Gratis sobre S/. 500)</span>
                </div>
                <div className="bg-surface-container p-4 border border-surface-container-high">
                  <span className="font-technical-mono text-xs text-secondary uppercase block mb-1">
                    Provincias (Todo el Perú)
                  </span>
                  <p className="text-xs mb-2">
                    Envíos asegurados mediante Olva Courier o Shalom con número de seguimiento en tiempo real (24 a 48 horas).
                  </p>
                  <span className="text-xs text-on-surface font-semibold">Costo: S/. 25.00 (Gratis sobre S/. 500)</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'opiniones' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between pb-4 border-b border-surface-container-high">
                <div>
                  <span className="font-headline-sm text-2xl text-on-surface mr-2">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-xs text-on-surface-variant">sobre 5.0 basado en {product.reviewsCount} reseñas</span>
                </div>
                <button
                  type="button"
                  onClick={() => alert('¡Gracias! La sección de calificación estará disponible al completar tu compra.')}
                  className="font-label-caps text-xs text-secondary uppercase hover:underline"
                >
                  Escribir Opinión
                </button>
              </div>

              <div className="flex flex-col gap-4">
                <div className="bg-surface-container p-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-headline-sm text-sm text-on-surface uppercase">
                      Alonso P. • Comprador Verificado (Lima)
                    </span>
                    <span className="text-secondary text-xs">★★★★★</span>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant italic">
                    &ldquo;Impresionante fijación. Lo usé para un evento corporativo y recibí múltiples cumplidos durante toda la noche. Llegó sellado y original.&rdquo;
                  </p>
                </div>
                <div className="bg-surface-container p-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-headline-sm text-sm text-on-surface uppercase">
                      Mariana T. • Comprador Verificado (Trujillo)
                    </span>
                    <span className="text-secondary text-xs">★★★★★</span>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant italic">
                    &ldquo;El aroma es sublime y la presentación es pura elegancia. Compré con cupón y el despacho a Trujillo fue rápido.&rdquo;
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      <section className="w-full bg-surface px-margin lg:px-margin-desktop py-space-xl">
        <div className="flex items-end justify-between mb-space-lg">
          <div>
            <span className="font-label-caps text-xs text-secondary uppercase tracking-widest block mb-1">
              Curaduría Cruzada
            </span>
            <h2 className="font-headline-lg text-2xl lg:text-3xl text-on-surface uppercase">
              Fragancias Que Podrían Fascinarte
            </h2>
          </div>
          <button
            onClick={() => navigateTo('catalogo')}
            className="font-technical-mono text-xs text-secondary hover:underline uppercase hidden sm:block"
          >
            Ver más opciones →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
