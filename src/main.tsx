import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class AppErrorBoundary extends React.Component<React.PropsWithChildren, { error?: Error }> {
  state: { error?: Error } = {};

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="grid h-screen place-items-center bg-paper p-6 text-ink">
          <section className="max-w-[560px] rounded-[16px] border border-black/10 bg-[#fbfaf6] p-6 shadow-panel">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#777970]">Visual Mind Canvas</p>
            <h1 className="mt-2 text-2xl font-semibold">页面加载遇到问题</h1>
            <p className="mt-3 text-sm leading-6 text-[#66685f]">
              应用已经捕获到错误。你可以先强制刷新；如果仍然出现，请清理当前站点的 localStorage 后再打开。
            </p>
            <pre className="mt-4 max-h-40 overflow-auto rounded-lg bg-[#eeeae0] p-3 text-xs text-[#3d3f38]">
              {this.state.error.message}
            </pre>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

const root = document.getElementById('root');

try {
  if (!root) throw new Error('Root element #root was not found.');

  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </React.StrictMode>,
  );
} catch (error) {
  const message = error instanceof Error ? error.message : 'Unknown render error';
  if (root) {
    root.innerHTML = `
      <main style="min-height:100vh;display:grid;place-items:center;background:#f6f4ee;color:#242520;font-family:Inter,system-ui,sans-serif;padding:24px;">
        <section style="max-width:560px;border:1px solid rgba(36,37,32,.12);border-radius:16px;background:#fbfaf6;padding:24px;box-shadow:0 18px 50px rgba(29,30,27,.08);">
          <p style="margin:0 0 8px;color:#777970;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;">Visual Mind Canvas</p>
          <h1 style="margin:0;font-size:24px;">页面没有成功启动</h1>
          <p style="color:#66685f;line-height:1.7;">${message}</p>
        </section>
      </main>
    `;
  }
}
