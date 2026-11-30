import { Navigate, Route, Routes } from 'react-router-dom';
import { MarcoPrincipal } from './componentes/MarcoPrincipal';
import { PaginaInicio } from './paginas/PaginaInicio';
import { PaginaDiccionario } from './paginas/PaginaDiccionario';
import { PaginaGuiaDialectal } from './paginas/PaginaGuiaDialectal';
import { PaginaSaberes } from './paginas/PaginaSaberes';
import { PaginaMorfologia } from './paginas/PaginaMorfologia';
import { PaginaPractica } from './paginas/PaginaPractica';
import { PaginaHistoria } from './paginas/PaginaHistoria';
import { PaginaNoEncontrada } from './paginas/PaginaNoEncontrada';

export function Aplicacion() {
  return (
    <Routes>
      <Route path="/" element={<MarcoPrincipal />}>
        <Route index element={<PaginaInicio />} />
        <Route path="diccionario" element={<PaginaDiccionario />} />
        <Route path="diccionario/entrada/:entradaId" element={<PaginaDiccionario />} />
        <Route path="practica" element={<PaginaPractica />} />
        <Route path="guia-dialectal" element={<PaginaGuiaDialectal />} />
        <Route path="saberes" element={<PaginaSaberes />} />
        <Route path="morfologia" element={<PaginaMorfologia />} />
        {/* Rutas heredadas para compatibilidad de enlaces antiguos */}
        <Route path="analizador" element={<Navigate to="/morfologia" replace />} />
        <Route path="cursos" element={<Navigate to="/practica" replace />} />
        <Route path="historia" element={<PaginaHistoria />} />
        <Route path="*" element={<PaginaNoEncontrada />} />
      </Route>
    </Routes>
  );
}
