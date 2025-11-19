// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ModuloPage from './pages/ModuloPage.jsx'; 
import PerfilPage from './pages/Perfil.jsx';
import './App.css';

// Componente para proteger rutas
function RutaProtegida({ children }) {
  const { session } = useAuth();
  if (!session) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// ESTA ES LA PARTE IMPORTANTE
// Fíjate como NO hay <div className="App"> ni <header>
function App() {
  const { session } = useAuth();

  return (
    <Routes> {/* El componente <Routes> debe ser lo principal */}
      
      {/* Ruta para el Dashboard (la principal) */}
      <Route 
        path="/" 
        element={
          <RutaProtegida>
            <Dashboard />
          </RutaProtegida>
        } 
      />
      
      {/* Ruta para la página de cada módulo */}
      <Route 
        path="/modulo/:id" 
        element={
          <RutaProtegida>
            <ModuloPage />
          </RutaProtegida>
        } 
      />
      {/* --- AÑADE ESTA RUTA NUEVA --- */}
      <Route 
        path="/perfil" 
        element={
          <RutaProtegida>
            <PerfilPage />
          </RutaProtegida>
        } 
      />
      {/* Ruta para el Login */}
      <Route 
        path="/login" 
        element={
          !session ? <AuthPage /> : <Navigate to="/" replace />
        } 
      />
    </Routes>
  );
}

export default App;