import React, { createContext, useContext, useState, useEffect } from 'react';
import { PRODUCTS } from '../data/products';

const NavigationContext = createContext(null);

function resolveRouteFromPath(pathname) {
  const path = pathname.toLowerCase().replace(/\/$/, '') || '/';

  if (path === '' || path === '/') {
    return { view: 'inicio' };
  }
  if (path === '/perfumes' || path === '/catalogo') {
    return { view: 'catalogo', filter: { gender: 'Todos', family: 'Todas', brand: 'Todas' } };
  }
  if (path === '/hombre') {
    return { view: 'catalogo', filter: { gender: 'Hombre', family: 'Todas', brand: 'Todas' } };
  }
  if (path === '/mujer') {
    return { view: 'catalogo', filter: { gender: 'Mujer', family: 'Todas', brand: 'Todas' } };
  }
  if (path === '/unisex') {
    return { view: 'catalogo', filter: { gender: 'Unisex', family: 'Todas', brand: 'Todas' } };
  }
  if (path === '/ofertas') {
    return { view: 'catalogo', filter: { gender: 'Todos', family: 'Todas', brand: 'Todas' } };
  }
  if (path === '/carrito') {
    return { view: 'carrito' };
  }
  if (path === '/checkout') {
    return { view: 'checkout' };
  }
  if (path === '/nosotros') {
    return { view: 'nosotros' };
  }
  if (path.startsWith('/perfume/') || path.startsWith('/producto/')) {
    const id = path.split('/')[2];
    const found = PRODUCTS.find(p => p.id === id);
    if (found) {
      return { view: 'detalle', product: found };
    }
    return { view: 'catalogo' };
  }
  return { view: 'inicio' };
}

export function NavigationProvider({ children }) {
  const initialRoute = resolveRouteFromPath(window.location.pathname);

  const [currentView, setCurrentView] = useState(initialRoute.view);
  const [selectedProduct, setSelectedProduct] = useState(initialRoute.product || PRODUCTS[0]);
  const [catalogFilters, setCatalogFilters] = useState({
    gender: initialRoute.filter?.gender || 'Todos',
    family: initialRoute.filter?.family || 'Todas',
    concentration: 'Todas',
    brand: initialRoute.filter?.brand || 'Todas',
    search: '',
    sortBy: 'relevance',
    maxPrice: 2000,
    inStockOnly: false
  });

  // Keep window scrolled to top upon page navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView, selectedProduct]);

  // Sync with browser Back and Forward navigation buttons
  useEffect(() => {
    const handlePopState = () => {
      const route = resolveRouteFromPath(window.location.pathname);
      if (route.view === 'detalle' && route.product) {
        setSelectedProduct(route.product);
      }
      if (route.filter) {
        setCatalogFilters(prev => ({
          ...prev,
          ...route.filter
        }));
      }
      setCurrentView(route.view);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (view, payload = {}, updateHistory = true) => {
    let targetUrl = '/';
    if (view === 'inicio') {
      targetUrl = '/';
    } else if (view === 'catalogo') {
      if (payload.filter?.gender === 'Hombre') targetUrl = '/hombre';
      else if (payload.filter?.gender === 'Mujer') targetUrl = '/mujer';
      else if (payload.filter?.gender === 'Unisex') targetUrl = '/unisex';
      else targetUrl = '/perfumes';
    } else if (view === 'carrito') {
      targetUrl = '/carrito';
    } else if (view === 'checkout') {
      targetUrl = '/checkout';
    } else if (view === 'nosotros') {
      targetUrl = '/nosotros';
    } else if (view === 'detalle') {
      const prod = payload.product || selectedProduct;
      targetUrl = `/perfume/${prod.id}`;
    }

    if (view === 'detalle' && payload.product) {
      setSelectedProduct(payload.product);
    }
    if (view === 'catalogo' && payload.filter) {
      setCatalogFilters(prev => ({
        ...prev,
        ...payload.filter
      }));
    }
    setCurrentView(view);

    if (updateHistory && window.location.pathname !== targetUrl) {
      window.history.pushState({ view, payload }, '', targetUrl);
    }
  };

  const openProductDetail = (product) => {
    setSelectedProduct(product);
    setCurrentView('detalle');
    const targetUrl = `/perfume/${product.id}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ view: 'detalle', product }, '', targetUrl);
    }
  };

  const openCatalogWithFilter = (filterKey, filterValue) => {
    setCatalogFilters(prev => ({
      ...prev,
      gender: filterKey === 'gender' ? filterValue : 'Todos',
      family: filterKey === 'family' ? filterValue : 'Todas',
      brand: filterKey === 'brand' ? filterValue : 'Todas',
      search: filterKey === 'search' ? filterValue : ''
    }));
    setCurrentView('catalogo');

    let targetUrl = '/perfumes';
    if (filterKey === 'gender' && ['Hombre', 'Mujer', 'Unisex'].includes(filterValue)) {
      targetUrl = `/${filterValue.toLowerCase()}`;
    }
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ view: 'catalogo', filterKey, filterValue }, '', targetUrl);
    }
  };

  return (
    <NavigationContext.Provider
      value={{
        currentView,
        selectedProduct,
        catalogFilters,
        setCatalogFilters,
        navigateTo,
        openProductDetail,
        openCatalogWithFilter,
        setSelectedProduct
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
