import React, { useState } from 'react';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Toast from './components/Toast';
import SearchModal from './components/SearchModal';
import WhatsAppFloating from './components/WhatsAppFloating';

import HomeView from './views/HomeView';
import CatalogView from './views/CatalogView';
import ProductDetailView from './views/ProductDetailView';
import CartView from './views/CartView';
import CheckoutView from './views/CheckoutView';
import AboutView from './views/AboutView';

function AppContent() {
  const { currentView } = useNavigation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface antialiased selection:bg-secondary selection:text-surface-container-lowest">
      {/* Header */}
      <Header onOpenSearch={() => setIsSearchOpen(true)} />

      {/* Main View Outlet (padded below fixed header) */}
      <main className="flex-1 pt-28">
        {currentView === 'inicio' && <HomeView />}
        {currentView === 'catalogo' && <CatalogView />}
        {currentView === 'detalle' && <ProductDetailView />}
        {currentView === 'carrito' && <CartView />}
        {currentView === 'checkout' && <CheckoutView />}
        {currentView === 'nosotros' && <AboutView />}
      </main>

      {/* Global Footer */}
      <Footer />

      {/* Luxury Floatings & Modals */}
      <WhatsAppFloating />
      <Toast />
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <NavigationProvider>
        <AppContent />
      </NavigationProvider>
    </CartProvider>
  );
}
