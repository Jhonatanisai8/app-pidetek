import React from 'react';
import { useNavigation } from '../context/NavigationContext';

export default function Footer() {
  const { navigateTo, openCatalogWithFilter } = useNavigation();

  return (
    <footer className="w-full bg-surface-container-lowest pt-space-2xl pb-space-lg text-on-surface-variant border-t border-surface-container-high/40">
      <div className="w-full px-margin lg:px-margin-desktop grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-gutter-desktop mb-space-xl">
        {/* Brand Column */}
        <div className="lg:col-span-2 flex flex-col pr-space-md">
          <div className="flex items-center gap-space-xs mb-space-md">
            <span className="font-headline-sm text-headline-sm uppercase text-on-surface tracking-wider">
              CARLINFRAGANCE
            </span>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant mb-space-md max-w-sm leading-relaxed">
            Alta perfumería y fragancias exclusivas en Lima y todo el Perú. Tu esencia habla antes que tus palabras. Curaduría de autor y casas históricas con garantía absoluta de autenticidad.
          </p>
          <div className="flex flex-wrap items-center gap-space-sm font-label-caps text-label-caps text-secondary uppercase tracking-widest text-[11px]">
            <span>Atelier Privé</span>
            <span>•</span>
            <span>Lima</span>
            <span>•</span>
            <span>Niche Perfumes</span>
          </div>
        </div>

        {/* Explore Links */}
        <div className="flex flex-col">
          <h3 className="font-label-caps text-label-caps uppercase text-on-surface mb-space-md tracking-[0.2em] font-medium">
            Explorar
          </h3>
          <ul className="flex flex-col gap-space-sm font-body-sm text-body-sm">
            <li>
              <button
                onClick={() => navigateTo('inicio')}
                className="hover:text-secondary transition-colors text-left"
              >
                Inicio
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('catalogo')}
                className="hover:text-secondary transition-colors text-left"
              >
                Catálogo de Perfumes
              </button>
            </li>
            <li>
              <button
                onClick={() => openCatalogWithFilter('gender', 'Hombre')}
                className="hover:text-secondary transition-colors text-left"
              >
                Perfumes para Hombre
              </button>
            </li>
            <li>
              <button
                onClick={() => openCatalogWithFilter('gender', 'Mujer')}
                className="hover:text-secondary transition-colors text-left"
              >
                Perfumes para Mujer
              </button>
            </li>
            <li>
              <button
                onClick={() => openCatalogWithFilter('gender', 'Unisex')}
                className="hover:text-secondary transition-colors text-left"
              >
                Fragancias Unisex
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('catalogo')}
                className="hover:text-secondary transition-colors text-left"
              >
                Ediciones Especiales
              </button>
            </li>
          </ul>
        </div>

        {/* Help Links */}
        <div className="flex flex-col">
          <h3 className="font-label-caps text-label-caps uppercase text-on-surface mb-space-md tracking-[0.2em] font-medium">
            Ayuda & Concierge
          </h3>
          <ul className="flex flex-col gap-space-sm font-body-sm text-body-sm">
            <li>
              <button
                onClick={() => navigateTo('nosotros')}
                className="hover:text-secondary transition-colors text-left"
              >
                Preguntas Frecuentes
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('nosotros')}
                className="hover:text-secondary transition-colors text-left"
              >
                Envíos y Entregas en Perú
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('nosotros')}
                className="hover:text-secondary transition-colors text-left"
              >
                Garantía de Autenticidad
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('nosotros')}
                className="hover:text-secondary transition-colors text-left"
              >
                Asesoría Olfativa Personalizada
              </button>
            </li>
            <li>
              <button
                onClick={() => navigateTo('carrito')}
                className="hover:text-secondary transition-colors text-left"
              >
                Seguimiento de Mi Orden
              </button>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="flex flex-col">
          <h3 className="font-label-caps text-label-caps uppercase text-on-surface mb-space-md tracking-[0.2em] font-medium">
            Atelier Privé
          </h3>
          <ul className="flex flex-col gap-space-sm font-body-sm text-body-sm">
            <li>
              <span className="text-secondary font-medium">WhatsApp:</span>{' '}
              <a
                href="https://wa.me/51987654321?text=Hola%20Carlinfragance,%20deseo%20asesoria%20personalizada"
                target="_blank"
                rel="noreferrer"
                className="hover:underline"
              >
                +51 987 654 321
              </a>
            </li>
            <li>
              <span className="text-secondary font-medium">Instagram:</span> @carlinfragance.pe
            </li>
            <li>
              <span className="text-secondary font-medium">Correo:</span> contacto@carlinfragance.pe
            </li>
            <li className="pt-space-xs text-on-surface-variant/80 text-xs">
              San Isidro / Miraflores, Lima, Perú
            </li>
            <li className="pt-space-xs flex gap-3 text-xs">
              <button onClick={() => navigateTo('nosotros')} className="hover:text-secondary underline">
                Términos
              </button>
              <button onClick={() => navigateTo('nosotros')} className="hover:text-secondary underline">
                Privacidad
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar: Payment Methods & Copyright */}
      <div className="w-full px-margin lg:px-margin-desktop pt-space-lg border-t border-surface-container-high/30 flex flex-col md:flex-row items-center justify-between gap-space-md">
        <div className="flex flex-wrap items-center gap-space-xs font-technical-mono text-technical-mono uppercase text-on-surface-variant text-[11px]">
          <span className="text-secondary pr-space-xs">Métodos de pago en Perú:</span>
          <span className="bg-surface-container px-2 py-1 text-on-surface font-semibold">Yape</span>
          <span className="bg-surface-container px-2 py-1 text-on-surface font-semibold">Plin</span>
          <span className="bg-surface-container px-2 py-1 text-on-surface font-semibold">Visa</span>
          <span className="bg-surface-container px-2 py-1 text-on-surface font-semibold">Mastercard</span>
          <span className="bg-surface-container px-2 py-1 text-on-surface font-semibold">American Express</span>
          <span className="bg-surface-container px-2 py-1 text-on-surface font-semibold">PagoEfectivo</span>
          <span className="bg-surface-container px-2 py-1 text-on-surface font-semibold">BCP / BBVA</span>
        </div>
        <div className="font-technical-mono text-technical-mono text-on-surface-variant text-center md:text-right text-[11px]">
          © 2026 CARLINFRAGANCE. Todos los derechos reservados. Lima, Perú.
        </div>
      </div>
    </footer>
  );
}
