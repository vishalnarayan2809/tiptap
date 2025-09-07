// Main application entry point - initializes the React application
// This file is the starting point for the TipTap rich text editor application
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Creates the root React element and renders the App component
// StrictMode helps identify potential problems in development
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
