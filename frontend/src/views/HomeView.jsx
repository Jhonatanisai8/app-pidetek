import React, { useState, useEffect } from 'react';
import { useNavigation } from '../context/NavigationContext';
import { useCart } from '../context/CartContext';
import { PRODUCTS } from '../data/products';
import ProductCard from '../components/ProductCard';

import hero1 from '../assets/hero-1.jpg';
import hero2 from '../assets/hero-2.jpg';
import hero3 from '../assets/hero-3.jpg';
import hero4 from '../assets/hero-4.jpg';
import hero5 from '../assets/hero-5.jpg';

import perfumeHombres from '../assets/perfume-hombres.jpg';
import perfumeMujer from '../assets/perfume-mujer.jpg';
import perfumeUnisex from '../assets/perfume-unisex.jpg';

const HERO_IMAGES = [hero1, hero2, hero3, hero4, hero5];

export default function HomeView() {
  const { navigateTo, openCatalogWithFilter, openProductDetail } = useNavigation();
  const { showToast } = useCart();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Top 4 best sellers
  const bestSellers = PRODUCTS.slice(0, 4);

  // Auto-advance carousel every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      showToast('¡Bienvenido al Círculo Privé! Te enviamos tu cupón de bienvenida.');
      setNewsletterEmail('');
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* 1. HERO EDITORIAL WITH CAROUSEL */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest border-b border-surface-container-high/40">
        <div className="relative w-full min-h-[640px] lg:min-h-[760px] flex items-center">
          {/* Background Images Carousel */}
          <div className="absolute inset-0 overflow-hidden">
            {HERO_IMAGES.map((img, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out ${
                  currentSlide === idx
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-105 pointer-events-none'
                }`}
                style={{ backgroundImage: `url(${img})` }}
              />
            ))}
          </div>

          {/* Scrim Gradient Overlays - Guarantees text in front is 100% legible */}
          <div className="absolute inset-0 bg-gradient-to-r from-surface-container-lowest via-surface-container-lowest/80 to-surface-container-lowest/30 z-10 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-surface-container-lowest/40 z-10 pointer-events-none" />
          <div className="absolute inset-0 bg-black/25 z-10 pointer-events-none" />

          {/* Hero Content (Positioned in Front with z-20) */}
          <div className="relative z-20 w-full px-margin lg:px-margin-desktop py-space-2xl max-w-4xl">
            <h1 className="font-display-hero text-display-hero-mobile lg:text-display-hero text-on-surface uppercase tracking-tight mb-space-md max-w-3xl leading-[1.05] drop-shadow-md">
              Tu esencia, <br className="hidden sm:inline" />
              <span className="text-secondary italic font-light">tu historia.</span>
            </h1>

            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mb-space-lg leading-relaxed font-light drop-shadow-sm">
              Descubre fragancias de autor y casas legendarias que reflejan tu personalidad con carácter indeleble. Creaciones seleccionadas para cautivar sin pronunciar palabra.
            </p>

            <div className="flex flex-wrap items-center gap-space-md mb-space-xl">
              <button
                onClick={() => navigateTo('catalogo')}
                className="bg-primary-fixed text-primary-container font-label-caps text-label-caps uppercase px-space-lg py-4 tracking-[0.2em] hover:bg-secondary transition-colors duration-300 flex items-center gap-space-xs font-semibold shadow-lg"
              >
                <span>Explorar Colección</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>
            </div>

            {/* Trust Badges Bar below Hero */}
            <div className="pt-space-md flex flex-wrap items-center gap-y-space-sm gap-x-space-lg font-technical-mono text-technical-mono uppercase text-on-surface-variant/90 drop-shadow-xs">
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-secondary text-[16px]">verified</span>
                <span className="tracking-widest">100% Auténticas y Garantizadas</span>
              </div>
              <span className="text-secondary/40 hidden sm:inline">•</span>
              <div className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-secondary text-[16px]">local_shipping</span>
                <span className="tracking-widest">Despachos Express en Lima</span>
              </div>
            </div>
          </div>

          {/* Carousel Controls (Indicators & Navigation Arrows) */}
          <div className="absolute bottom-6 right-margin lg:right-margin-desktop z-20 flex items-center gap-3">
            <button
              onClick={prevSlide}
              aria-label="Foto anterior"
              className="w-10 h-10 bg-surface-container-lowest/80 hover:bg-surface-container-high text-on-surface hover:text-secondary flex items-center justify-center border border-surface-container-high transition-colors backdrop-blur-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">chevron_left</span>
            </button>
            <div className="flex items-center gap-1.5 px-1">
              {HERO_IMAGES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Ir a foto ${idx + 1}`}
                  className={`h-1.5 transition-all duration-300 cursor-pointer ${
                    currentSlide === idx
                      ? 'w-7 bg-secondary'
                      : 'w-2 bg-surface-container-high hover:bg-on-surface-variant'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={nextSlide}
              aria-label="Siguiente foto"
              className="w-10 h-10 bg-surface-container-lowest/80 hover:bg-surface-container-high text-on-surface hover:text-secondary flex items-center justify-center border border-surface-container-high transition-colors backdrop-blur-sm cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">chevron_right</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. CATEGORÍAS PRINCIPALES POR GÉNERO */}
      <section className="w-full bg-surface px-margin lg:px-margin-desktop py-space-2xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
          <div>
            <span className="font-label-caps text-label-caps text-secondary uppercase tracking-[0.25em] block mb-space-xs">
              Encuentra Tu Esencia
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase tracking-tight">
              Explora por Categoría
            </h2>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Encuentra la fragancia perfecta según tu estilo y preferencia: hombre, mujer o unisex.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-desktop">
          {/* Card Hombre */}
          <div
            onClick={() => openCatalogWithFilter('gender', 'Hombre')}
            className="group relative block bg-surface-container overflow-hidden cursor-pointer"
          >
            <div className="relative w-full aspect-[3/4] overflow-hidden">
              <img
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                src={perfumeHombres}
                alt="Perfumes para Hombre"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-space-lg flex flex-col justify-end">
                <span className="font-technical-mono text-technical-mono text-secondary uppercase tracking-widest mb-1">
                  Amaderados • Cuero • Fougère
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface uppercase mb-space-xs">
                  Perfumes Para Hombre
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md line-clamp-2">
                  Bleu de Chanel, Sauvage, Le Male Elixir y notas de carácter decidido.
                </p>
                <div className="inline-flex items-center gap-space-xs font-label-caps text-label-caps uppercase text-secondary group-hover:text-on-surface transition-colors">
                  <span>Explorar Hombre</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Mujer */}
          <div
            onClick={() => openCatalogWithFilter('gender', 'Mujer')}
            className="group relative block bg-surface-container overflow-hidden cursor-pointer"
          >
            <div className="relative w-full aspect-[3/4] overflow-hidden">
              <img
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                src={perfumeMujer}
                alt="Perfumes para Mujer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-space-lg flex flex-col justify-end">
                <span className="font-technical-mono text-technical-mono text-secondary uppercase tracking-widest mb-1">
                  Florales • Jazmín • Vainilla
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface uppercase mb-space-xs">
                  Perfumes Para Mujer
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md line-clamp-2">
                  Libre, Good Girl, Delina y estelas envolventes de sofisticación pura.
                </p>
                <div className="inline-flex items-center gap-space-xs font-label-caps text-label-caps uppercase text-secondary group-hover:text-on-surface transition-colors">
                  <span>Explorar Mujer</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Unisex */}
          <div
            onClick={() => openCatalogWithFilter('gender', 'Unisex')}
            className="group relative block bg-surface-container overflow-hidden cursor-pointer"
          >
            <div className="relative w-full aspect-[3/4] overflow-hidden">
              <img
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                src={perfumeUnisex}
                alt="Fragancias Unisex"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-space-lg flex flex-col justify-end">
                <span className="font-technical-mono text-technical-mono text-secondary uppercase tracking-widest mb-1">
                  Niche • Ámbar Gris • Cedro
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface uppercase mb-space-xs">
                  Fragancias Unisex
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md line-clamp-2">
                  Baccarat Rouge 540, Santal 33, Ombré Leather sin barreras de género.
                </p>
                <div className="inline-flex items-center gap-space-xs font-label-caps text-label-caps uppercase text-secondary group-hover:text-on-surface transition-colors">
                  <span>Explorar Unisex</span>
                  <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PRODUCTOS MÁS VENDIDOS */}
      <section className="w-full bg-surface-container-low px-margin lg:px-margin-desktop py-space-2xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
          <div>
            <span className="font-label-caps text-label-caps text-secondary uppercase tracking-[0.25em] block mb-space-xs">
              Colección Principal
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase tracking-tight">
              Los Favoritos De Nuestra Casa
            </h2>
          </div>
          <button
            onClick={() => navigateTo('catalogo')}
            className="flex items-center gap-space-sm font-technical-mono text-technical-mono text-secondary hover:underline"
          >
            <span>VER CATÁLOGO COMPLETO ({PRODUCTS.length} FRAGANCIAS)</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. BANNER PROMOCIONAL EDITORIAL */}
      <section className="w-full bg-surface-container-lowest px-margin lg:px-margin-desktop py-space-2xl border-y border-surface-container-high/40">
        <div className="relative overflow-hidden bg-gradient-to-r from-surface-container to-surface-container-low p-8 lg:p-16 border border-surface-container-high">
          <div className="max-w-2xl">
            <span className="font-technical-mono text-xs uppercase tracking-[0.3em] text-secondary mb-2 block">
              Colección Privada 2026
            </span>
            <h2 className="font-display-hero text-3xl lg:text-5xl text-on-surface uppercase mb-4 leading-tight">
              La Alta Perfumería Que Define Presencias
            </h2>
            <p className="font-body-md text-on-surface-variant mb-6 max-w-lg">
              Disfruta de envío gratuito a todo el Perú en compras mayores a S/. 500 y recibe de cortesía un atomizador recargable exclusivo de nuestro Atelier.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => navigateTo('catalogo')}
                className="bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase px-8 py-3.5 tracking-widest hover:bg-on-surface transition-colors font-semibold"
              >
                Comprar Ahora
              </button>
              <span className="font-technical-mono text-xs text-on-surface-variant">
                CÓDIGO: <span className="text-secondary font-bold">CARLIN10</span> PARA 10% OFF
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. EXPLORAR POR FAMILIA OLFATIVA */}
      <section className="w-full bg-surface px-margin lg:px-margin-desktop py-space-2xl">
        <div className="text-center max-w-2xl mx-auto mb-space-xl">
          <span className="font-label-caps text-label-caps text-secondary uppercase tracking-[0.25em] block mb-space-xs">
            Cartografía Aromática
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase tracking-tight mb-space-xs">
            Familias Olfativas
          </h2>
          <p className="font-body-md text-on-surface-variant">
            Identifica el acorde que mejor sintoniza con tu temperatura corporal y estado de ánimo.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { name: 'Amaderadas', icon: 'forest', desc: 'Cedro, Sándalo, Vetiver' },
            { name: 'Cítricas', icon: 'wb_sunny', desc: 'Bergamota, Mandarina' },
            { name: 'Florales', icon: 'local_florist', desc: 'Jazmín, Rosa, Nardo' },
            { name: 'Orientales', icon: 'local_fire_department', desc: 'Ámbar, Azafrán, Oud' },
            { name: 'Frescas', icon: 'water_drop', desc: 'Acuáticas, Brisa Marina' },
            { name: 'Gourmand', icon: 'cookie', desc: 'Vainilla, Haba Tonka, Miel' }
          ].map((family) => (
            <div
              key={family.name}
              onClick={() => openCatalogWithFilter('family', family.name.replace(/s$/, 'a'))}
              className="bg-surface-container p-6 text-center cursor-pointer hover:bg-surface-container-high border border-transparent hover:border-secondary/40 transition-all group"
            >
              <div className="w-12 h-12 mx-auto mb-3 flex items-center justify-center bg-surface-container-low text-secondary group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[26px]">{family.icon}</span>
              </div>
              <h4 className="font-headline-sm text-base text-on-surface uppercase mb-1">
                {family.name}
              </h4>
              <p className="font-technical-mono text-[11px] text-on-surface-variant">
                {family.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. BENEFICIOS Y CONFIANZA */}
      <section className="w-full bg-surface px-margin lg:px-margin-desktop py-space-xl border-t border-surface-container-high/40">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {[
            {
              icon: 'verified',
              title: '100% Auténticas',
              desc: 'Batch codes verificables y sellos de origen directo de casas oficiales.'
            },
            {
              icon: 'local_shipping',
              title: 'Envíos en Lima & Provincias',
              desc: 'Despacho el mismo día en Lima Metropolitana y envíos seguros con Olva a todo el Perú.'
            },
            {
              icon: 'redeem',
              title: 'Presentación Atelier',
              desc: 'Caja protectora, papel seda perfumado y muestra de cortesía en cada pedido.'
            },
            {
              icon: 'support_agent',
              title: 'Concierge Olfativo',
              desc: 'Atención personalizada en WhatsApp para acertar en tu elección o regalo.'
            }
          ].map((benefit) => (
            <div key={benefit.title} className="flex items-start gap-4 p-4 bg-surface-container">
              <span className="material-symbols-outlined text-secondary text-3xl">
                {benefit.icon}
              </span>
              <div>
                <h4 className="font-label-caps text-xs uppercase text-on-surface tracking-wider mb-1">
                  {benefit.title}
                </h4>
                <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                  {benefit.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. TESTIMONIOS EDITORIALES */}
      <section className="w-full bg-surface-container-low px-margin lg:px-margin-desktop py-space-2xl">
        <div className="text-center max-w-2xl mx-auto mb-space-xl">
          <span className="font-label-caps text-label-caps text-secondary uppercase tracking-[0.25em] block mb-space-xs">
            Testimonios Verificados
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface uppercase tracking-tight">
            Patrones del Atelier
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {[
            {
              author: 'Rodrigo M. • Miraflores',
              fragrance: 'Sauvage Eau de Parfum',
              quote: 'Excelente atención. El batch code coincide exactamente con la base de datos de Dior. La duración supera las 12 horas en piel. Compraré aquí siempre.',
              stars: 5
            },
            {
              author: 'Valeria C. • San Isidro',
              fragrance: 'YSL Libre & Baccarat 540',
              quote: 'El empaque de regalo y la muestra de nicho que incluyeron fue un detalle impecable. Recibí mi pedido en San Borja en menos de 4 horas.',
              stars: 5
            },
            {
              author: 'Carlos G. • Arequipa',
              fragrance: 'Creed Aventus',
              quote: 'Llegó en perfecto estado a provincia con Olva Courier. Fragancia 100% original, potencia inigualable. El asesor en WhatsApp me guió en todo momento.',
              stars: 5
            }
          ].map((t, idx) => (
            <div key={idx} className="bg-surface-container p-6 flex flex-col justify-between border-t-2 border-secondary/60">
              <div>
                <div className="flex items-center gap-1 text-secondary mb-3">
                  {[...Array(t.stars)].map((_, i) => (
                    <span key={i} className="material-symbols-outlined text-sm filled">star</span>
                  ))}
                </div>
                <p className="font-body-md text-sm text-on-surface italic mb-4 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-surface-container-high">
                <span className="font-headline-sm text-sm text-on-surface block uppercase">
                  {t.author}
                </span>
                <span className="font-technical-mono text-xs text-secondary">
                  Adquirió: {t.fragrance}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 11. NEWSLETTER */}
      <section className="w-full bg-surface-container-lowest px-margin lg:px-margin-desktop py-space-2xl border-t border-surface-container-high/40">
        <div className="max-w-2xl mx-auto text-center">
          <span className="font-label-caps text-label-caps text-secondary uppercase tracking-[0.25em] block mb-space-xs">
            Le Cercle Privé
          </span>
          <h2 className="font-headline-lg text-3xl lg:text-4xl text-on-surface uppercase mb-3">
            Descubre El Mundo De Las Fragancias
          </h2>
          <p className="font-body-md text-on-surface-variant mb-6 text-sm">
            Recibe novedades exclusivas de alta perfumería, ediciones numeradas y acceso prioritario a nuestras ventas privadas antes que nadie.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2 max-w-lg mx-auto">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Ingresa tu correo electrónico..."
              required
              className="flex-1 bg-surface-container px-4 py-3 text-on-surface font-body-md placeholder:text-on-surface-variant focus:outline-none focus:border-secondary border border-surface-container-high text-sm"
            />
            <button
              type="submit"
              className="bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase px-6 py-3 tracking-widest hover:bg-on-surface transition-colors font-semibold"
            >
              Suscribirme
            </button>
          </form>
          <span className="font-technical-mono text-[10px] text-on-surface-variant/70 uppercase tracking-widest block mt-3">
            Sin spam • Puedes cancelar tu suscripción en cualquier momento
          </span>
        </div>
      </section>
    </div>
  );
}
