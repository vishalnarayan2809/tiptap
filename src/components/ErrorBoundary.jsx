// ErrorBoundary component - Provides error recovery and user-friendly error handling
// Critical for maintaining application stability when the rich text editor encounters errors
import { Component } from 'react'

/**
 * ErrorBoundary class component - Catches JavaScript errors in child components
 * 
 * Purpose:
 * - Prevents the entire application from crashing due to editor errors
 * - Provides a user-friendly error display with recovery options
 * - Logs detailed error information for debugging
 * - Essential for rich text editors which can have complex state interactions
 * 
 * Features:
 * - Displays error message in a styled container
 * - Offers retry functionality to recover from errors
 * - Maintains error state to prevent error loops
 * - Supports custom onReset callback for additional recovery actions
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    // Initialize error state - null means no error occurred
    this.state = { error: null }
  }
  
  // Static method called when an error is thrown during rendering
  // Returns new state to update component and trigger error UI
  static getDerivedStateFromError(error) { 
    return { error } 
  }
  
  // Called after an error has been thrown - used for logging and side effects
  // Provides error details and component stack for debugging
  componentDidCatch(error, info) { 
    console.error('Editor ErrorBoundary', error, info) 
  }
  
  // Renders either the error UI or the child components
  render() {
    if (this.state.error) {
      return (
        <div style={{ border: '1px solid #dc2626', padding: '1rem', background: '#fef2f2', color: '#991b1b' }}>
          <strong>Editor crashed:</strong>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '12px' }}>{String(this.state.error.message || this.state.error)}</pre>
          {/* Retry button resets error state and calls optional onReset callback */}
          <button onClick={() => { this.setState({ error: null }); this.props.onReset?.() }} style={{ marginTop: '0.5rem' }}>Retry</button>
        </div>
      )
    }
    // No error - render children normally
    return this.props.children
  }
}
