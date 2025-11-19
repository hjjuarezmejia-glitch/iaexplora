// src/pages/ModuloPage.jsx
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { useAuth } from '../AuthContext.jsx';
import QuizComponent from '../components/QuizComponent.jsx';
import ChatbotComponent from '../components/ChatbotComponent.jsx';
import '../App.css'; 

function convertirUrlYoutube(url) {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname === 'www.youtube.com' && urlObj.pathname === '/watch') {
      const videoId = urlObj.searchParams.get('v');
      return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch (error) { console.error("URL no válida:", error); }
  return url; 
}

function VisorDeContenido({ leccion, userId, idModulo }) {
  const tipo = leccion.tipo_actividad;
  
  // VIDEO
  if (tipo.toLowerCase() === 'video') {
    const url = convertirUrlYoutube(leccion.contenido_url);
    return (
      <div>
        <h4>Video: {leccion.titulo}</h4>
        <iframe width="560" height="315" src={url} title={leccion.titulo}
          frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen></iframe>
        {/* ¡Sin botón! */}
      </div>
    );
  }

  // GENIALLY
  if (tipo.toLowerCase() === 'genially') {
    const url = leccion.contenido_url;
    return (
      <div>
        <h4>Presentación: {leccion.titulo}</h4>
        <iframe width="100%" height="450" src={url} title={leccion.titulo}
          frameBorder="0" allowFullScreen></iframe>
        {/* ¡Sin botón! */}
      </div>
    );
  }
  
  // QUIZ
  if (tipo.toLowerCase() === 'quiz') {
    try {
      const quizData = JSON.parse(leccion.contenido_url);
      return (
        <QuizComponent 
          quizData={quizData} 
          leccionId={leccion.id_leccion} 
          userId={userId} 
          idModulo={idModulo} 
        />
      );
    } catch (error) {
      console.error("Error al parsear el JSON del quiz:", error);
      return <p>Error: El formato del quiz es incorrecto.</p>;
    }
  }

  // CHATBOT
  if (tipo.toLowerCase() === 'chatbot') {
    return (
      <div>
        <ChatbotComponent leccion={leccion} />
        {/* ¡Sin botón! */}
      </div>
    );
  }

  return <p>Tipo de contenido no reconocido: {tipo}</p>;
}


