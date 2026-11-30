import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AvisosProvider } from './context/AvisosContext';
import { ReservaProvider } from './context/ReservaContext';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AvisosProvider>
        <ReservaProvider>
          <App />
        </ReservaProvider>
      </AvisosProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
