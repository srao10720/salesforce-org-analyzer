"use client";

import { useEffect, useState } from "react";
import { Tab } from "./components/TabNav";
import {
  Org, OverviewData,
  UserStats, InactiveUser, OrgObject, ObjectStats,
  AutomationStats, AutomationIssue,
  SecurityStats, SecurityFinding,
  PerformanceStats, SlowQuery, GovernorLimit,
} from "./lib/types";
import {
  fetchOrg, fetchOverview, fetchUsers, fetchObjects,
  fetchAutomations, fetchSecurity, fetchPerformance,
} from "./lib/api";

import Header from "./components/Header";
import TabNav from "./components/TabNav";
import OverviewTab from "./components/OverviewTab";
import SecurityTab from "./components/SecurityTab";
import AutomationTab from "./components/AutomationTab";
import UsersTab from "./components/UsersTab";
import PerformanceTab from "./components/PerformanceTab";
import AdvisorTab from "./components/AdvisorTab";

interface DashboardData {
  org: Org;
  overview: OverviewData;
  userStats: UserStats;
  inactiveUsers: InactiveUser[];
  objectStats: ObjectStats;
  topObjects: OrgObject[];
  automationStats: AutomationStats;
  automationIssues: AutomationIssue[];
  securityStats: SecurityStats;
  securityFindings: SecurityFinding[];
  performanceStats: PerformanceStats;
  slowQueries: SlowQuery[];
  governorLimits: GovernorLimit[];
}

export default function HomePage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    Promise.all([
      fetchOrg(),
      fetchOverview(),
      fetchUsers(),
      fetchObjects(),
      fetchAutomations(),
      fetchSecurity(),
      fetchPerformance(),
    ])
      .then(([org, overview, users, objects, automations, security, performance]) => {
        setData({
          org,
          overview,
          userStats: users.stats,
          inactiveUsers: users.inactive_users,
          objectStats: objects.stats,
          topObjects: objects.top_objects,
          automationStats: automations.stats,
          automationIssues: automations.issues,
          securityStats: security.stats,
          securityFindings: security.findings,
          performanceStats: performance.stats,
          slowQueries: performance.slow_queries,
          governorLimits: performance.governor_limits,
        });
      })
      .catch((e: Error) => setError(e.message));
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-8 text-center max-w-md">
          <p className="text-red-400 font-semibold mb-2">Failed to load dashboard</p>
          <p className="text-slate-400 text-sm">{error}</p>
          <p className="text-slate-500 text-xs mt-3">Make sure the backend is running on port 8003</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-slate-400 text-sm">Analyzing org health…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Header org={data.org} />
      <TabNav active={tab} onChange={setTab} />

      <main className="max-w-7xl mx-auto px-6 py-6">
        {tab === "overview" && <OverviewTab data={data.overview} />}
        {tab === "security" && <SecurityTab stats={data.securityStats} findings={data.securityFindings} />}
        {tab === "automation" && <AutomationTab stats={data.automationStats} issues={data.automationIssues} />}
        {tab === "users" && (
          <UsersTab
            userStats={data.userStats}
            inactiveUsers={data.inactiveUsers}
            objectStats={data.objectStats}
            topObjects={data.topObjects}
          />
        )}
        {tab === "performance" && (
          <PerformanceTab
            stats={data.performanceStats}
            slowQueries={data.slowQueries}
            limits={data.governorLimits}
          />
        )}
        {tab === "advisor" && <AdvisorTab />}
      </main>
    </div>
  );
}
