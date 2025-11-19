// src/pages/AuthPage.jsx
import { useState } from 'react';
import { supabase } from '../supabaseClient'; 
import robotImg from '../assets/robot.png'; 

// --- TEXTO DEL AVISO DE PRIVACIDAD ---
const AVISO_DE_PRIVACIDAD = (
  <div>
    <p><strong>Última actualización: Noviembre 2024</strong></p>
    <p>
      Bienvenido a <strong>IAEXPLORA</strong>. Tu privacidad y la seguridad de tus datos son nuestra prioridad. 
      Este Aviso de Privacidad explica cómo recopilamos, usamos y protegemos tu información.
    </p>
    
    <h4>1. ¿Qué datos recopilamos?</h4>
    <p>Para brindarte el servicio educativo, recopilamos únicamente:</p>
    <ul>
      <li>Nombre completo o apodo (para personalizar tu experiencia).</li>
      <li>Edad (para asegurar que el contenido sea adecuado).</li>
      <li>Correo electrónico (para el inicio de sesión y recuperación de cuenta).</li>
      <li>Progreso académico (puntajes de quizzes y medallas obtenidas).</li>
    </ul>

    <h4>2. ¿Para qué usamos tus datos?</h4>
    <p>Tus datos se utilizan exclusivamente para:</p>
    <ul>
      <li>Gestionar tu acceso a la plataforma.</li>
      <li>Guardar tu progreso, puntos y logros en el sistema de gamificación.</li>
      <li>Mejorar el contenido educativo basándonos en el desempeño general.</li>
    </ul>
    <p><strong>No vendemos ni compartimos tu información con terceros con fines publicitarios.</strong></p>

    <h4>3. Consentimiento</h4>
    <p>
      Al hacer clic en "Aceptar y Registrarme", confirmas que has leído este aviso y aceptas el tratamiento de tus datos 
      personales con fines educativos dentro de la plataforma IAEXPLORA.
    </p>
  </div>
);


function AuthPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');

  const [esLogin, setEsLogin] = useState(true); 
  
  // Estado para controlar si se muestra el aviso
  const [mostrarAviso, setMostrarAviso] = useState(false);

  // --- LÓGICA PRINCIPAL ---

  // 1. Esta función se ejecuta al dar click en el botón del formulario
  const preManejarAuth = (e) => {
    e.preventDefault(); // Evita que la página se recargue
    
    if (esLogin) {
      // Si es Login, procesamos directo
      procesarLogin();
    } else {
      // Si es Registro, ¡ALTO! Mostramos el aviso primero
      setMostrarAviso(true);
    }
  };

  // 2. Función para Login (Directo)
  const procesarLogin = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });
      if (error) throw error;
    } catch (error) {
      alert(error.error_description || error.message);
    } finally {
      setLoading(false);
    }
  };

  // 3. Función para Registro (Solo se llama si aceptan el aviso)
  const procesarRegistro = async () => {
    setMostrarAviso(false); // Cerramos el modal
    setLoading(true); // Empezamos carga

    try {
      const { error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          data: {
            Nombre: nombre, 
            Edad: edad,
            puntos: 0 // Inicializamos puntos
          }
        }
      });
      if (error) throw error;
      
      alert('¡Registro exitoso! Ya puedes iniciar sesión con tus datos.');
      setEsLogin(true); // Cambiamos a la vista de Login
      setNombre('');
      setEdad('');
      setPassword('');

    } catch (error) {
      alert(error.error_description || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-container">
      
      {/* --- MODAL DE AVISO DE PRIVACIDAD --- */}
      {mostrarAviso && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>🔒 Aviso de Privacidad</h2>
            </div>
            <div className="modal-body">
              {AVISO_DE_PRIVACIDAD}
            </div>
            <div className="modal-footer">
              <button 
                className="btn-cancelar" 
                onClick={() => setMostrarAviso(false)} // Solo cierra, no registra
              >
                Cancelar
              </button>
              <button 
                className="btn-aceptar" 
                onClick={procesarRegistro} // ¡Aquí sí registra!
              >
                Aceptar y Registrarme
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- BARRA DE NAVEGACIÓN --- */}
      <header className="auth-navbar">
        <span className="auth-logo">IAEXPLORA</span>
        <nav className="auth-nav-links">
          <a href="#" className="auth-nav-link active">INICIO</a>
          <a href="#" className="auth-nav-link">CONTACTO</a>
        </nav>
        <div className="auth-toggle-container">
          <span>
            {esLogin ? '¿AÚN NO TIENES CUENTA?' : '¿YA TIENES CUENTA?'}
          </span>
          <button 
            onClick={() => setEsLogin(!esLogin)} 
            className="auth-toggle-button"
          >
            {esLogin ? 'REGÍSTRATE' : 'INICIAR SESIÓN'}
          </button>
        </div>
      </header>

      {/* --- CONTENIDO PRINCIPAL --- */}
      <main className="auth-content">
        
        <div className="auth-form-container">
          <span className="auth-welcome">¡BIENVENIDOS A</span>
          <h1 className="auth-title">IAEXPLORA!</h1>
          
          <h2>{esLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}</h2>

          {/* Usamos preManejarAuth en el onSubmit */}
          <form className="auth-form" onSubmit={preManejarAuth}>
            
            {!esLogin && (
              <>
                <label htmlFor="nombre">Nombre</label>
                <input 
                  id="nombre" className="auth-input" type="text" 
                  placeholder="Tu nombre" value={nombre} 
                  onChange={(e) => setNombre(e.target.value)} required={!esLogin}
                />
                
                <label htmlFor="edad">Edad</label>
                <input 
                  id="edad" className="auth-input" type="number" 
                  placeholder="Tu edad" value={edad} 
                  onChange={(e) => setEdad(e.target.value)} required={!esLogin}
                />
              </>
            )}

            <label htmlFor="email">Email</label>
            <input 
              id="email" className="auth-input" type="email" 
              placeholder="tu.correo@ejemplo.com" value={email} 
              onChange={(e) => setEmail(e.target.value)} required 
            />
            
            <label htmlFor="password">Contraseña</label>
            <input 
              id="password" className="auth-input" type="password" 
              placeholder="••••••••" value={password} 
              onChange={(e) => setPassword(e.target.value)} required 
            />
            
            <button type="submit" className="auth-submit-button" disabled={loading}>
              {loading ? 'CARGANDO...' : (esLogin ? 'INICIAR SESIÓN' : 'REGISTRARSE')}
            </button>
          </form>
        </div>

        <div className="auth-robot-container">
          <img src={robotImg} alt="Robot de IAExplora" className="auth-robot-img" />
        </div>
        
      </main>
    </div>
  );
}

export default AuthPage;