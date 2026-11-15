import React, { useState } from 'react';
import { useNavigation } from '../context/NavigationContext';
import { useCart } from '../context/CartContext';
import logoTienda from '../assets/logo-tienda.png';

export default function Header({ onOpenSearch }) {
  const { currentView, navigateTo, openCatalogWithFilter, catalogFilters } = useNavigation();
  const { totalItems, subtotal, wishlist } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'inicio', label: 'Inicio', href: '/', action: () => navigateTo('inicio') },
    { id: 'catalogo', label: 'Perfumes', href: '/perfumes', action: () => navigateTo('catalogo') },
    { id: 'hombre', label: 'Hombre', href: '/hombre', action: () => openCatalogWithFilter('gender', 'Hombre') },
    { id: 'mujer', label: 'Mujer', href: '/mujer', action: () => openCatalogWithFilter('gender', 'Mujer') },
    { id: 'unisex', label: 'Unisex', href: '/unisex', action: () => openCatalogWithFilter('gender', 'Unisex') },
    { id: 'ofertas', label: 'Ofertas', href: '/ofertas', action: () => openCatalogWithFilter('brand', 'Todas') },
    { id: 'nosotros', label: 'Nosotros', href: '/nosotros', action: () => navigateTo('nosotros') }
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-b border-surface-container-high/40">
      {/* Top Announcement Bar */}
      <div className="bg-surface-container-lowest py-2 px-margin lg:px-margin-desktop flex items-center justify-center border-b border-surface-container-high/20">
        <div className="flex items-center gap-space-sm text-center font-technical-mono text-technical-mono uppercase text-on-surface-variant text-[11px] sm:text-xs">
          <span className="tracking-wider">ENVÍOS A TODO EL PERÚ</span>
          <span className="text-secondary text-[8px] leading-none">◆</span>
          <span className="tracking-wider">DESCUBRE TU PRÓXIMA FRAGANCIA</span>
          <span className="text-secondary text-[8px] leading-none hidden sm:inline">◆</span>
          <span className="tracking-wider hidden sm:inline">COMPRA SEGURA & ASESORÍA PERSONALIZADA</span>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="h-20 w-full px-margin lg:px-margin-desktop flex items-center justify-between gap-space-md">
        {/* Brand Identity */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('inicio');
          }}
          className="flex items-center gap-space-sm cursor-pointer group py-1"
        >
          <img
            alt="CARLINFRAGANCE Logo"
            className="h-14 sm:h-16 md:h-18 w-auto max-h-18 object-contain transition-transform duration-300 group-hover:scale-105"
            src={logoTienda}
          />
        </a>

        {/* Desktop Navigation Links (SEO semantic anchor tags) */}
        <nav className="hidden xl:flex items-center gap-space-lg">
          {navLinks.map((link) => {
            const isActive =
              (link.id === 'inicio' && currentView === 'inicio') ||
              (link.id === 'catalogo' && currentView === 'catalogo' && catalogFilters?.gender === 'Todos') ||
              (link.id === 'hombre' && currentView === 'catalogo' && catalogFilters?.gender === 'Hombre') ||
              (link.id === 'mujer' && currentView === 'catalogo' && catalogFilters?.gender === 'Mujer') ||
              (link.id === 'unisex' && currentView === 'catalogo' && catalogFilters?.gender === 'Unisex') ||
              (link.id === 'nosotros' && currentView === 'nosotros');

            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  link.action();
                }}
                className={`font-label-caps text-label-caps uppercase transition-colors tracking-widest text-[12px] ${
                  isActive
                    ? 'text-secondary font-medium underline underline-offset-8 decoration-secondary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-space-md">
          {/* Search Trigger */}
          <button
            onClick={onOpenSearch}
            aria-label="Buscar"
            className="text-on-surface-variant hover:text-secondary transition-colors flex items-center justify-center p-1"
            type="button"
          >
            <span className="material-symbols-outlined text-[22px]">search</span>
          </button>

          {/* Account */}
          <a
            href="/nosotros"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('nosotros');
            }}
            aria-label="Mi Cuenta"
            className="text-on-surface-variant hover:text-secondary transition-colors flex items-center justify-center p-1"
          >
            <span className="material-symbols-outlined text-[22px]">person</span>
          </a>

          {/* Wishlist */}
          <a
            href="/perfumes"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('catalogo');
            }}
            aria-label="Favoritos"
            className="relative text-on-surface-variant hover:text-secondary transition-colors flex items-center justify-center p-1"
          >
            <span className="material-symbols-outlined text-[22px]">favorite</span>
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-1.5 bg-secondary text-surface-container-lowest font-technical-mono text-[10px] w-4 h-4 flex items-center justify-center leading-none font-bold">
                {wishlist.length}
              </span>
            )}
          </a>

          {/* Cart with Price Badge */}
          <div className="flex items-center gap-space-xs pl-space-xs">
            <a
              href="/carrito"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('carrito');
              }}
              aria-label="Carrito de compras"
              className="relative text-on-surface-variant hover:text-secondary transition-colors flex items-center justify-center p-1"
            >
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1.5 bg-secondary text-surface-container-lowest font-technical-mono text-[10px] w-4 h-4 flex items-center justify-center leading-none font-bold">
                  {totalItems}
                </span>
              )}
            </a>
            {totalItems > 0 && (
              <a
                href="/carrito"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('carrito');
                }}
                className="hidden md:inline font-price-editorial text-price-editorial text-secondary ml-1 hover:underline"
              >
                S/. {subtotal.toFixed(2)}
              </a>
            )}
          </div>

          {/* User Icon Circle */}
          <div className="hidden sm:flex w-8 h-8 rounded-full bg-surface-container-high border border-surface-container-highest/60 items-center justify-center ml-space-xs text-secondary">
            <span className="material-symbols-outlined text-[16px]">verified_user</span>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden text-on-surface-variant hover:text-on-surface p-1"
            aria-label="Menú"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-surface-container-lowest border-t border-surface-container-high px-margin py-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                link.action();
                setMobileMenuOpen(false);
              }}
              className="text-left font-label-caps text-sm uppercase tracking-widest text-on-surface hover:text-secondary py-2 border-b border-surface-container-low block"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 flex items-center justify-between font-technical-mono text-xs text-secondary">
            <span>ATELIER PRIVÉ LIMA</span>
            <span>+51 987 654 321</span>
          </div>
        </div>
      )}
    </header>
  );
}
