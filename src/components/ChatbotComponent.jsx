// src/components/ChatbotComponent.jsx
import React from 'react';
import '../App.css'; // Reutilizamos los estilos

// --- ¡TU NUEVA URL DE BOTPRESS VA AQUÍ! ---
const CHATBOT_URL = "https://cdn.botpress.cloud/webchat/v3.3/shareable.html?configUrl=https://files.bpcontent.cloud/2025/11/13/13/20251113134313-LGR3U9LK.json";



function ChatbotComponent({ leccion }) {
 
  const instruccion = leccion.contenido_url;

  return (
    <div className="chatbot-leccion-container">
      
      {/* --- 1. Cuadro de Instrucción (Tu Misión) --- */}
      <div className="chatbot-instruccion">
        <h3>Tu Misión 🚀</h3>
        <p>{instruccion}</p>
        <p style={{ marginTop: '1rem', fontWeight: 'bold' }}>
          Usa el chatbot de abajo para completar tu misión.
        </p>
      </div>
      
      {/* --- 2. Cuadro del Chatbot Incrustado --- */}
      <div className="chatbot-iframe-container">
        <iframe
          src={CHATBOT_URL}
          width="100%"
          height="600px" // Puedes ajustar esta altura
          frameBorder="0"
          style={{ border: '1px solid #ccc', borderRadius: '8px' }}
        />
      </div>
    </div>
  );
}

export default ChatbotComponent;