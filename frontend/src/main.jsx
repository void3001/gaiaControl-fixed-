import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Suppress benign console warnings to clean up dev view
const originalWarn = console.warn;
const originalError = console.error;

console.warn = (...args) => {
  const msg = args[0]?.toString() || '';
  if (msg.includes('The width(0) and height(0) of chart should be greater than 0')) return;
  if (msg.includes('The width(-1) and height(-1) of chart should be greater than 0')) return;
  originalWarn(...args);
};

console.error = (...args) => {
  const msg = args[0]?.toString() || '';
  if (msg.includes('defaultProps will be removed')) return;
  originalError(...args);
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
