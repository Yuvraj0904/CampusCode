import React from "react";
import { Code2, Sparkles, CheckCircle2 } from "lucide-react";

function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-slate-900/60 border border-slate-800 backdrop-blur-xl rounded-2xl p-8 shadow-2xl text-center space-y-6">
        <div className="inline-flex items-center justify-center p-4 bg-indigo-500/10 rounded-2xl text-indigo-400 ring-1 ring-indigo-500/20">
          <Code2 className="w-12 h-12" />
        </div>
        
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
            CampusCode <Sparkles className="w-5 h-5 text-amber-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-2 font-medium">
            Frontend Foundation Environment Ready
          </p>
        </div>

        <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 text-left space-y-2.5 text-xs font-mono text-slate-300">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Vite + React (JavaScript)</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Tailwind CSS v4 Configuration</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Axios (withCredentials: true)</span>
          </div>
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            <span>Socket.IO Client & Context</span>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Ready for CampusCode component & page architecture implementation.
        </p>
      </div>
    </div>
  );
}

export default App;
