// src/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabaseClient.js'; // Asegúrate que la ruta sea correcta

// 1. Creamos el contexto
const AuthContext = createContext();

// 2. Creamos el "Proveedor" del contexto
// Este componente envolverá nuestra app y proveerá el estado de auth
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Obtenemos la sesión actual de Supabase
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Esta es la parte mágica:
    // Escuchamos CUALQUIER cambio en el estado de autenticación (login, logout)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setLoading(false); // Puede que ya no esté cargando aquí, pero por si acaso
      }
    );

    // Nos "desuscribimos" del listener cuando el componente se desmonta
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // El "value" es lo que nuestros componentes "hijos" podrán consumir
  const value = {
    session,
    user: session?.user, // El objeto 'user' está dentro de 'session'
  };

  // No mostramos la app hasta saber si hay o no sesión
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// 3. Creamos un "Hook" personalizado
// Esto es para que sea MÁS FÁCIL usar el contexto en otros componentes
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}