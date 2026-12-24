import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || '發生未預期的錯誤' };
  }

  componentDidCatch(error: Error) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAF9] px-6 py-12">
          <div className="max-w-md w-full bg-white border border-[#DCE5E0] rounded-2xl p-8 text-center">
            <h1 className="text-xl font-bold text-[#13261E] mb-3">系統暫時遇到異常</h1>
            <p className="text-sm text-[#4B6359] leading-relaxed mb-6">
              資料讀取或畫面渲染發生問題，您可以重新載入頁面再試一次。
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0D9458] hover:bg-[#0A7A48] rounded-xl transition-colors"
            >
              重新整理頁面
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
