import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';

export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useCart();
  const { openProductDetail } = useNavigation();

  const isFavorite = wishlist.includes(product.id);
  const primarySize = product.sizes?.[0] || { ml: 100, label: '100 ml', price: product.price };

  return (
    <article className="bg-surface-container flex flex-col group relative p-space-md transition-all duration-300 hover:bg-surface-container-high border border-transparent hover:border-secondary/40">
      {/* Image Container with 3:4 aspect ratio */}
      <div
        onClick={() => openProductDetail(product)}
        className="relative w-full aspect-[3/4] bg-surface-container-lowest overflow-hidden mb-space-md cursor-pointer"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />

        {/* Status Badge */}
        {product.badge && (
          <div className="absolute top-2 left-2 bg-secondary text-surface-container-lowest font-technical-mono text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 z-10">
            {product.badge}
          </div>
        )}

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Añadir a lista de deseos"
          className="absolute top-2 right-2 w-8 h-8 bg-surface-container-lowest/80 text-on-surface hover:text-secondary flex items-center justify-center transition-colors z-10 backdrop-blur-xs"
          type="button"
        >
          <span
            className={`material-symbols-outlined text-[18px] transition-colors ${
              isFavorite ? 'text-secondary filled' : 'text-on-surface'
            }`}
          >
            favorite
          </span>
        </button>

        {/* Hover Quick Overlay Action */}
        <div className="absolute inset-x-0 bottom-0 bg-surface-container-lowest/90 backdrop-blur-sm p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300 flex items-center justify-between gap-2">
          <span className="font-technical-mono text-[11px] text-secondary uppercase tracking-widest">
            {product.concentration}
          </span>
          <span className="font-label-caps text-[11px] text-on-surface underline tracking-wider">
            Ver Detalle →
          </span>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="flex flex-col flex-1">
        {/* Brand & Rating Bar */}
        <div className="flex items-center justify-between gap-space-xs mb-1">
          <span className="font-technical-mono text-technical-mono text-secondary uppercase tracking-widest">
            {product.brand}
          </span>
          <div className="flex items-center gap-1 text-secondary">
            <span className="material-symbols-outlined text-[14px] filled">star</span>
            <span className="font-technical-mono text-[11px] text-on-surface font-semibold">
              {product.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Product Title */}
        <h3
          onClick={() => openProductDetail(product)}
          className="font-headline-sm text-[18px] text-on-surface uppercase mb-1 line-clamp-1 cursor-pointer hover:text-secondary transition-colors"
        >
          {product.name}
        </h3>

        {/* Olfactory Notes Teaser */}
        <p className="font-body-sm text-[12px] text-on-surface-variant mb-space-sm line-clamp-1">
          {product.pyramid?.top?.slice(0, 2).join(' • ')} • {product.family}
        </p>

        {/* Pricing & Add to Cart button */}
        <div className="mt-auto pt-space-xs flex items-center justify-between border-t border-surface-container-high/60">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="font-price-editorial text-price-editorial text-on-surface font-semibold">
                S/. {product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="font-technical-mono text-[11px] text-on-surface-variant line-through">
                  S/. {product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <span className="font-technical-mono text-[10px] text-secondary/80">
              {primarySize.label}
            </span>
          </div>

          <button
            onClick={() => addToCart(product, primarySize, 1)}
            aria-label="Añadir a la bolsa"
            className="bg-surface-container-high text-on-surface hover:bg-secondary hover:text-surface-container-lowest font-label-caps text-[11px] uppercase px-3 py-2 tracking-widest transition-colors flex items-center gap-1"
            type="button"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span className="hidden sm:inline">Bolsa</span>
          </button>
        </div>
      </div>
    </article>
  );
}
