import { Component } from "react";

export default class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("ResolveAI render failed:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <main className="min-h-screen bg-[#080d19] p-6 text-slate-200">
      <section role="alert" className="mx-auto mt-12 max-w-xl rounded-xl border border-slate-700 bg-[#111c30] p-6">
        <h1 className="text-xl font-semibold text-white">Unable to render this page</h1>
        <p className="mt-3 text-sm text-slate-400">Browser console details can help identify the problem. Reload only after reviewing the saved state of any interrupted operation.</p>
        <button className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-white" onClick={() => window.location.reload()}>Reload page</button>
      </section>
    </main>;
  }
}
