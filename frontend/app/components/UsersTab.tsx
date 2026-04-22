import { UserStats, InactiveUser, OrgObject, ObjectStats } from "../lib/types";
import StatCard from "./StatCard";

interface Props {
  userStats: UserStats; inactiveUsers: InactiveUser[];
  objectStats: ObjectStats; topObjects: OrgObject[];
}

function daysColor(days: number): string {
  if (days >= 120) return "text-red-400";
  if (days >= 90) return "text-amber-400";
  return "text-slate-300";
}

export default function UsersTab({ userStats, inactiveUsers, objectStats, topObjects }: Props) {
  return (
    <div className="space-y-6">
      {/* User KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Licenses" value={userStats.total_licenses} sub={`${userStats.active_users} active users`} />
        <StatCard
          label="30-Day Adoption"
          value={`${userStats.adoption_pct}%`}
          sub={`${userStats.last_30d_logins} logins last 30 days`}
          accent={userStats.adoption_pct >= 80 ? "text-emerald-400" : "text-amber-400"}
        />
        <StatCard
          label="MFA Adoption"
          value={`${userStats.mfa_pct}%`}
          sub={`${userStats.active_users - userStats.mfa_enabled} users missing`}
          accent={userStats.mfa_pct >= 100 ? "text-emerald-400" : "text-red-400"}
          warning={userStats.mfa_pct < 100}
        />
        <StatCard
          label="SSO Adoption"
          value={`${userStats.sso_pct}%`}
          sub={`${userStats.sso_enabled} of ${userStats.active_users} users`}
          accent={userStats.sso_pct >= 80 ? "text-emerald-400" : "text-amber-400"}
        />
      </div>

      {/* Inactive users table */}
      <div className="bg-[#1c2333] rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="font-semibold text-white">
            Inactive Users (90+ days)
            <span className="ml-2 text-sm font-normal text-slate-400">({userStats.inactive_users} total — showing top 8)</span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                {["Name", "Username", "Profile", "Last Login", "Has Data", "Action"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs text-slate-400 font-medium uppercase tracking-wider text-left whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inactiveUsers.map((u) => (
                <tr key={u.username} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-100">{u.name}</td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{u.username}</td>
                  <td className="px-4 py-3 text-slate-300">{u.profile}</td>
                  <td className={`px-4 py-3 font-semibold ${daysColor(u.last_login_days)}`}>{u.last_login_days}d ago</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs ${u.has_data ? "text-amber-400 bg-amber-900/30" : "text-slate-500 bg-slate-800"}`}>
                      {u.has_data ? "Yes — keep" : "No — safe to freeze"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {u.last_login_days >= 120 ? "Freeze + reclaim license" : u.has_data ? "Outreach + re-train" : "Deactivate"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Object & field stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Custom Objects" value={objectStats.total_custom_objects} sub={`${objectStats.deprecated_objects} with 0 records`} />
        <StatCard label="Custom Fields" value={objectStats.total_custom_fields.toLocaleString()} sub={`${objectStats.total_standard_objects} standard objects`} />
        <StatCard
          label="Unused Fields (180d)"
          value={objectStats.unused_custom_fields}
          sub={`${Math.round(objectStats.unused_custom_fields / objectStats.total_custom_fields * 100)}% of all custom fields`}
          accent="text-amber-400"
        />
        <StatCard
          label="Fields No Description"
          value={objectStats.fields_no_description}
          sub="Missing metadata documentation"
          accent="text-slate-400"
        />
      </div>

      {/* Top objects table */}
      <div className="bg-[#1c2333] rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h3 className="font-semibold text-white">Top Objects by Record Count</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800">
                {["Object", "Type", "Records", "Custom Fields", "Unused Fields", "Unused %"].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs text-slate-400 font-medium uppercase tracking-wider text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topObjects.map((o) => {
                const unusedPct = o.custom_fields > 0 ? Math.round((o.unused_fields / o.custom_fields) * 100) : 0;
                return (
                  <tr key={o.name} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-100">{o.name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-xs ${o.type === "standard" ? "bg-blue-900/30 text-blue-400" : "bg-purple-900/30 text-purple-400"}`}>
                        {o.type}
                      </span>
                    </td>
                    <td className={`px-4 py-3 font-medium ${o.record_count === 0 ? "text-red-400" : "text-slate-200"}`}>
                      {o.record_count.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{o.custom_fields}</td>
                    <td className={`px-4 py-3 font-medium ${o.unused_fields > 0 ? "text-amber-400" : "text-emerald-400"}`}>{o.unused_fields}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${unusedPct > 40 ? "bg-red-500" : unusedPct > 20 ? "bg-amber-400" : "bg-emerald-500"}`} style={{ width: `${unusedPct}%` }} />
                        </div>
                        <span className={`text-xs ${unusedPct > 40 ? "text-red-400" : unusedPct > 20 ? "text-amber-400" : "text-slate-400"}`}>{unusedPct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
