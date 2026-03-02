import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in 3D Engine:', error, errorInfo);
  }

  handleRetry = () => {
      this.setState({ hasError: false, error: null });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full min-h-[400px] bg-slate-900 rounded-xl border border-red-900/50 p-6 text-center shadow-inner">
            <div className="bg-red-900/20 p-4 rounded-full mb-4 shadow-[0_0_15px_rgba(239,68,68,0.4)]">
                <AlertTriangle className="text-red-500 h-10 w-10" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">3D Engine Offline</h3>
            <p className="text-slate-400 text-sm max-w-md mb-6 leading-relaxed">
                The Digital Twin visualization encountered a critical error. This usually happens due to a WebGL context failure or a network timeout loading assets.
            </p>
            {this.state.error && (
                <div className="bg-black/40 p-3 rounded-lg text-left w-full max-w-sm overflow-auto max-h-32 mb-6 border border-slate-700">
                    <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Error Trace:</p>
                    <code className="text-[10px] text-red-300 font-mono block">
                        {this.state.error.message}
                    </code>
                </div>
            )}
            <button 
                onClick={this.handleRetry}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-all shadow-lg hover:shadow-red-900/20 active:scale-95"
            >
                <RefreshCw size={16} /> Attempt Restart
            </button>
        </div>
      );
    }

    return this.props.children;
  }
}