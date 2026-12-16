import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './clinical.css';

try {
  if (localStorage.getItem('nx-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
} catch {}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
