import { OverviewData } from "../lib/types";
import { scoreColor, scoreBarColor, formatMB } from "../lib/utils";
import StatCard from "./StatCard";
import HealthRing from "./HealthRing";

export default function OverviewTab({ data }: { data: OverviewData }) {
  const { health_score, user_stats, object_stats, automation_stats, security_stats, performance_stats } = data;
  const components = Object.values(health_score.components);

  return (
    <div className="space-y-6">
      {/* Health score + components */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Big ring */}
        <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-6 flex flex-col items-center justify-center">
          <HealthRing score={health_score.overall} grade={health_score.grade} size="lg" />
          <p className="text-slate-400 text-sm mt-3">Overall Health Score</p>
          <p className="text-xs text-slate-500 mt-1">TechCorp Industries</p>
        </div>

        {/* Component breakdown */}
        <div className="md:col-span-2 bg-[#1c2333] rounded-xl border border-slate-800 p-6">
          <h2 className="font-semibold text-white mb-5">Score Breakdown</h2>
          <div className="space-y-4">
            {components.map((c) => (
              <div key={c.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-300">{c.label}</span>
                  <span className={`font-semibold ${scoreColor(c.score)}`}>
                    {c.score}/100
                    <span className="text-slate-500 font-normal ml-2 text-xs">({Math.round(c.weight * 100)}% weight)</span>
                  </span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${scoreBarColor(c.score)}`}
                    style={{ width: `${c.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="User Adoption"
          value={`${user_stats.adoption_pct}%`}
          sub={`${user_stats.last_30d_logins} of ${user_stats.total_licenses} licensed`}
          accent={user_stats.adoption_pct >= 80 ? "text-emerald-400" : user_stats.adoption_pct >= 65 ? "text-blue-400" : "text-amber-400"}
        />
        <StatCard
          label="MFA Coverage"
          value={`${user_stats.mfa_pct}%`}
          sub={`${user_stats.active_users - user_stats.mfa_enabled} users still missing`}
          accent={user_stats.mfa_pct >= 100 ? "text-emerald-400" : user_stats.mfa_pct >= 90 ? "text-amber-400" : "text-red-400"}
          warning={user_stats.mfa_pct < 95}
        />
        <StatCard
          label="Unused Custom Fields"
          value={object_stats.unused_custom_fields}
          sub={`of ${object_stats.total_custom_fields} total (${Math.round(object_stats.unused_custom_fields / object_stats.total_custom_fields * 100)}%)`}
          accent="text-amber-400"
        />
        <StatCard
          label="File Storage"
          value={`${performance_stats.storage_file_pct}%`}
          sub={`${formatMB(performance_stats.storage_file_mb_used)} of ${formatMB(performance_stats.storage_file_mb_limit)}`}
          accent={performance_stats.storage_file_pct >= 90 ? "text-red-400" : "text-amber-400"}
          warning={performance_stats.storage_file_pct >= 85}
        />
      </div>

      {/* Second KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Active Flows"
          value={automation_stats.flows_active}
          sub={`${automation_stats.flows_with_errors} with errors · ${automation_stats.flows_inactive} inactive`}
          accent="text-white"
        />
        <StatCard
          label="Legacy Automations"
          value={automation_stats.process_builders_active + automation_stats.workflow_rules_active}
          sub={`${automation_stats.process_builders_active} Process Builders · ${automation_stats.workflow_rules_active} Workflow Rules`}
          accent="text-red-400"
          warning
        />
        <StatCard
          label="Profiles w/ Modify All"
          value={security_stats.profiles_with_modify_all}
          sub="Recommended max: 3"
          accent={security_stats.profiles_with_modify_all <= 3 ? "text-emerald-400" : "text-red-400"}
          warning={security_stats.profiles_with_modify_all > 3}
        />
        <StatCard
          label="Inactive Users (90d)"
          value={user_stats.inactive_users}
          sub={`of ${user_stats.active_users} total active users`}
          accent="text-amber-400"
        />
      </div>

      {/* Quick stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-5">
          <h3 className="font-semibold text-white mb-4">Automation Inventory</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: "Active Flows", value: automation_stats.flows_active, color: "text-emerald-400" },
              { label: "Inactive / Draft Flows", value: automation_stats.flows_inactive, color: "text-slate-400" },
              { label: "Flows with Errors (30d)", value: automation_stats.flows_with_errors, color: "text-red-400" },
              { label: "Process Builders (Legacy)", value: automation_stats.process_builders_active, color: "text-amber-400" },
              { label: "Workflow Rules (Deprecated)", value: automation_stats.workflow_rules_active, color: "text-red-400" },
              { label: "Apex Triggers", value: automation_stats.apex_triggers, color: "text-blue-400" },
              { label: "Validation Rules", value: automation_stats.validation_rules, color: "text-white" },
            ].map(({ label, value, color }) => (
              <li key={label} className="flex justify-between">
                <span className="text-slate-400">{label}</span>
                <span className={`font-medium ${color}`}>{value}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-5">
          <h3 className="font-semibold text-white mb-4">Security Posture</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { label: "Org-Wide Default (Sharing)", value: security_stats.sharing_model, color: security_stats.sharing_model === "Private" ? "text-emerald-400" : "text-amber-400" },
              { label: "Total Profiles", value: security_stats.profiles_total, color: "text-white" },
              { label: "Profiles: Modify All Data", value: security_stats.profiles_with_modify_all, color: security_stats.profiles_with_modify_all > 3 ? "text-red-400" : "text-emerald-400" },
              { label: "Permission Sets", value: security_stats.permission_sets_total, color: "text-white" },
              { label: "Sharing Rules", value: security_stats.sharing_rules_total, color: "text-white" },
              { label: "Password Policy", value: security_stats.password_policy, color: security_stats.password_policy === "High" ? "text-emerald-400" : "text-amber-400" },
              { label: "Session Timeout", value: `${security_stats.session_timeout_hours}h`, color: security_stats.session_timeout_hours <= 8 ? "text-emerald-400" : "text-amber-400" },
              { label: "Guest User Access", value: security_stats.guest_user_active ? `Active (${security_stats.guest_user_object_access} objects)` : "Disabled", color: security_stats.guest_user_active ? "text-red-400" : "text-emerald-400" },
            ].map(({ label, value, color }) => (
              <li key={label} className="flex justify-between">
                <span className="text-slate-400">{label}</span>
                <span className={`font-medium ${color}`}>{value}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
