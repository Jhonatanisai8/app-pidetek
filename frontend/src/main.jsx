import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import 'material-symbols/outlined.css';
import './index.css';

// Enviar cookies HttpOnly automáticamente en todas las peticiones al backend Java
const fetchOriginal = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
  const url = typeof input === 'string' ? input : input?.url || '';
  if (url.startsWith('http://localhost:8080')) {
    return fetchOriginal(input, { ...init, credentials: 'include' });
  }
  return fetchOriginal(input, init);
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
