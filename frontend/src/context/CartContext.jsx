import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  // Load state from localStorage or initialize empty
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('carlin_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Reset old demo mock item if present
          if (parsed.length === 1 && parsed[0]?.cartId === 'dior-sauvage-edp-100' && !localStorage.getItem('carlin_user_saved')) {
            return [];
          }
          return parsed;
        }
      }
    } catch (e) {}
    return [];
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('carlin_wishlist');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Reset old demo mock items if present
          if (parsed.length === 2 && parsed.includes('dior-sauvage-edp') && parsed.includes('ysl-libre-edp') && !localStorage.getItem('carlin_user_saved')) {
            return [];
          }
          return parsed;
        }
      }
    } catch (e) {}
    return [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const [giftWrapping, setGiftWrapping] = useState({
    enabled: false,
    message: '',
    cost: 15
  });

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('carlin_cart', JSON.stringify(cart));
    } catch (e) {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('carlin_wishlist', JSON.stringify(wishlist));
    } catch (e) {}
  }, [wishlist]);

  const showToast = (message, title = 'Atelier Privé') => {
    setToast({ message, title, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  const addToCart = (product, sizeOption, quantity = 1) => {
    const size = sizeOption ? sizeOption.label : '100 ml';
    const price = sizeOption ? sizeOption.price : product.price;
    const originalPrice = sizeOption ? sizeOption.originalPrice : product.originalPrice;
    const cartId = `${product.id}-${size.replace(/\s+/g, '-').toLowerCase()}`;

    setCart(prev => {
      const existing = prev.find(item => item.cartId === cartId);
      if (existing) {
        return prev.map(item =>
          item.cartId === cartId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        return [
          ...prev,
          {
            cartId,
            productId: product.id,
            name: product.name,
            brand: product.brand,
            image: product.images[0],
            size,
            price,
            originalPrice,
            quantity
          }
        ];
      }
    });

    showToast(`"${product.name}" (${size}) añadido a la bolsa.`);
  };

  const removeFromCart = (cartId) => {
    const item = cart.find(i => i.cartId === cartId);
    setCart(prev => prev.filter(i => i.cartId !== cartId));
    if (item) {
      showToast(`Se retiró "${item.name}" de la bolsa.`);
    }
  };

  const updateQuantity = (cartId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartId);
      return;
    }
    setCart(prev =>
      prev.map(item => (item.cartId === cartId ? { ...item, quantity } : item))
    );
  };

  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast('Eliminado de tus favoritos.');
        return prev.filter(id => id !== productId);
      } else {
        showToast('Guardado en tus favoritos.');
        return [...prev, productId];
      }
    });
  };

  const applyCoupon = (code) => {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === 'CARLIN10') {
      setAppliedCoupon({ code: 'CARLIN10', discountPercent: 10, discountAmount: 0 });
      showToast('¡Cupón CARLIN10 aplicado con éxito! (10% OFF)');
      return { success: true, message: 'Cupón de 10% aplicado' };
    } else if (cleaned === 'LUXURY50') {
      setAppliedCoupon({ code: 'LUXURY50', discountPercent: 0, discountAmount: 50 });
      showToast('¡Cupón LUXURY50 aplicado con éxito! (S/. 50 OFF)');
      return { success: true, message: 'Descuento de S/. 50 aplicado' };
    } else {
      showToast('El código ingresado no es válido o ha expirado.', 'Aviso de Cupón');
      return { success: false, message: 'Cupón no válido' };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Cupón removido de la orden.');
  };

  const clearCart = () => {
    setCart([]);
  };

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  let discount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountPercent > 0) {
      discount = Math.round(subtotal * (appliedCoupon.discountPercent / 100));
    } else if (appliedCoupon.discountAmount > 0) {
      discount = Math.min(appliedCoupon.discountAmount, subtotal);
    }
  }

  const freeShippingThreshold = 500;
  const isFreeShipping = subtotal >= freeShippingThreshold || totalItems === 0;
  const shippingCost = totalItems === 0 ? 0 : (isFreeShipping ? 0 : 15);
  const giftCost = giftWrapping.enabled ? giftWrapping.cost : 0;
  const total = Math.max(0, subtotal - discount + shippingCost + giftCost);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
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
        toast,
        addToCart,
        removeFromCart,
        updateQuantity,
        toggleWishlist,
        applyCoupon,
        removeCoupon,
        setGiftWrapping,
        clearCart,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
