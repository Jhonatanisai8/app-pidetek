import React, { useState } from 'react';

export function ModalRegistrarVenta({ abierto, onCerrar }) {
  const [producto, setProducto] = useState('Plan Panadería Pro Panify');
  const [monto, setMonto] = useState('149.00');
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');

  if (!abierto) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Venta registrada exitosamente para ${cliente || 'Cliente'} por S/ ${monto}`);
    onCerrar();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-surface-container-lowest w-full max-w-md rounded-2xl shadow-xl border border-surface-container overflow-hidden">
        <div className="p-space-lg bg-surface-container-low flex justify-between items-center border-b border-surface-container">
          <div className="flex items-center gap-2 text-primary font-bold">
            <span className="material-symbols-outlined">add_shopping_cart</span>
            <span className="font-headline-sm text-headline-sm">Registrar Nueva Venta</span>
          </div>
          <button
            onClick={onCerrar}
            className="text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-space-lg flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1">
              Producto o Servicio
            </label>
            <select
              value={producto}
              onChange={(e) => setProducto(e.target.value)}
              className="w-full bg-surface-container px-3 py-2 rounded-lg text-sm text-on-surface outline-none border border-transparent focus:border-primary"
            >
              <option value="Plan Emprendedor Panify">Plan Emprendedor Panify (S/ 79.00)</option>
              <option value="Plan Panadería Pro Panify">Plan Panadería Pro Panify (S/ 149.00)</option>
              <option value="Plan Cadena / Multisede">Plan Cadena / Multisede (S/ 249.00)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1">
              Monto (S/)
            </label>
            <input
              type="number"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              className="w-full bg-surface-container px-3 py-2 rounded-lg text-sm text-on-surface outline-none border border-transparent focus:border-primary font-bold"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1">
              Nombre del Cliente
            </label>
            <input
              type="text"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              placeholder="Ej. Carlos Mendoza"
              className="w-full bg-surface-container px-3 py-2 rounded-lg text-sm text-on-surface outline-none border border-transparent focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1">
              Teléfono WhatsApp
            </label>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="+51 987 654 321"
              className="w-full bg-surface-container px-3 py-2 rounded-lg text-sm text-on-surface outline-none border border-transparent focus:border-primary font-mono"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2 border-t border-surface-container mt-2">
            <button
              type="button"
              onClick={onCerrar}
              className="px-4 py-2 text-sm text-on-surface-variant hover:text-on-surface font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="bg-primary text-on-primary px-5 py-2 rounded-lg text-sm font-bold hover:bg-primary-container transition-colors shadow-sm"
            >
              Confirmar Venta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
