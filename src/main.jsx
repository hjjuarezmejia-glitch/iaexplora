// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './AuthContext.jsx';
import { BrowserRouter } from 'react-router-dom'; // 1. Importar

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter> {/* 2. Envolver AuthProvider con BrowserRouter */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter> {/* 3. Cerrar el wrapper */}
  </React.StrictMode>
);