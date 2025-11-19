// src/components/QuizComponent.jsx
import { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import BackgroundBubble from './BackgroundBubble';
import '../App.css'; 

// Configuración del juego
const TIEMPO_POR_PREGUNTA = 15;
const NUM_BURBUJAS_FONDO = 20;
const BURBUJA_COLORES_CLASES = [
  'bubble-color-1', 'bubble-color-2', 'bubble-color-3', 
  'bubble-color-4', 'bubble-color-5', 'bubble-color-6'
];

function QuizComponent({ quizData, leccionId, userId, idModulo }) {
  // Estados del juego
  const [indicePregunta, setIndicePregunta] = useState(0);
  const [tiempoRestante, setTiempoRestante] = useState(TIEMPO_POR_PREGUNTA);
  const [puntajeJuego, setPuntajeJuego] = useState(0); 
  const [racha, setRacha] = useState(0); 
  
  // Estados de control
  const [respuestasUsuario, setRespuestasUsuario] = useState({}); 
  const [estadoRespuesta, setEstadoRespuesta] = useState(null); 
  const [bloqueado, setBloqueado] = useState(false); 
  const [quizTerminado, setQuizTerminado] = useState(false);
  
  // Estados de finalización (Base de datos)
  const [guardando, setGuardando] = useState(false);
  const [puntosGanadosBD, setPuntosGanadosBD] = useState(0);
  const [logroObtenido, setLogroObtenido] = useState(null); 

  // Referencias para contenedores
  const gameAreaRef = useRef(null);
  const [bubblePositions, setBubblePositions] = useState([]);
  const [bubbleColors, setBubbleColors] = useState([]);
  const [backgroundBubbleStyles, setBackgroundBubbleStyles] = useState([]);

  // Validación inicial
  if (!quizData || !quizData.preguntas) return <p>Cargando juego...</p>;
  const { preguntas } = quizData;
  const preguntaActual = preguntas[indicePregunta];

  // --- ⏳ LÓGICA DEL TEMPORIZADOR ---
  useEffect(() => {
    if (quizTerminado || bloqueado) return;

    if (tiempoRestante === 0) {
      handleResponder(-1); 
      return;
    }

    const timerId = setTimeout(() => {
      setTiempoRestante(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timerId);
  }, [tiempoRestante, quizTerminado, bloqueado]);

  // --- 🎨 LÓGICA DE POSICIONES Y COLORES DE BURBUJAS (RESPUESTA Y FONDO) ---
  useEffect(() => {
    if (preguntaActual && gameAreaRef.current) {
      const containerWidth = gameAreaRef.current.offsetWidth;
      const containerHeight = gameAreaRef.current.offsetHeight;
      const bubbleMinSize = 120;
      const padding = 20;

      // 1. Posiciones para burbujas de RESPUESTA
      // 1. Posiciones para burbujas de RESPUESTA
      const numOptions = preguntaActual.opciones.length;
      const newResponsePositions = [];
      
      // ⭐ ZONA SEGURA: Espacio suficiente para la pregunta
      const questionAreaHeight = 300; // Altura reservada para pregunta + header + timer
      const bubbleZoneStart = questionAreaHeight + 50; // Empezar después de la pregunta
      const maxMovement = 80; // Movimiento reducido y controlado

      while (newResponsePositions.length < numOptions) {
        let overlap = true;
        let newX, newY;
        let attempts = 0;

        while (overlap && attempts < 100) {
            // ⭐ Posicionamiento con margen de seguridad
            const safeMargin = maxMovement + padding + 10;
            
            // Asegurar que no se salgan por los lados
            const minX = safeMargin;
            const maxX = containerWidth - bubbleMinSize - safeMargin;
            newX = minX + Math.random() * (maxX - minX);
            
            // Asegurar que no se salgan por arriba o abajo
            const minY = bubbleZoneStart;
            const maxY = containerHeight - bubbleMinSize - safeMargin;
            newY = minY + Math.random() * (maxY - minY);
            
            overlap = false;
            for (const pos of newResponsePositions) {
                const dist = Math.sqrt(Math.pow(newX - pos.left, 2) + Math.pow(newY - pos.top, 2));
                if (dist < bubbleMinSize * 1.5) {
                    overlap = true;
                    break;
                }
            }
            attempts++;
        }
        if (!overlap) {
            // ⭐ Movimiento muy controlado para no salirse
            // Calcular límites reales
            const canMoveRight = containerWidth - newX - bubbleMinSize - padding;
            const canMoveLeft = newX - padding;
            const canMoveDown = containerHeight - newY - bubbleMinSize - padding;
            const canMoveUp = newY - bubbleZoneStart - padding;
            
            // Movimiento horizontal (más conservador)
            const maxHorizontal = Math.min(maxMovement * 0.6, canMoveLeft, canMoveRight);
            const moveX = (Math.random() - 0.5) * 2 * maxHorizontal;
            
            // Movimiento vertical (muy pequeño, preferentemente hacia abajo)
            const maxVertical = Math.min(maxMovement * 0.4, canMoveDown);
            const moveY = Math.random() * maxVertical * 0.5; // Solo la mitad del movimiento vertical
            
            newResponsePositions.push({ 
              left: newX, 
              top: newY,
              moveX: moveX,
              moveY: moveY
            });
        }
      }
      setBubblePositions(newResponsePositions);

      // Asignar colores aleatorios y únicos a las burbujas de RESPUESTA
      const shuffledColors = BURBUJA_COLORES_CLASES.sort(() => 0.5 - Math.random());
      setBubbleColors(shuffledColors.slice(0, numOptions));

      // 2. Estilos para BURBUJAS DE FONDO
      const newBackgroundBubbleStyles = Array.from({ length: NUM_BURBUJAS_FONDO }).map(() => {
        const randX = Math.random() * containerWidth;
        const randY = Math.random() * containerHeight;
        const moveX = (Math.random() - 0.5) * 100; // Movimiento para fondo
        const moveY = (Math.random() - 0.5) * 100;
        const delay = Math.random() * 5;
        const duration = Math.random() * 10 + 10;

        return {
          left: `${randX}px`,
          top: `${randY}px`,
          '--rand-x': `${moveX}px`,
          '--rand-y': `${moveY}px`,
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
        };
      });
      setBackgroundBubbleStyles(newBackgroundBubbleStyles);
    }
  }, [preguntaActual, indicePregunta]);

  // --- 🎮 LÓGICA DE RESPUESTA ---
  const handleResponder = (indiceOpcionSeleccionada) => {
    if (bloqueado) return;
    setBloqueado(true);

    const esCorrecta = indiceOpcionSeleccionada === preguntaActual.respuesta_correcta;
    const esTiempoAgotado = indiceOpcionSeleccionada === -1;

    setRespuestasUsuario(prev => ({
      ...prev,
      [indicePregunta]: indiceOpcionSeleccionada
    }));

    if (esCorrecta) {
      setEstadoRespuesta('correct');
      setPuntajeJuego(prev => prev + 100 + (racha * 10));
      setRacha(prev => prev + 1);
    } else {
      setEstadoRespuesta(esTiempoAgotado ? 'timeout' : 'incorrect');
      setRacha(0);
    }

    setTimeout(() => {
      if (indicePregunta < preguntas.length - 1) {
        setIndicePregunta(prev => prev + 1);
        setTiempoRestante(TIEMPO_POR_PREGUNTA);
        setEstadoRespuesta(null);
        setBloqueado(false);
      } else {
        terminarQuiz();
      }
    }, 1500);
  };

  // --- 💾 GUARDADO EN BASE DE DATOS ---
  const terminarQuiz = async () => {
    setQuizTerminado(true);
    setGuardando(true);

    let correctasCount = 0;
    for (let i = 0; i < preguntas.length; i++) {
        if (respuestasUsuario[i] === preguntas[i].respuesta_correcta) {
            correctasCount++;
        }
    }
    
    let porcentajeFinal = 0;
    if (preguntas.length > 0) {
      porcentajeFinal = Math.round((correctasCount / preguntas.length) * 100);
    }

    try {
      const { error: errorRes } = await supabase.from('resultado_quiz').insert({
        id_usuario: userId, id_leccion: leccionId, puntaje: porcentajeFinal,
        respuestas_json: JSON.stringify(respuestasUsuario)
      });
      if (errorRes) throw errorRes;

      const { error: errorProg } = await supabase.from('progreso_usuario').upsert(
        { id_usuario: userId, id_leccion: leccionId },
        { onConflict: 'id_usuario, id_leccion' }
      );
      if (errorProg) throw errorProg;

      let puntosXP = (porcentajeFinal > 70) ? 50 : 10;
      setPuntosGanadosBD(puntosXP);
      await supabase.rpc('incrementar_puntos', {
        id_usuario_a_premiar: userId, puntos_a_dar: puntosXP
      });

      const { data: tituloLogro } = await supabase.rpc('verificar_logro_modulo', {
        id_usuario_revisar: userId, id_modulo_revisar: idModulo, id_logro_a_dar: idModulo
      });
      setLogroObtenido(tituloLogro);

    } catch (error) {
      console.error("Error al guardar:", error);
    } finally {
      setGuardando(false);
    }
  };

  // --- 🏆 VISTA: FIN DEL JUEGO ---
  if (quizTerminado) {
    return (
      <div className="dashboard-container" style={{ textAlign: 'center', padding: '2rem' }}>
        <h1>🏁 ¡Juego Terminado!</h1>
        
        <div style={{ fontSize: '4rem', margin: '1rem 0' }}>
            {puntajeJuego} <span style={{fontSize:'1rem'}}>pts</span>
        </div>
        
        <h3 style={{color: '#666'}}>
          Aciertos: {Math.round((puntajeJuego / (preguntas.length * 100)) * preguntas.length)} / {preguntas.length}
        </h3>

        <div style={{ backgroundColor: '#e3f2fd', padding: '1rem', borderRadius: '10px', margin: '2rem 0' }}>
            <h3 style={{margin:0, color: '#007bff'}}>+{puntosGanadosBD} XP Ganados</h3>
        </div>

        {logroObtenido && (
          <div style={{ 
            border: '3px solid #f7e04a', 
            backgroundColor: '#fffbe6', 
            padding: '1.5rem', 
            borderRadius: '15px',
            animation: 'pop 0.5s ease-out'
          }}>
            <h2>🏆 ¡LOGRO DESBLOQUEADO!</h2>
            <p style={{fontSize: '1.2rem'}}>{logroObtenido}</p>
          </div>
        )}

        <p>{guardando ? "Guardando..." : "Progreso guardado."}</p>

        <button 
          className="modulo-boton-ir"
          onClick={() => {
            setIndicePregunta(0);
            setTiempoRestante(TIEMPO_POR_PREGUNTA);
            setPuntajeJuego(0);
            setRacha(0);
            setRespuestasUsuario({});
            setQuizTerminado(false);
            setLogroObtenido(null);
            setBloqueado(false);
          }}
        >
          🔄 Jugar de Nuevo
        </button>
      </div>
    );
  }

  // --- 🎮 VISTA: JUEGO ACTIVO ---
  const porcentajeTiempo = (tiempoRestante / TIEMPO_POR_PREGUNTA) * 100;
  let colorBarra = '';
  if (estadoRespuesta === 'correct') colorBarra = '#28a745'; 
  else if (estadoRespuesta === 'incorrect' || estadoRespuesta === 'timeout') colorBarra = '#dc3545'; 
  
  return (
    <div className="full-screen-game-area" ref={gameAreaRef}>
      {/* --- BURBUJAS DE FONDO --- */}
      {backgroundBubbleStyles.map((style, index) => (
        <BackgroundBubble key={index} style={style} />
      ))}

      {/* --- CONTENIDO PRINCIPAL DEL JUEGO --- */}
      <div className="game-content-wrapper">
        <div className="game-header">
          <span>Pregunta {indicePregunta + 1}/{preguntas.length}</span>
          <span>Puntos: {puntajeJuego}</span>
        </div>

        <div className="timer-bar-container">
          <div 
            className={`timer-bar-fill ${tiempoRestante < 5 && !bloqueado ? 'danger' : ''}`}
            style={{ 
              width: `${porcentajeTiempo}%`,
              backgroundColor: colorBarra || undefined 
            }}
          ></div>
        </div>

        {racha > 1 && (
          <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
            <span className="streak-counter">🔥 Racha de {racha}! 🔥</span>
          </div>
        )}

        <div className="question-card">
          {preguntaActual.pregunta}
        </div>
      </div>

      {/* --- BURBUJAS DE RESPUESTA CON MOVIMIENTO AMPLIO --- */}
      {preguntaActual.opciones.map((opcion, idx) => {
        const colorClass = bubbleColors[idx] || BURBUJA_COLORES_CLASES[idx % BURBUJA_COLORES_CLASES.length];
        let estadoClass = '';
        if (bloqueado) {
          if (idx === preguntaActual.respuesta_correcta) {
              estadoClass = 'correct'; 
          } else if (idx === respuestasUsuario[indicePregunta]) {
              estadoClass = 'incorrect'; 
          }
        }

        const positionStyle = bubblePositions[idx] ? {
          left: `${bubblePositions[idx].left}px`,
          top: `${bubblePositions[idx].top}px`,
          animationDelay: `${idx * 0.3}s`,
          // ⭐ Variables CSS para movimiento amplio
          '--rand-x': `${bubblePositions[idx].moveX}px`,
          '--rand-y': `${bubblePositions[idx].moveY}px`,
        } : {};

        return (
          <button
            key={idx}
            className={`bubble-option ${colorClass} ${estadoClass}`}
            onClick={() => handleResponder(idx)}
            disabled={bloqueado}
            style={positionStyle}
          >
            {opcion}
          </button>
        );
      })}
      
      {estadoRespuesta === 'timeout' && (
        <p style={{color: 'red', textAlign:'center', fontWeight:'bold', marginTop:'1rem', zIndex: 10}}>
            ¡Se acabó el tiempo! ⏱️
        </p>
      )}
    </div>
  );
}

export default QuizComponent;