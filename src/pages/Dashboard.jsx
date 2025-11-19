// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient.js';
import { useAuth } from '../AuthContext.jsx';
import '../App.css'; 
import { Link } from 'react-router-dom'; 

// 1. IMPORTAMOS LAS IMÁGENES (Asegúrate que los nombres coincidan con tus archivos)
import robot1 from '../assets/robot_modulo_1.png'; // Cambia el nombre si es necesario
import robot2 from '../assets/robot_modulo_2.png';
import robot3 from '../assets/robot_modulo_3.png';
// import robot4 from '../assets/robot_modulo_4.png'; // Agrega más si tienes

// 2. CREAMOS EL MAPA DE IMÁGENES
// La clave (izquierda) es el 'id_modulo' de tu base de datos
// El valor (derecha) es la imagen importada
const IMAGENES_POR_MODULO = {
  1: robot1,
  2: robot2,
  3: robot3,
  // 4: robot4,
};

// Imagen por defecto por si agregas un módulo nuevo y olvidas ponerle robot
const ROBOT_DEFAULT = robot1; 

function Dashboard() {
  const { user } = useAuth(); 
  const [modulos, setModulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progreso, setProgreso] = useState(0); 

  useEffect(() => {
    if (!user) return; 

    async function getDatosDashboard() {
      try {
        setLoading(true);
        
        const { data: modulosData, error: modulosError } = await supabase
          .from('modulo')
          .select('*')
          .order('orden', { ascending: true }); 
        if (modulosError) throw modulosError;
        setModulos(modulosData);

        const { count: totalLecciones, error: errorTotal } = await supabase
          .from('leccion')
          .select('*', { count: 'exact', head: true }); 
        
        const { count: leccionesCompletadas, error: errorCompletadas } = await supabase
          .from('progreso_usuario')
          .select('*', { count: 'exact', head: true })
          .eq('id_usuario', user.id); 

        if (errorTotal || errorCompletadas) {
          console.error('Error calculando progreso');
        } else if (totalLecciones > 0) {
          const porcentaje = (leccionesCompletadas / totalLecciones) * 100;
          setProgreso(Math.round(porcentaje)); 
        } else {
          setProgreso(0); 
        }
        
      } catch (error) {
        alert(error.message);
      } finally {
        setLoading(false);
      }
    }
    
    getDatosDashboard();
  }, [user]); 

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Error al cerrar sesión:', error.message);
    }
  };

  if (loading) {
    return <p>Cargando plataforma...</p>;
  }

  return (
    <div className="dashboard-container">
      
      <header className="dashboard-header">
        <div className="logo-nav">
          <span className="logo">IAEXPLORA</span>
          <nav>
            <Link to="/" className="nav-link active">INICIO</Link>
            <Link to="/perfil" className="nav-link">MI PERFIL</Link>
            <a href="#" className="nav-link">CONTACTO</a>
          </nav>
        </div>
        <div className="user-info">
          <span className="progreso-texto">PROGRESO {progreso}%</span> 
          <span className="user-email">{user.email}</span>
          <button onClick={handleLogout} className="logout-button">
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <h1>Módulos</h1>
        <p>En esa sección, selecciona el módulo que desees realizar.</p>

        <div className="modulos-lista">
          {modulos.length === 0 ? (
            <p>Aún no hay módulos disponibles.</p>
          ) : (
            modulos.map((modulo) => {
              // 3. SELECCIONAMOS LA IMAGEN CORRECTA
              const imagenRobot = IMAGENES_POR_MODULO[modulo.id_modulo] || ROBOT_DEFAULT;

              return (
                <div key={modulo.id_modulo} className="modulo-card"> 
                  
                  <div className="modulo-header-card">
                    <span className="modulo-numero">{modulo.orden}</span>
                    {/* 4. MOSTRAMOS LA IMAGEN DEL ROBOT */}
                    <img src={imagenRobot} alt={`Robot Módulo ${modulo.orden}`} className="modulo-robot-img" />
                  </div>
                  
                  <div className="modulo-info">
                    <h3>{modulo.titulo}</h3>
                    <p>{modulo.descripcion}</p>
                  </div>
                  
                  <Link 
                    to={`/modulo/${modulo.id_modulo}`} 
                    className="modulo-boton-ir" 
                    style={{ textDecoration: 'none', textAlign: 'center' }}
                  >
                    IR
                  </Link>
                </div>
              );
            })
          )}
        </div>
        {/* --- PEGA ESTO AQUÍ (EL ESLOGAN) --- */}
        <div className="dashboard-slogan">
          🚀 ¡Explora, juega y crea el futuro con Inteligencia Artificial! ✨
        </div>
        {/* ----------------------------------- */}
      </main>
    </div>
  );
}

export default Dashboard;