import React from 'react';
import { useCart } from '../context/CartContext';

export default function Toast() {
  const { toast } = useCart();

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-surface-container-high border-l-2 border-secondary p-4 shadow-2xl transition-all duration-300 animate-slide-up">
      <div className="flex items-start gap-3">
        <span className="material-symbols-outlined text-secondary text-[22px] mt-0.5">
          verified
        </span>
        <div className="flex-1">
          <div className="font-label-caps text-[10px] uppercase text-secondary tracking-widest mb-1">
            {toast.title}
          </div>
          <div className="font-body-sm text-[13px] text-on-surface leading-tight">
            {toast.message}
          </div>
        </div>
      </div>
    </div>
  );
}