// --- Página Principal del Módulo (CON LÓGICA AUTOMÁTICA) ---
function ModuloPage() {
  const { id } = useParams(); 
  const { user } = useAuth(); 
  const [lecciones, setLecciones] = useState([]);
  const [modulo, setModulo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [leccionActual, setLeccionActual] = useState(null);
  const [logroReciente, setLogroReciente] = useState(null);
  
  // NUEVO: Almacena los IDs de lecciones ya completadas
  const [leccionesCompletadas, setLeccionesCompletadas] = useState(new Set());

  // --- FUNCIÓN DE CARGA DE DATOS (MODIFICADA) ---
  useEffect(() => {
    if (!user) return; // Espera a que el usuario cargue

    async function getDatosModulo() {
      try {
        setLoading(true);
        const idModuloNum = Number(id);

        // 1. Cargar la info del Módulo
        const { data: dataModulo, error: errorModulo } = await supabase
          .from('modulo').select('titulo').eq('id_modulo', idModuloNum).single(); 
        if (errorModulo) throw errorModulo;
        setModulo(dataModulo);

        // 2. Cargar las lecciones del módulo
        const { data: dataLecciones, error: errorLecciones } = await supabase
          .from('leccion').select('*').eq('id_modulo', idModuloNum).order('orden', { ascending: true });
        if (errorLecciones) throw errorLecciones;
        setLecciones(dataLecciones);

        // 3. NUEVO: Cargar el progreso del usuario para este módulo
        const { data: dataProgreso, error: errorProgreso } = await supabase
          .from('progreso_usuario')
          .select('id_leccion')
          .eq('id_usuario', user.id);
        if (errorProgreso) throw errorProgreso;
        
        // Guardamos el progreso en un 'Set' para búsquedas rápidas
        setLeccionesCompletadas(new Set(dataProgreso.map(p => p.id_leccion)));

        // 4. Poner la primera lección como la "actual"
        if (dataLecciones.length > 0) {
          setLeccionActual(dataLecciones[0]);
          // Marcamos la primera lección como vista (si no es quiz)
          await handleLeccionClick(dataLecciones[0], new Set(dataProgreso.map(p => p.id_leccion)));
        }
      } catch (error) {
        console.error("Error cargando datos:", error.message);
      } finally {
        setLoading(false);
      }
    }
    getDatosModulo();
  }, [id, user]); // Se re-ejecuta si el 'id' de la URL o el 'user' cambian

  // --- FUNCIÓN DE POP-UP DE LOGRO ---
  const handleMostrarLogro = (tituloLogro) => {
    if (tituloLogro) {
      setLogroReciente(tituloLogro);
      setTimeout(() => setLogroReciente(null), 5000);
    }
  };

  // --- NUEVA FUNCIÓN: LÓGICA DE COMPLETADO AUTOMÁTICO ---
  const handleLeccionClick = async (leccion, progresoActual = leccionesCompletadas) => {
    // 1. Siempre mostramos la lección
    setLeccionActual(leccion);

    const idModuloNum = Number(id);
    
    // 2. Si es un quiz, no hacemos nada (el quiz se auto-completa al final)
    if (leccion.tipo_actividad.toLowerCase() === 'quiz') {
      return;
    }

    // 3. Si ya está completada, no hacemos nada
    if (progresoActual.has(leccion.id_leccion)) {
      return;
    }

    // 4. ¡ES NUEVA! La marcamos como completada
    try {
      // 4a. Guardar en 'progreso_usuario'
      const { error: errorProgreso } = await supabase
        .from('progreso_usuario')
        .upsert(
          { id_usuario: user.id, id_leccion: leccion.id_leccion },
          { onConflict: 'id_usuario, id_leccion' }
        );
      if (errorProgreso) throw errorProgreso;

      // 4b. Actualizar nuestro 'Set' local
      setLeccionesCompletadas(new Set(progresoActual).add(leccion.id_leccion));

      // 4c. Verificar si se ganó un logro
      const idLogroCorrespondiente = idModuloNum;
      const { data: tituloDelLogro, error: errorLogro } = await supabase.rpc(
        'verificar_logro_modulo',
        {
          id_usuario_revisar: user.id,
          id_modulo_revisar: idModuloNum,
          id_logro_a_dar: idLogroCorrespondiente,
        }
      );
      if (errorLogro) throw errorLogro;

      // 4d. Mostrar el pop-up de logro si se ganó
      handleMostrarLogro(tituloDelLogro);

    } catch (error) {
      console.error("Error al marcar lección como vista:", error.message);
    }
  };


  if (loading || !user) { 
    return <p>Cargando lecciones...</p>;
  }
  
  if (!modulo) {
    return ( <div><p>Módulo no encontrado.</p><Link to="/">Volver al inicio</Link></div> );
  }

  return (
    <div className="dashboard-container" style={{ padding: '2rem' }}>
      
      <Link to="/" className="logout-button" style={{ backgroundColor: '#007bff' }}>
        &larr; Volver al Dashboard
      </Link>

      <h2>{modulo.titulo}</h2>
      
      {/* Pop-up de Logro (igual que antes) */}
      {logroReciente && (
        <div style={{
          position: 'fixed', top: '20px', right: '20px', 
          backgroundColor: '#f7e04a', border: '2px solid #333',
          padding: '1rem 2rem', borderRadius: '10px', zIndex: 1000,
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
        }}>
          <h3>🏆 ¡LOGRO DESBLOQUEADO! 🏆</h3>
          <p>{logroReciente}</p>
        </div>
      )}

      <div style={{ display: 'flex', gap: '2rem' }}>
        
        {/* Columna 1: Lista de Lecciones */}
        <div style={{ width: '30%', borderRight: '1px solid #ccc', paddingRight: '1rem' }}>
          <h3>Lecciones</h3>
          {lecciones.map((leccion) => (
            <div 
              key={leccion.id_leccion} 
              // ¡USA LA NUEVA FUNCIÓN DE CLICK!
              onClick={() => handleLeccionClick(leccion)}
              style={{
                padding: '10px', cursor: 'pointer',
                backgroundColor: leccionActual?.id_leccion === leccion.id_leccion ? '#f0f0f0' : 'transparent',
                fontWeight: leccionActual?.id_leccion === leccion.id_leccion ? 'bold' : 'normal',
                // Mostramos un check si ya está completada
                color: leccionesCompletadas.has(leccion.id_leccion) ? '#28a745' : '#333'
              }}
            >
              {leccion.titulo} ({leccion.tipo_actividad})
              {/* Añadimos un checkmark visual */}
              {leccionesCompletadas.has(leccion.id_leccion) && ' ✅'}
            </div>
          ))}
        </div>

        {/* Columna 2: Visor de Contenido */}
        <div style={{ width: '70%' }}>
          {leccionActual ? (
            <VisorDeContenido 
              leccion={leccionActual} 
              userId={user.id}
              idModulo={Number(id)}
              // onLeccionCompletada={handleMostrarLogro} // Ya no pasamos esto
            />
          ) : (
            <p>Selecciona una lección para comenzar.</p>
          )}
        </div>

      </div>
    </div>
  );
}

export default ModuloPage;