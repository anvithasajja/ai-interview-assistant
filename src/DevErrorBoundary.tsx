import { Component } from 'react';
import type { ReactNode } from 'react';


export default class DevErrorBoundary extends Component<{children:ReactNode},{err?:Error}> {
  state = { err: undefined as Error | undefined };
  static getDerivedStateFromError(err: Error){ return { err } }
  componentDidCatch(err: Error){ console.error('Render error:', err) }
  render(){
    if (this.state.err) {
      return (
        <div style={{padding:20,fontFamily:'system-ui',color:'#f5222d'}}>
          <h2>💥 Component crashed</h2>
          <pre>{String(this.state.err?.message || this.state.err)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}
