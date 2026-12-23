import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Gözlənilməz xəta baş verdi.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Kitablar Aləmi ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen parchment-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#FAF6ED] border border-[#B69A65]/40 p-8 text-center shadow-sm">
            <p className="text-xs tracking-[0.2em] uppercase text-[#702D3D] mb-2">
              Kitablar Aləmi
            </p>
            <h1 className="font-display text-3xl text-[#29271F] mb-3">
              Səhifənin yüklənməsində xəta baş verdi
            </h1>
            <p className="font-editorial text-sm text-[#777264] mb-6 leading-relaxed">
              Zəhmət olmasa səhifəni yeniləyin və ya bir az sonra yenidən cəhd edin.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#48583B] text-[#FAF6ED] text-sm font-medium hover:bg-[#303C2B] transition-colors cursor-pointer"
            >
              Səhifəni yenilə
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
