import { PerformanceStats, SlowQuery, GovernorLimit } from "../lib/types";
import { limitColor, formatMB } from "../lib/utils";
import StatCard from "./StatCard";

interface Props { stats: PerformanceStats; slowQueries: SlowQuery[]; limits: GovernorLimit[]; }

export default function PerformanceTab({ stats, slowQueries, limits }: Props) {
  const apiPct = Math.round((stats.daily_api_used / stats.daily_api_limit) * 100);

  return (
    <div className="space-y-6">
      {/* Storage KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="File Storage"
          value={`${stats.storage_file_pct}%`}
          sub={`${formatMB(stats.storage_file_mb_used)} of ${formatMB(stats.storage_file_mb_limit)}`}
          accent={stats.storage_file_pct >= 90 ? "text-red-400" : stats.storage_file_pct >= 70 ? "text-amber-400" : "text-emerald-400"}
          warning={stats.storage_file_pct >= 85}
        />
        <StatCard
          label="Data Storage"
          value={`${stats.storage_data_pct}%`}
          sub={`${formatMB(stats.storage_data_mb_used)} of ${formatMB(stats.storage_data_mb_limit)}`}
          accent={stats.storage_data_pct >= 80 ? "text-amber-400" : "text-white"}
        />
        <StatCard
          label="Daily API Usage"
          value={`${apiPct}%`}
          sub={`${stats.daily_api_used.toLocaleString()} of ${stats.daily_api_limit.toLocaleString()}`}
          accent={apiPct >= 80 ? "text-red-400" : "text-white"}
        />
        <StatCard
          label="Slow SOQL (>2s)"
          value={`${stats.slow_queries_pct}%`}
          sub={`${stats.soql_queries_daily_avg.toLocaleString()} avg daily queries`}
          accent={stats.slow_queries_pct > 5 ? "text-amber-400" : "text-emerald-400"}
        />
      </div>

      {/* Governor limit warnings */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="CPU Limit Warnings (30d)" value={stats.apex_cpu_limit_warnings_30d} accent={stats.apex_cpu_limit_warnings_30d > 20 ? "text-red-400" : stats.apex_cpu_limit_warnings_30d > 0 ? "text-amber-400" : "text-emerald-400"} />
        <StatCard label="Heap Warnings (30d)" value={stats.heap_size_warnings_30d} accent={stats.heap_size_warnings_30d > 0 ? "text-amber-400" : "text-emerald-400"} />
        <StatCard label="DML Limit Warnings (30d)" value={stats.dml_limit_warnings_30d} accent={stats.dml_limit_warnings_30d > 0 ? "text-amber-400" : "text-emerald-400"} />
        <StatCard label="Bulk API Calls (30d)" value={stats.bulk_api_calls_30d.toLocaleString()} accent="text-white" />
      </div>

      {/* Storage warning */}
      {stats.storage_file_pct >= 85 && (
        <div className="bg-red-950/30 border border-red-800/40 rounded-xl p-4 text-sm text-red-300">
          <strong>Critical:</strong> File storage at {stats.storage_file_pct}% — approaching the {formatMB(stats.storage_file_mb_limit)} limit.
          Archive old files, enable Salesforce Content retention policies, or purchase additional storage to avoid write failures.
        </div>
      )}

      {/* Governor limits table */}
      <div className="bg-[#1c2333] rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="font-semibold text-white">Governor Limits</h2>
        </div>
        <div className="divide-y divide-slate-800">
          {limits.map((l) => (
            <div key={l.limit} className="px-5 py-3.5 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-300">{l.limit}</span>
                  <span className={l.status === "critical" ? "text-red-400 font-semibold" : "text-slate-400"}>
                    {l.used.toLocaleString()} / {l.maximum.toLocaleString()} ({l.pct}%)
                  </span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${limitColor(l.pct)}`}
                    style={{ width: `${Math.min(l.pct, 100)}%` }}
                  />
                </div>
              </div>
              {l.status === "critical" && (
                <span className="px-2 py-0.5 bg-red-900/40 text-red-400 ring-1 ring-red-500/30 text-xs rounded-full flex-shrink-0">
                  CRITICAL
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Slow queries */}
      <div className="bg-[#1c2333] rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="font-semibold text-white">Slowest SOQL Queries</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                {["Object", "Operation", "Avg Latency", "Daily Executions", "Owner"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs text-slate-400 font-medium uppercase tracking-wider text-left whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {slowQueries.map((q, i) => (
                <tr key={i} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-200">{q.object}</td>
                  <td className="px-4 py-3 text-slate-400 max-w-[220px] truncate" title={q.operation}>{q.operation}</td>
                  <td className={`px-4 py-3 font-semibold ${q.avg_ms >= 4000 ? "text-red-400" : q.avg_ms >= 2500 ? "text-amber-400" : "text-white"}`}>
                    {q.avg_ms.toLocaleString()}ms
                  </td>
                  <td className="px-4 py-3 text-slate-300">{q.executions_daily.toLocaleString()}/day</td>
                  <td className="px-4 py-3 text-slate-400 text-xs font-mono">{q.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
