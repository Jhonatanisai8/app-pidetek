import React, { useState, useEffect } from 'react';

export function EncabezadoSuperior({ menuVisible = true, onToggleMenu, onAbrirRegistrarVenta }) {
  const [modoOscuro, setModoOscuro] = useState(() => {
    return localStorage.getItem('tema_vendebot') === 'dark';
  });

  useEffect(() => {
    const html = document.documentElement;
    if (modoOscuro) {
      html.classList.add('dark');
      localStorage.setItem('tema_vendebot', 'dark');
    } else {
      html.classList.remove('dark');
      localStorage.setItem('tema_vendebot', 'light');
    }
  }, [modoOscuro]);
  return (
    <header
      className={`fixed top-0 ${
        menuVisible ? 'left-0 md:left-64' : 'left-0'
      } right-0 h-16 bg-surface-container-lowest shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-30 transition-all duration-200`}
    >
      <div className="h-16 w-full px-space-lg flex items-center justify-between gap-space-md">
        <button
          onClick={onToggleMenu}
          className="p-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          type="button"
          title={menuVisible ? 'Ocultar menú' : 'Mostrar menú'}
        >
          <span className="material-symbols-outlined text-[22px]">
            {menuVisible ? 'menu_open' : 'menu'}
          </span>
        </button>
        {/* Acciones de Cabecera */}
        <div className="flex items-center gap-space-sm">
          <button
            onClick={() => setModoOscuro((prev) => !prev)}
            className="p-space-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
            type="button"
            title={modoOscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            <span className="material-symbols-outlined text-[22px]">
              {modoOscuro ? 'light_mode' : 'dark_mode'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
