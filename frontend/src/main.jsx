import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// In production, register the PWA Service Worker.
// In Vite dev, unregister any prior SW and purge cached dev dep chunks so ?v= hashes never mix React instances.
if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    Promise.all([
      navigator.serviceWorker.getRegistrations().then((regs) =>
        Promise.all(regs.map((reg) => reg.unregister()))
      ),
      'caches' in window
        ? caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        : Promise.resolve([]),
    ])
      .then(([unregistered]) => {
        if (unregistered.some(Boolean)) {
          try {
            if (!sessionStorage.getItem('sankalp_dev_sw_cleaned')) {
              sessionStorage.setItem('sankalp_dev_sw_cleaned', '1');
              window.location.reload();
            }
          } catch (_) {}
        }
      })
      .catch(() => {});
  } else {
    const registerSw = () => {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          console.log('[SANKALP AI PWA] Service Worker active:', reg.scope);
        })
        .catch((err) => {
          console.warn('[SANKALP AI PWA] Service Worker registration failed:', err);
        });
    };

    if (document.readyState === 'complete') {
      registerSw();
    } else {
      window.addEventListener('load', registerSw);
    }
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
