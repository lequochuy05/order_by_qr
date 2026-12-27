import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource/anton/latin-400.css';
import '@fontsource/anton/vietnamese-400.css';
import '@fontsource/lobster/latin-400.css';
import '@fontsource/lobster/vietnamese-400.css';
import '@fontsource/montserrat/latin-400.css';
import '@fontsource/montserrat/vietnamese-400.css';
import '@fontsource/montserrat/latin-500.css';
import '@fontsource/montserrat/vietnamese-500.css';
import '@fontsource/montserrat/latin-600.css';
import '@fontsource/montserrat/vietnamese-600.css';
import '@fontsource/montserrat/latin-700.css';
import '@fontsource/montserrat/vietnamese-700.css';
import '@fontsource/montserrat/latin-800.css';
import '@fontsource/montserrat/vietnamese-800.css';
import App from './App.jsx';
import { registerChunkLoadRecovery } from './lib/preloadRecovery.js';
import './styles/index.css';

registerChunkLoadRecovery();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
