// src/pages/Perfil.jsx
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient.js';
import { useAuth } from '../AuthContext.jsx';
import { Link } from 'react-router-dom';
import '../App.css'; // Reutilizamos los estilos

function PerfilPage() {
  const { user } = useAuth();
  const [puntos, setPuntos] = useState(0);
  const [medallas, setMedallas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return; // Si no hay usuario, no hagas nada

    async function getDatosPerfil() {
      try {
        setLoading(true);

        // 1. Traer los Puntos (XP) del usuario
        const { data: dataPuntos, error: errorPuntos } = await supabase
          .from('usuario')
          .select('puntos')
          .eq('id_usuario', user.id)
          .single(); // .single() trae solo 1 resultado

        if (errorPuntos) throw errorPuntos;
        setPuntos(dataPuntos.puntos);

        // 2. Traer las Medallas (Logros)
        // Esta es una consulta "join" de Supabase.
        // Pide de 'usuario_logros'...
        // ... pero trae los detalles de la tabla 'logros'
        const { data: dataMedallas, error: errorMedallas } = await supabase
          .from('usuario_logros')
          .select(`
            logros (
              titulo,
              descripcion
            )
          `)
          .eq('id_usuario', user.id);

        if (errorMedallas) throw errorMedallas;
        
        // El resultado es raro (ej. [{ logros: { titulo: ... } }])
        // así que lo "limpiamos"
        const medallasLimpias = dataMedallas.map(item => item.logros);
        setMedallas(medallasLimpias);

      } catch (error) {
        console.error("Error cargando el perfil:", error.message);
      } finally {
        setLoading(false);
      }
    }

    getDatosPerfil();
  }, [user]); // Se ejecuta cuando el 'user' está listo

  if (loading) {
    return <p>Cargando perfil...</p>;
  }

  return (
    <div className="dashboard-container" style={{ padding: '2rem' }}>
      
      {/* Botón para volver al Dashboard */}
      <Link to="/" className="logout-button" style={{ backgroundColor: '#007bff' }}>
        &larr; Volver al Dashboard
      </Link>

      <h1 style={{ textAlign: 'center' }}>Mi Perfil</h1>
      <h3 style={{ textAlign: 'center' }}>{user.email}</h3>

      {/* --- Sección de Puntos --- */}
      <div style={{ textAlign: 'center', margin: '2rem 0', backgroundColor: '#f0f0f0', padding: '1rem', borderRadius: '8px' }}>
        <h2>Total de Puntos (XP)</h2>
        <h1 style={{ fontSize: '3rem', color: '#007bff', margin: 0 }}>
          {puntos}
        </h1>
      </div>

      {/* --- Sección de Logros/Medallas --- */}
      <h2>Mis Logros (Medallas)</h2>
      <div className="modulos-lista" style={{ justifyContent: 'flex-start' }}>
        {medallas.length === 0 ? (
          <p>¡Aún no has ganado medallas! Sigue completando módulos.</p>
        ) : (
          medallas.map((medalla, index) => (
            
            <div key={index} className="modulo-card" style={{ width: '250px', borderLeftColor: '#f7e04a' }}>
              <span className="modulo-numero">🏆</span>
              <div className="modulo-info">
                <h3>{medalla.titulo}</h3>
                <p>{medalla.descripcion}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PerfilPage;