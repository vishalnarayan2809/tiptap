import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error, info) { console.error('Editor ErrorBoundary', error, info) }
  render() {
    if (this.state.error) {
      return (
        <div style={{ border: '1px solid #dc2626', padding: '1rem', background: '#fef2f2', color: '#991b1b' }}>
          <strong>Editor crashed:</strong>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: '12px' }}>{String(this.state.error.message || this.state.error)}</pre>
          <button onClick={() => { this.setState({ error: null }); this.props.onReset?.() }} style={{ marginTop: '0.5rem' }}>Retry</button>
        </div>
      )
    }
    return this.props.children
  }
}
