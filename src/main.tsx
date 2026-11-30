import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { Aplicacion } from './Aplicacion';
import { ProveedorTema } from './contexto/TemaContexto';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ProveedorTema>
      <HashRouter>
        <Aplicacion />
      </HashRouter>
    </ProveedorTema>
  </StrictMode>,
);
