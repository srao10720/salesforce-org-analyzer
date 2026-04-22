import {
  Org, OverviewData, AdvisorReport,
  InactiveUser, UserStats,
  OrgObject, ObjectStats,
  AutomationStats, AutomationIssue,
  SecurityStats, SecurityFinding,
  PerformanceStats, SlowQuery, GovernorLimit,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8003";

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`${path} → ${res.status}`);
  return res.json();
}

export const fetchOrg = () => get<Org>("/org");
export const fetchOverview = () => get<OverviewData>("/overview");

export const fetchUsers = () =>
  get<{ stats: UserStats; inactive_users: InactiveUser[] }>("/users");

export const fetchObjects = () =>
  get<{ stats: ObjectStats; top_objects: OrgObject[] }>("/objects");

export const fetchAutomations = () =>
  get<{ stats: AutomationStats; issues: AutomationIssue[] }>("/automations");

export const fetchSecurity = () =>
  get<{ stats: SecurityStats; findings: SecurityFinding[] }>("/security");

export const fetchPerformance = () =>
  get<{ stats: PerformanceStats; slow_queries: SlowQuery[]; governor_limits: GovernorLimit[] }>("/performance");

export async function generateReport(): Promise<AdvisorReport> {
  const res = await fetch(`${BASE}/advisor`, { method: "POST", cache: "no-store" });
  if (!res.ok) throw new Error(`/advisor → ${res.status}`);
  return res.json();
}
