// src/components/BackgroundBubble.jsx
import React from 'react';

// Colores de burbuja de fondo
const DECORATIVE_BUBBLE_COLORS = [
  'rgba(255, 204, 188, 0.3)', // Rosa claro translúcido
  'rgba(200, 230, 201, 0.3)', // Verde claro translúcido
  'rgba(187, 222, 251, 0.3)', // Azul claro translúcido
  'rgba(255, 236, 179, 0.3)', // Amarillo claro translúcido
  'rgba(225, 190, 231, 0.3)', // Morado claro translúcido
];

function BackgroundBubble({ style }) {
  const randomSize = Math.random() * 80 + 40; // Tamaño entre 40px y 120px
  const randomColor = DECORATIVE_BUBBLE_COLORS[Math.floor(Math.random() * DECORATIVE_BUBBLE_COLORS.length)];
  const randomDuration = Math.random() * 10 + 5; // Duración de animación entre 5s y 15s
  const randomDelay = Math.random() * 5; // Retraso de animación
  const randomTransform = Math.random() * 360; // Rotación inicial

  return (
    <div
      className="background-bubble"
      style={{
        width: randomSize,
        height: randomSize,
        backgroundColor: randomColor,
        animationDuration: `${randomDuration}s`,
        animationDelay: `${randomDelay}s`,
        transform: `rotate(${randomTransform}deg)`, // Rotación inicial para variar el efecto de flotar
        ...style // Permite posicionamiento externo (top, left)
      }}
    />
  );
}

export default BackgroundBubble;