import { Component } from 'react'
import EmptyState from './EmptyState'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <EmptyState title="Something went wrong" message="Reload the page to try again.">
        <button className="btn btn-primary" onClick={() => window.location.reload()}>Reload</button>
      </EmptyState>
    )
  }
}
