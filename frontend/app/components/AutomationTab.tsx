import { AutomationStats, AutomationIssue } from "../lib/types";
import { SEVERITY_BADGE, SEVERITY_DOT } from "../lib/utils";
import StatCard from "./StatCard";

interface Props { stats: AutomationStats; issues: AutomationIssue[]; }

const TYPE_COLOR: Record<string, string> = {
  "Flow": "bg-blue-900/40 text-blue-400",
  "Process Builder": "bg-amber-900/40 text-amber-400",
  "Workflow Rule": "bg-red-900/40 text-red-400",
  "Apex Trigger": "bg-purple-900/40 text-purple-400",
  "Validation Rule": "bg-slate-800 text-slate-300",
};

export default function AutomationTab({ stats, issues }: Props) {
  const legacyTotal = stats.process_builders_active + stats.workflow_rules_active;

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Active Flows" value={stats.flows_active} sub={`${stats.flows_inactive} inactive/draft`} accent="text-blue-400" />
        <StatCard label="Flows w/ Errors" value={stats.flows_with_errors} sub="faulted in last 30 days" accent="text-red-400" warning={stats.flows_with_errors > 0} />
        <StatCard label="Legacy (Migrate)" value={legacyTotal} sub={`${stats.process_builders_active} PB · ${stats.workflow_rules_active} WR`} accent="text-red-400" warning />
        <StatCard label="Apex Triggers" value={stats.apex_triggers} sub={`${stats.validation_rules} validation rules`} accent="text-purple-400" />
      </div>

      {/* Deprecation banner */}
      <div className="bg-red-950/30 border border-red-800/40 rounded-xl p-4 text-sm text-red-300">
        <strong>Deprecation alert:</strong> Salesforce is sunsetting Process Builders and Workflow Rules. All {legacyTotal} active legacy automations must be migrated to Flow before Spring 2026 to avoid unexpected breakage. See{" "}
        <span className="underline">Salesforce&apos;s Migration Guide</span>.
      </div>

      {/* Issues list */}
      <div className="bg-[#1c2333] rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="font-semibold text-white">Automation Issues ({issues.length})</h2>
        </div>
        <div className="divide-y divide-slate-800">
          {issues.map((issue, i) => (
            <div key={i} className="px-5 py-4 flex items-start gap-3">
              <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${SEVERITY_DOT[issue.severity]}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${TYPE_COLOR[issue.type] ?? "bg-slate-800 text-slate-300"}`}>
                    {issue.type}
                  </span>
                  <span className="text-slate-200 text-sm font-medium">{issue.name}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ml-auto ${SEVERITY_BADGE[issue.severity]}`}>
                    {issue.severity}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{issue.issue}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Automation inventory table */}
      <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-5">
        <h3 className="font-semibold text-white mb-4">Inventory Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          {[
            { type: "Flows (Active)", count: stats.flows_active, color: "text-blue-400", note: "Modern — good" },
            { type: "Flows (Inactive)", count: stats.flows_inactive, color: "text-slate-400", note: "Review & clean up" },
            { type: "Process Builders", count: stats.process_builders_active, color: "text-amber-400", note: "Migrate to Flow" },
            { type: "Workflow Rules", count: stats.workflow_rules_active, color: "text-red-400", note: "Deprecated — urgent" },
            { type: "Apex Triggers", count: stats.apex_triggers, color: "text-purple-400", note: "Review for bulkification" },
            { type: "Validation Rules", count: stats.validation_rules, color: "text-white", note: `${stats.validation_rules_inactive} inactive` },
          ].map(({ type, count, color, note }) => (
            <div key={type} className="bg-slate-800/50 rounded-lg p-3">
              <div className={`text-xl font-bold ${color}`}>{count}</div>
              <div className="text-slate-300 text-xs mt-0.5">{type}</div>
              <div className="text-slate-500 text-xs mt-1">{note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
