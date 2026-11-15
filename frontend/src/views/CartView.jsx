import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { CROSS_SELL_ITEMS, PRODUCTS } from '../data/products';

export default function CartView() {
  const {
    cart,
    totalItems,
    subtotal,
    discount,
    shippingCost,
    isFreeShipping,
    freeShippingThreshold,
    giftWrapping,
    giftCost,
    total,
    appliedCoupon,
    removeFromCart,
    updateQuantity,
    applyCoupon,
    removeCoupon,
    setGiftWrapping,
    clearCart,
    addToCart,
    showToast
  } = useCart();

  const { navigateTo, openProductDetail } = useNavigation();
  const [couponInput, setCouponInput] = useState('');

  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const freeShippingProgress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    applyCoupon(couponInput);
    setCouponInput('');
  };

  const addCrossSellItem = (cs) => {
    // Fake product for cross-sell
    const dummyProduct = {
      id: cs.id,
      name: cs.name,
      brand: 'CARLIN ATELIER',
      price: cs.price,
      images: [cs.image],
      sizes: [{ ml: 0, label: 'Unidad', price: cs.price }]
    };
    addToCart(dummyProduct, dummyProduct.sizes[0], 1);
  };

  return (
    <div className="w-full flex flex-col bg-surface min-h-screen">
      {/* Top Breadcrumb & Title */}
      <section className="w-full bg-surface-container-lowest px-margin lg:px-margin-desktop py-space-md border-b border-surface-container-high/40">
        <div className="flex items-center gap-2 font-technical-mono text-xs text-on-surface-variant uppercase tracking-widest mb-3">
          <button onClick={() => navigateTo('inicio')} className="hover:text-secondary">
            Inicio
          </button>
          <span>/</span>
          <button onClick={() => navigateTo('catalogo')} className="hover:text-secondary">
            Perfumes
          </button>
          <span>/</span>
          <span className="text-secondary">Bolsa de Compras</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="font-label-caps text-xs text-secondary uppercase tracking-[0.25em] block mb-1">
              Curaduría Personal
            </span>
            <h1 className="font-display-hero text-3xl lg:text-4xl text-on-surface uppercase tracking-tight">
              Bolsa de Adquisiciones
            </h1>
          </div>
          <span className="font-technical-mono text-xs text-on-surface-variant uppercase">
            {totalItems} {totalItems === 1 ? 'Fragancia' : 'Fragancias'} Seleccionadas
          </span>
        </div>

        {/* Free Shipping Progress Banner */}
        <div className="mt-4 p-4 bg-surface-container border border-surface-container-high">
          <div className="flex justify-between items-center text-xs font-technical-mono mb-2">
            <span className="text-on-surface">
              {isFreeShipping ? (
                <span className="text-secondary font-bold flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">verified</span>
                  ¡FELICITACIONES! TIENES ENVÍO GRATUITO A TODO EL PERÚ
                </span>
              ) : (
                <span>
                  Estás a <strong className="text-secondary">S/. {remainingForFreeShipping.toFixed(2)}</strong> de Envío Gratuito
                </span>
              )}
            </span>
            <span className="text-on-surface-variant">Meta: S/. {freeShippingThreshold.toFixed(2)}</span>
          </div>
          <div className="w-full h-1.5 bg-surface-container-lowest overflow-hidden">
            <div
              className="h-full bg-secondary transition-all duration-500"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* Cart Workspace: 2-Column Split */}
      <section className="w-full px-margin lg:px-margin-desktop py-space-xl flex-1">
        {cart.length === 0 ? (
          <div className="bg-surface-container p-12 text-center border border-surface-container-high max-w-2xl mx-auto my-12">
            <span className="material-symbols-outlined text-secondary text-5xl mb-3">
              shopping_bag
            </span>
            <h3 className="font-headline-sm text-2xl text-on-surface uppercase mb-2">
              Tu bolsa está vacía
            </h3>
            <p className="font-body-md text-sm text-on-surface-variant mb-6 max-w-md mx-auto">
              Aún no has añadido ninguna creación olfativa a tu selección. Explora nuestro catálogo de perfumes y casas legendarias.
            </p>
            <button
              onClick={() => navigateTo('catalogo')}
              className="bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase px-8 py-3.5 tracking-widest hover:bg-on-surface transition-colors font-semibold"
            >
              Explorar Catálogo Privé
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
            {/* Left Column: Items Table (70% / 8 Cols) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="bg-surface-container border border-surface-container-high">
                {/* Table Header */}
                <div className="hidden sm:grid grid-cols-12 gap-4 p-4 border-b border-surface-container-high font-technical-mono text-xs text-on-surface-variant uppercase tracking-wider">
                  <div className="col-span-6">Fragancia / Creación</div>
                  <div className="col-span-2 text-center">Precio</div>
                  <div className="col-span-2 text-center">Cantidad</div>
                  <div className="col-span-2 text-right">Subtotal</div>
                </div>

                {/* Items List */}
                <div className="divide-y divide-surface-container-high/60">
                  {cart.map((item) => (
                    <div
                      key={item.cartId}
                      className="p-4 sm:p-5 flex flex-col sm:grid sm:grid-cols-12 gap-4 items-center"
                    >
                      {/* Thumbnail & Identity */}
                      <div className="w-full sm:col-span-6 flex items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-20 object-cover bg-surface-container-lowest border border-surface-container-high"
                        />
                        <div className="flex-1">
                          <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block">
                            {item.brand}
                          </span>
                          <h4 className="font-headline-sm text-base text-on-surface uppercase mb-1">
                            {item.name}
                          </h4>
                          <span className="font-technical-mono text-xs text-on-surface-variant bg-surface-container-low px-2 py-0.5 inline-block">
                            Formato: {item.size}
                          </span>
                        </div>
                      </div>

                      {/* Unit Price */}
                      <div className="w-full sm:col-span-2 sm:text-center flex justify-between sm:block">
                        <span className="sm:hidden font-technical-mono text-xs text-on-surface-variant uppercase">
                          Precio:
                        </span>
                        <span className="font-price-editorial text-sm text-on-surface">
                          S/. {item.price.toFixed(2)}
                        </span>
                      </div>

                      {/* Quantity Stepper */}
                      <div className="w-full sm:col-span-2 flex justify-between sm:justify-center items-center">
                        <span className="sm:hidden font-technical-mono text-xs text-on-surface-variant uppercase">
                          Cantidad:
                        </span>
                        <div className="flex items-center border border-surface-container-high bg-surface-container-lowest">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-on-surface hover:text-secondary text-sm"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-technical-mono text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-on-surface hover:text-secondary text-sm"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Subtotal & Remove */}
                      <div className="w-full sm:col-span-2 flex justify-between sm:justify-end items-center gap-3">
                        <span className="sm:hidden font-technical-mono text-xs text-on-surface-variant uppercase">
                          Subtotal:
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-price-editorial text-sm text-secondary font-semibold">
                            S/. {(item.price * item.quantity).toFixed(2)}
                          </span>
                          <button
                            onClick={() => removeFromCart(item.cartId)}
                            aria-label="Eliminar"
                            className="text-on-surface-variant hover:text-red-400 p-1"
                          >
                            <span className="material-symbols-outlined text-lg">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Gift Option Card */}
                <div className="p-4 bg-surface-container-low border-t border-surface-container-high">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="gift-option"
                      checked={giftWrapping.enabled}
                      onChange={(e) =>
                        setGiftWrapping(prev => ({ ...prev, enabled: e.target.checked }))
                      }
                      className="mt-1 accent-secondary"
                    />
                    <div className="flex-1">
                      <label htmlFor="gift-option" className="font-label-caps text-xs text-on-surface uppercase tracking-wider block cursor-pointer">
                        Presentación para Regalo de Lujo (+S/. 15.00)
                      </label>
                      <p className="font-body-sm text-xs text-on-surface-variant mt-0.5">
                        Incluye caja dura negra mate con lazo de satén, sello de cera en relieve y tarjeta personalizada caligrafiada a mano.
                      </p>
                      {giftWrapping.enabled && (
                        <div className="mt-3">
                          <input
                            type="text"
                            value={giftWrapping.message}
                            onChange={(e) =>
                              setGiftWrapping(prev => ({ ...prev, message: e.target.value }))
                            }
                            placeholder="Escribe el mensaje para la tarjeta de regalo..."
                            className="w-full bg-surface-container px-3 py-2 text-xs font-body-md border border-surface-container-high focus:outline-none focus:border-secondary"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="p-4 bg-surface-container-lowest border-t border-surface-container-high flex justify-between items-center">
                  <button
                    onClick={() => navigateTo('catalogo')}
                    className="font-label-caps text-xs uppercase text-on-surface-variant hover:text-secondary tracking-widest flex items-center gap-1"
                  >
                    <span>← Continuar Explorando</span>
                  </button>
                  <button
                    onClick={clearCart}
                    className="font-technical-mono text-xs uppercase text-on-surface-variant hover:text-red-400 underline"
                  >
                    Vaciar Bolsa
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Order Summary (30% / 4 Cols) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-surface-container p-6 border border-surface-container-high relative">
                {/* Gold Top Accent Line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-secondary" />

                <h3 className="font-label-caps text-xs text-secondary uppercase tracking-[0.25em] mb-4 font-semibold">
                  Resumen de la Orden
                </h3>

                {/* Calculation Rows */}
                <div className="flex flex-col gap-3 font-technical-mono text-xs pb-4 border-b border-surface-container-high">
                  <div className="flex justify-between items-center">
                    <span className="text-on-surface-variant uppercase">Subtotal</span>
                    <span className="text-on-surface">S/. {subtotal.toFixed(2)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between items-center text-secondary">
                      <div className="flex items-center gap-1">
                        <span>Descuento ({appliedCoupon?.code})</span>
                        <button onClick={removeCoupon} className="text-xs hover:text-red-400">✕</button>
                      </div>
                      <span>- S/. {discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-on-surface-variant uppercase">Envío</span>
                    <span className="text-on-surface">
                      {shippingCost === 0 ? (
                        <span className="text-secondary font-bold">GRATIS</span>
                      ) : (
                        `S/. ${shippingCost.toFixed(2)}`
                      )}
                    </span>
                  </div>

                  {giftWrapping.enabled && (
                    <div className="flex justify-between items-center text-on-surface">
                      <span className="text-on-surface-variant uppercase">Empaque de Regalo</span>
                      <span>S/. {giftCost.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {/* Total */}
                <div className="flex justify-between items-baseline py-4 border-b border-surface-container-high">
                  <span className="font-headline-sm text-base text-on-surface uppercase">
                    Total a Pagar
                  </span>
                  <div className="text-right">
                    <span className="font-display-hero text-2xl text-secondary font-bold">
                      S/. {total.toFixed(2)}
                    </span>
                    <span className="font-technical-mono text-[10px] text-on-surface-variant block">
                      IGV incluido
                    </span>
                  </div>
                </div>

                {/* Coupon Input Block */}
                <form onSubmit={handleApplyCoupon} className="mt-4 mb-5">
                  <label className="font-technical-mono text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1.5">
                    ¿Tienes un código de cupón?
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Ej. CARLIN10"
                      className="flex-1 bg-surface-container-lowest px-3 py-2 text-xs font-technical-mono uppercase border border-surface-container-high focus:outline-none focus:border-secondary"
                    />
                    <button
                      type="submit"
                      className="bg-surface-container-high text-on-surface hover:bg-secondary hover:text-surface-container-lowest font-label-caps text-xs uppercase px-4 py-2 transition-colors border border-surface-container-highest"
                    >
                      Aplicar
                    </button>
                  </div>
                </form>

                {/* Checkout CTA */}
                <button
                  type="button"
                  onClick={() => navigateTo('checkout')}
                  className="w-full bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase py-4 tracking-[0.2em] hover:bg-on-surface transition-colors font-semibold flex items-center justify-center gap-2"
                >
                  <span>Proceder al Checkout Seguro</span>
                  <span className="material-symbols-outlined text-[18px]">lock</span>
                </button>

                {/* Security and Reassurance */}
                <div className="pt-4 mt-4 border-t border-surface-container-high/40 flex flex-col gap-2 font-technical-mono text-[11px] text-on-surface-variant/80">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary text-sm">shield</span>
                    <span>Pagos encriptados con seguridad SSL 256-bit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-secondary text-sm">cycle</span>
                    <span>Garantía de originalidad incondicional</span>
                  </div>
                </div>
              </div>

              {/* Concierge Contact */}
              <div className="bg-surface-container-lowest p-4 border border-surface-container-high text-center">
                <span className="font-technical-mono text-xs text-on-surface-variant block mb-1">
                  ¿Prefieres coordinar tu orden por WhatsApp?
                </span>
                <a
                  href="https://wa.me/51987654321?text=Hola,%20tengo%20un%20pedido%20en%20la%20bolsa%20y%20deseo%20asistencia"
                  target="_blank"
                  rel="noreferrer"
                  className="font-label-caps text-xs text-secondary uppercase hover:underline"
                >
                  Asistencia Inmediata: +51 987 654 321 →
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Cross-sell Section: Complementary Rituals */}
        <div className="mt-space-2xl pt-space-xl border-t border-surface-container-high/40">
          <div className="mb-6">
            <span className="font-label-caps text-xs text-secondary uppercase tracking-widest block mb-1">
              Rituales Complementarios
            </span>
            <h3 className="font-headline-lg text-2xl text-on-surface uppercase">
              Completa Tu Experiencia Olfativa
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {CROSS_SELL_ITEMS.map((cs) => (
              <div
                key={cs.id}
                className="bg-surface-container p-4 border border-surface-container-high flex flex-col justify-between"
              >
                <div>
                  <img
                    src={cs.image}
                    alt={cs.name}
                    className="w-full aspect-[4/3] object-cover mb-3 bg-surface-container-lowest"
                  />
                  <span className="font-technical-mono text-[10px] text-secondary uppercase tracking-widest block mb-1">
                    {cs.category}
                  </span>
                  <h4 className="font-headline-sm text-sm text-on-surface uppercase mb-1">
                    {cs.name}
                  </h4>
                  <p className="font-body-sm text-xs text-on-surface-variant mb-3">
                    {cs.description}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-surface-container-high">
                  <span className="font-price-editorial text-sm text-on-surface font-semibold">
                    S/. {cs.price.toFixed(2)}
                  </span>
                  <button
                    onClick={() => addCrossSellItem(cs)}
                    className="bg-surface-container-high hover:bg-secondary hover:text-surface-container-lowest font-label-caps text-[11px] uppercase px-3 py-1.5 transition-colors"
                  >
                    + Añadir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
