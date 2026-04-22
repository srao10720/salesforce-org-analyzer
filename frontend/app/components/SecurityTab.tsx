import { SecurityStats, SecurityFinding } from "../lib/types";
import { SEVERITY_BADGE, SEVERITY_DOT } from "../lib/utils";
import StatCard from "./StatCard";

interface Props { stats: SecurityStats; findings: SecurityFinding[]; }

function BoolCheck({ val, goodWhenTrue }: { val: boolean; goodWhenTrue: boolean }) {
  const good = goodWhenTrue ? val : !val;
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded ${good ? "bg-emerald-900/40 text-emerald-400" : "bg-red-900/40 text-red-400"}`}>
      {val ? "Yes" : "No"}
    </span>
  );
}

export default function SecurityTab({ stats, findings }: Props) {
  const high = findings.filter((f) => f.severity === "high").length;
  const medium = findings.filter((f) => f.severity === "medium").length;
  const low = findings.filter((f) => f.severity === "low").length;

  return (
    <div className="space-y-6">
      {/* Summary stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="High Severity" value={high} accent="text-red-400" warning={high > 0} />
        <StatCard label="Medium Severity" value={medium} accent="text-amber-400" />
        <StatCard label="Low Severity" value={low} accent="text-slate-400" />
        <StatCard
          label="MFA Coverage"
          value={`${stats.profiles_with_modify_all > 3 ? "!" : ""} ${stats.profiles_with_modify_all} profiles`}
          sub="have Modify All Data"
          accent={stats.profiles_with_modify_all > 3 ? "text-red-400" : "text-emerald-400"}
          warning={stats.profiles_with_modify_all > 3}
        />
      </div>

      {/* Findings list */}
      <div className="bg-[#1c2333] rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="font-semibold text-white">Security Findings ({findings.length})</h2>
        </div>
        <div className="divide-y divide-slate-800">
          {findings.map((f, i) => (
            <div key={i} className="px-5 py-4 flex items-start gap-3">
              <div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${SEVERITY_DOT[f.severity]}`} />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-slate-300 text-sm font-medium">{f.area}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${SEVERITY_BADGE[f.severity]}`}>
                    {f.severity}
                  </span>
                </div>
                <p className="text-sm text-slate-400">{f.finding}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security config detail */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-5">
          <h3 className="font-semibold text-white mb-4">Access Configuration</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between items-center">
              <span className="text-slate-400">OWD (Account/Opp)</span>
              <span className={`font-medium ${stats.sharing_model === "Private" ? "text-emerald-400" : "text-amber-400"}`}>{stats.sharing_model}</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Profiles: Modify All Data</span>
              <span className={`font-medium ${stats.profiles_with_modify_all > 3 ? "text-red-400" : "text-emerald-400"}`}>{stats.profiles_with_modify_all} / {stats.profiles_total}</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Profiles: View All Data</span>
              <span className="font-medium text-white">{stats.profiles_with_view_all} / {stats.profiles_total}</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Permission Sets (Modify All)</span>
              <span className={`font-medium ${stats.permission_sets_with_modify_all > 0 ? "text-amber-400" : "text-emerald-400"}`}>{stats.permission_sets_with_modify_all}</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Sharing Rules</span>
              <span className="text-white font-medium">{stats.sharing_rules_total} ({stats.sharing_rules_criteria_based} criteria, {stats.sharing_rules_ownership_based} ownership)</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Guest User Active</span>
              <BoolCheck val={stats.guest_user_active} goodWhenTrue={false} />
            </li>
            {stats.guest_user_active && (
              <li className="flex justify-between items-center">
                <span className="text-slate-400 pl-4">Guest Object Access</span>
                <span className="text-red-400 font-medium">{stats.guest_user_object_access} objects</span>
              </li>
            )}
          </ul>
        </div>

        <div className="bg-[#1c2333] rounded-xl border border-slate-800 p-5">
          <h3 className="font-semibold text-white mb-4">Auth & Compliance Settings</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Password Policy</span>
              <span className={`font-medium ${stats.password_policy === "High" ? "text-emerald-400" : "text-amber-400"}`}>{stats.password_policy}</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Session Timeout</span>
              <span className={`font-medium ${stats.session_timeout_hours <= 8 ? "text-emerald-400" : "text-amber-400"}`}>{stats.session_timeout_hours}h</span>
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Login IP Restrictions</span>
              <BoolCheck val={stats.login_ip_ranges_configured} goodWhenTrue={true} />
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Field Audit Trail</span>
              <BoolCheck val={stats.field_audit_trail_enabled} goodWhenTrue={true} />
            </li>
            <li className="flex justify-between items-center">
              <span className="text-slate-400">Platform Encryption (Shield)</span>
              <BoolCheck val={stats.platform_encryption_enabled} goodWhenTrue={true} />
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
