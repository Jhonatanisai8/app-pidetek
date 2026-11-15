import React from 'react';

export default function WhatsAppFloating() {
  return (
    <aside
      aria-label="Atención al cliente"
      className="fixed bottom-6 left-6 z-40 flex items-center gap-2 group"
    >
      <a
        href="https://wa.me/51987654321?text=Hola%20Carlinfragance,%20deseo%20asesoria%20personalizada%20con%20un%20sommelier%20olfativo"
        target="_blank"
        rel="noreferrer"
        className="w-12 h-12 bg-[#25D366] text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-transform"
        aria-label="Consultar por WhatsApp con Sommelier"
      >
        <span className="material-symbols-outlined text-[26px]">chat</span>
      </a>
      <div className="hidden group-hover:block bg-surface-container-high text-on-surface font-technical-mono text-[11px] uppercase tracking-wider py-1.5 px-3 border border-surface-container-highest shadow-xl whitespace-nowrap">
        Sommelier WhatsApp en línea
      </div>
    </aside>
  );
}
