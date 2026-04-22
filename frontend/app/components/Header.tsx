import { Org } from "../lib/types";

export default function Header({ org }: { org: Org }) {
  return (
    <header className="border-b border-slate-800 bg-[#161b27]">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
            SF
          </div>
          <div>
            <h1 className="font-semibold text-white leading-tight">Org Health Analyzer</h1>
            <p className="text-xs text-slate-400">{org.name} · {org.instance}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="px-2.5 py-1 rounded-full bg-blue-900/40 text-blue-300 text-xs font-medium ring-1 ring-blue-700/40">
            {org.edition}
          </span>
          <span className="text-slate-500">API v{org.api_version}</span>
          {org.sandbox && (
            <span className="px-2 py-0.5 bg-amber-900/40 text-amber-400 text-xs rounded-full ring-1 ring-amber-600/30">
              Sandbox
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
