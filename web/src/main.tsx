import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { connect } from './net/client';
import './index.css';

connect();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
