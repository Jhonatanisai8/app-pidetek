import React from 'react';

export function PuntoVentaView() {
  return (
    <div className="px-space-lg py-space-lg flex flex-col items-center justify-center min-h-[70vh]">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-10 max-w-lg w-full text-center flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
          <span className="material-symbols-outlined text-[36px]">construction</span>
        </div>
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider">
          En desarrollo
        </span>
        <h1 className="text-xl font-bold text-slate-900">
          Punto de Venta (POS)
        </h1>
        <p className="text-sm text-slate-500 leading-relaxed">
          Este módulo aún se encuentra en desarrollo. Próximamente podrás registrar ventas rápidas conectadas directamente con tu catálogo de productos y stock real.
        </p>
      </div>
    </div>
  );
}
