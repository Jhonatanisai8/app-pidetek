import React, { useState, useMemo } from 'react';
import { PRODUCTS } from '../data/products';
import { useNavigation } from '../context/NavigationContext';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const { openProductDetail } = useNavigation();

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return PRODUCTS.filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q) ||
        p.pyramid?.top?.some(n => n.toLowerCase().includes(q)) ||
        p.pyramid?.heart?.some(n => n.toLowerCase().includes(q)) ||
        p.pyramid?.base?.some(n => n.toLowerCase().includes(q))
    ).slice(0, 5);
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-surface-container-lowest/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-surface-container border border-surface-container-high p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-surface-container-high mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary">search</span>
            <span className="font-label-caps text-secondary text-xs uppercase tracking-widest">
              Búsqueda Olfativa • Atelier Lima
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-on-surface p-1"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Input */}
        <div className="relative mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por fragancia, casa (Dior, Creed, YSL), nota (vainilla, oud, lavanda)..."
            className="w-full bg-surface-container-lowest border border-surface-container-highest px-4 py-3.5 text-on-surface font-body-md placeholder:text-on-surface-variant/60 focus:outline-none focus:border-secondary transition-colors"
            autoFocus
          />
        </div>

        {/* Suggestions / Results */}
        <div>
          {query.trim() === '' ? (
            <div className="py-6 text-center">
              <span className="font-technical-mono text-xs text-on-surface-variant uppercase tracking-widest block mb-2">
                Búsquedas populares
              </span>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {['Dior Sauvage', 'Baccarat Rouge 540', 'Creed Aventus', 'Libre YSL', 'Tom Ford'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="font-label-caps text-xs bg-surface-container-low hover:bg-secondary hover:text-surface-container-lowest px-3 py-1.5 transition-colors uppercase"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="flex flex-col gap-3">
              <span className="font-technical-mono text-xs text-secondary uppercase tracking-widest">
                {results.length} Fragancias Encontradas
              </span>
              {results.map((product) => (
                <div
                  key={product.id}
                  onClick={() => {
                    openProductDetail(product);
                    onClose();
                  }}
                  className="flex items-center gap-4 p-3 bg-surface-container-lowest hover:bg-surface-container-high/60 cursor-pointer transition-colors border border-transparent hover:border-secondary/30"
                >
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-12 h-16 object-cover bg-surface"
                  />
                  <div className="flex-1">
                    <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block">
                      {product.brand}
                    </span>
                    <h4 className="font-headline-sm text-base text-on-surface">
                      {product.name}
                    </h4>
                    <span className="font-body-sm text-xs text-on-surface-variant">
                      {product.family} • {product.concentration}
                    </span>
                  </div>
                  <div className="font-price-editorial text-secondary font-medium">
                    S/. {product.price.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-on-surface-variant font-body-md">
              No encontramos fragancias que coincidan con &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
