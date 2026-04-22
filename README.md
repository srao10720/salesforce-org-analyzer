# Salesforce Org Health Analyzer

An automated **Salesforce org health assessment tool** that scores an org across security, automation hygiene, user adoption, field quality, and performance — mimicking the kind of analysis a Salesforce Technical Architect or Senior Customer Success Engineer delivers during an Org Health Review.

**Portfolio context:** Built to showcase Salesforce platform expertise (security baselines, governor limits, automation migration, OWD/sharing model) for the Salesforce Senior Success Guide role.

---

## What it demonstrates

| Salesforce Expertise | Where it appears |
|---|---|
| Security assessment | Profiles/permission sets, OWD sharing model, MFA enforcement, guest user risk, password policy |
| Automation hygiene | Flow vs Process Builder vs Workflow Rule inventory; deprecation urgency; fault tracking |
| Governor limits | File storage %, API usage, CPU/heap/DML warnings, slow SOQL patterns |
| Data quality | Unused custom fields, deprecated objects, fields without descriptions |
| User adoption | License utilization, MFA coverage, SSO adoption, inactive user detection |
| AI literacy | Claude claude-sonnet-4-6 acts as a Solution Architect and produces a risk-scored, prioritized action plan |
| Salesforce terminology | OWD, DML, SOQL, bulkification, Process Builder deprecation, Spring 2026 sunset |

---

## Architecture

```
salesforce-org-analyzer/
├── backend/
│   ├── main.py           # FastAPI — 10 routes, in-memory AI cache
│   ├── demo_data.py      # TechCorp Industries org mock (Enterprise, 180 seats)
│   ├── ai.py             # Claude governance advisor (prompt caching, JSON output)
│   └── requirements.txt
└── frontend/
    └── app/
        ├── page.tsx                      # Client component: Promise.all loader, 6-tab router
        ├── layout.tsx                    # HTML shell, metadata, Geist font
        ├── globals.css                   # Dark theme, custom scrollbar
        ├── lib/
        │   ├── types.ts                  # 18 TypeScript interfaces
        │   ├── api.ts                    # Typed fetch wrappers (get<T> helper)
        │   └── utils.ts                  # Color maps for severity/score/limits
        └── components/
            ├── Header.tsx                # Org name, instance, edition badge
            ├── TabNav.tsx                # 6-tab navigation (Overview → AI Advisor)
            ├── StatCard.tsx              # Reusable KPI tile with optional warning state
            ├── HealthRing.tsx            # SVG circular health score ring
            ├── OverviewTab.tsx           # Score breakdown + 2 info columns
            ├── SecurityTab.tsx           # Findings list + access config detail
            ├── AutomationTab.tsx         # Issues list + inventory summary
            ├── UsersTab.tsx              # Inactive users + object/field stats
            ├── PerformanceTab.tsx        # Governor limits + slow SOQL table
            └── AdvisorTab.tsx            # Claude AI org health report
```

---

## Quick start

### Prerequisites
- Python 3.9+
- Node.js 18+
- Anthropic API key (AI Advisor tab only)

### 1. Backend

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt

cat > .env << 'EOF'
ANTHROPIC_API_KEY=sk-ant-api03-...
EOF

uvicorn main:app --port 8003 --reload
```

Verify: `curl http://localhost:8003/health` → `{"status":"ok"}`

### 2. Frontend

```bash
cd frontend
npm install
# .env.local already contains: NEXT_PUBLIC_API_URL=http://localhost:8003
npm run dev
```

Open **http://localhost:3000**

---

## Backend: `demo_data.py`

Models a realistic TechCorp Industries Enterprise org: 180 licensed seats, 5-year-old org, 61/100 health score (grade C+). The data is calibrated to produce a "fair" assessment with clear, actionable findings — not perfect (unrealistic) and not broken (uninformative).

### `ORG` — identity

```python
ORG = {
    "name": "TechCorp Industries",
    "org_id": "00D3t000000XyzABC",
    "edition": "Enterprise",
    "org_type": "Production",
    "api_version": "59.0",
    "instance": "na45.salesforce.com",
    "created_date": "2019-03-12",
    "sandbox": False,
}
```

`api_version: "59.0"` is the Winter 2024 release — realistic for an org that hasn't upgraded in a few months. `instance: "na45"` is a real Salesforce NA instance identifier format.

### `USER_STATS` — 11 fields

```python
USER_STATS = {
    "total_licenses": 180,
    "active_users": 142,
    "inactive_users": 38,           # IsActive=True but no login in 90+ days
    "frozen_users": 4,              # explicitly frozen via Salesforce UI
    "mfa_enabled": 118,
    "mfa_pct": 83.1,                # round(118/142*100, 1)
    "sso_enabled": 95,
    "sso_pct": 66.9,                # round(95/142*100, 1)
    "api_only_users": 12,           # integration/service accounts
    "last_30d_logins": 129,
    "adoption_pct": 71.7,           # round(129/180*100, 1) — of licensed seats
}
```

**Why 83.1% MFA:** Salesforce mandated MFA for all users in Spring 2022. An Enterprise org at 83.1% is behind — 24 active users still not covered. This becomes a high-severity security finding and a priority in the AI report.

**`inactive_users: 38` vs `frozen_users: 4`:** A frozen user can't log in but still holds a license. An inactive user (no login in 90d) might be a churned employee whose license was never reclaimed — each costs ~$150/month for Enterprise. This is a license optimization opportunity CSMs discuss with customers.

### `INACTIVE_USERS` — 8 users with `has_data` field

| Name | Profile | Days Inactive | Has Data | Recommended Action |
|---|---|---|---|---|
| Robert Huang | Sales User | 94 | Yes | Outreach + re-train |
| Sandra Kowalski | Marketing User | 102 | Yes | Outreach + re-train |
| Miguel Torres | Service User | 87 | No | Deactivate |
| Diana Park | Sales User | 121 | Yes | Outreach + re-train |
| Kevin Blackwood | Read Only | 145 | No | Deactivate |
| Fatima Al-Hassan | Sales User | 98 | Yes | Outreach + re-train |
| James Oyelaran | System Administrator | 78 | Yes | Urgent — sysadmin inactive is a risk |
| Chloe Beaumont | Marketing User | 110 | No | Deactivate |

`has_data: True` means the user owns records (Opportunities, Cases, etc.) — deactivating them would orphan records, requiring a re-assignment step first. `has_data: False` means the account can be cleanly deactivated. The `UsersTab` renders this distinction with color-coded action recommendations.

**James Oyelaran (System Administrator, 78 days)** is a deliberately planted risk — an inactive sysadmin with full Modify All Data access is a security concern even if the account is legitimate.

### `OBJECT_STATS` — field hygiene

```python
OBJECT_STATS = {
    "total_standard_objects": 42,
    "total_custom_objects": 67,
    "objects_over_field_limit": 3,      # approaching 800-field Salesforce limit
    "total_custom_fields": 1284,
    "unused_custom_fields": 312,        # 24.3% — no populated records in 180 days
    "fields_no_description": 498,       # 38.8% missing metadata documentation
    "deprecated_objects": 4,            # custom objects with 0 records
}
```

312 unused fields out of 1,284 total (24.3%) is a common Enterprise org smell. Fields accumulate from abandoned projects, deprecated integrations, and migrations. Each unused field adds cognitive load to page layouts, increases data migration complexity, and can confuse end users.

### `TOP_OBJECTS` — 10 objects with unused field breakdown

| Object | Type | Records | Custom Fields | Unused Fields |
|---|---|---|---|---|
| Account | standard | 24,800 | 28 | 4 |
| Contact | standard | 61,200 | 31 | 6 |
| Opportunity | standard | 18,400 | 44 | 11 |
| Case | standard | 42,100 | 22 | 3 |
| Lead | standard | 33,700 | 19 | 2 |
| Deal_Tracker__c | custom | 5,400 | 67 | 22 |
| Partner_Portal__c | custom | 1,200 | 48 | 18 |
| Support_SLA__c | custom | 8,900 | 35 | 8 |
| Revenue_Forecast__c | custom | 3,100 | 52 | 24 |
| Compliance_Log__c | custom | **0** | 29 | 29 |

`Compliance_Log__c` with 0 records and 29 unused fields is a deprecated custom object — a real pattern where compliance or audit objects get created for one-time projects and never populated or archived. All 29 fields are "unused" because the object itself has no data.

`Revenue_Forecast__c` at 24/52 unused fields (46%) is the worst ratio — heavy custom development that was never fully adopted.

### `AUTOMATION_STATS` — complete inventory

```python
AUTOMATION_STATS = {
    "flows_active": 48,
    "flows_inactive": 31,               # draft or deactivated
    "flows_with_errors": 6,             # faulted in last 30 days
    "process_builders_active": 14,      # legacy — migrate to Flow
    "process_builders_inactive": 8,
    "workflow_rules_active": 22,        # very legacy — sunset Spring 2026
    "workflow_rules_inactive": 11,
    "apex_triggers": 18,
    "validation_rules": 94,
    "validation_rules_inactive": 9,
    "total_automations": 246,
    "automation_health_pct": 57.1,      # 48/(48+14+22) — % of "active" that are Flows
}
```

The 22 active Workflow Rules is the most urgent issue. Salesforce announced Workflow Rules sunset for Spring 2026 — any org still running them will face broken automations at that release. This is the kind of finding a Salesforce Senior Success Guide would flag in a health review 12–18 months before the sunset.

### `AUTOMATION_ISSUES` — 8 specific issues

| Type | Name | Issue | Severity |
|---|---|---|---|
| Flow | Lead_Routing_v3 | 6 fault emails in last 30 days | high |
| Flow | Opportunity_Close_Automation | Calls deprecated API endpoint v30.0 | high |
| Process Builder | Account_Onboarding | Salesforce deprecated — migrate to Flow | medium |
| Process Builder | Contact_Nurture_Sequence | Salesforce deprecated — migrate to Flow | medium |
| Workflow Rule | Opportunity_Stage_Email | Deprecated — sunset Spring 2026 | medium |
| Workflow Rule | Lead_Assignment_Rule | Deprecated — sunset Spring 2026 | medium |
| Apex Trigger | AccountTrigger | DML inside for-loop — governor limit risk | high |
| Validation Rule | Opportunity_Amount_Required | Blocks API integrations (no system bypass) | low |

`AccountTrigger` with DML inside a for-loop is one of the most common Apex anti-patterns. If 201 Account records are updated in a batch, the trigger fires 201 DML statements, hitting the 150-DML governor limit and throwing a `LimitException`. Fixing this requires bulkification (collecting records first, then performing bulk DML operations).

### `SECURITY_STATS` — 16 security configuration fields

```python
SECURITY_STATS = {
    "profiles_total": 24,
    "profiles_with_modify_all": 6,     # should be ≤ 3 (principle of least privilege)
    "profiles_with_view_all": 11,
    "permission_sets_total": 38,
    "permission_sets_with_modify_all": 2,
    "sharing_model": "Private",         # Account/Opportunity OWD — Private is ideal
    "sharing_rules_total": 47,
    "sharing_rules_criteria_based": 31,
    "sharing_rules_ownership_based": 16,
    "guest_user_active": True,
    "guest_user_object_access": 3,     # Guest user can see 3 objects — should be 0
    "password_policy": "Medium",        # should be "High" for Enterprise
    "session_timeout_hours": 12,        # should be ≤ 8
    "login_ip_ranges_configured": False,
    "field_audit_trail_enabled": False,
    "platform_encryption_enabled": False,
}
```

**OWD = Private:** The org-wide default sharing is Private for Account and Opportunity — this means by default, users only see records they own. This is the most secure starting point. Sharing Rules then explicitly open up access where needed (47 rules).

**6 profiles with Modify All Data:** The Salesforce security baseline recommends no more than 3 profiles (System Administrator + 2 integrations) with Modify All Data. At 6, the principle of least privilege is violated — too many users can see and edit every record in the org.

**Guest User with 3 object accesses:** Any guest user access in a production org is a significant security risk. Guest users authenticate without credentials (public-facing APIs, Experience Cloud sites), so object access should be zero unless explicitly required and carefully scoped.

### `SECURITY_FINDINGS` — 8 findings (3 high severity)

| Area | Severity | Finding |
|---|---|---|
| Profiles | high | 6 profiles have Modify All Data (recommended: ≤3) |
| Guest User | high | Guest user has access to 3 objects |
| MFA Adoption | high | 83.1% — 24 active users still missing MFA |
| Password Policy | medium | Medium complexity (should be High) |
| Session Timeout | medium | 12 hours (should be ≤8 hours) |
| Login IP Ranges | medium | No IP restrictions configured |
| Field Audit Trail | low | Not enabled — no 10-year history retention |
| Platform Encryption | low | Shield Platform Encryption not enabled |

### `PERFORMANCE_STATS`

```python
PERFORMANCE_STATS = {
    "daily_api_limit": 1000000,          # Enterprise: 1M API calls/day
    "daily_api_used": 284000,            # 28.4% — healthy headroom
    "bulk_api_calls_30d": 14200,
    "soql_queries_daily_avg": 42800,
    "slow_queries_pct": 8.4,             # 8.4% of SOQL takes >2s
    "apex_cpu_limit_warnings_30d": 34,   # CPU governor limit near-hits
    "heap_size_warnings_30d": 12,
    "dml_limit_warnings_30d": 8,
    "storage_data_mb_used": 4820,
    "storage_data_mb_limit": 10240,      # Enterprise: 10 GB
    "storage_data_pct": 47.1,            # healthy
    "storage_file_mb_used": 18400,
    "storage_file_mb_limit": 20480,      # Enterprise: 20 GB
    "storage_file_pct": 89.8,            # CRITICAL — approaching limit
}
```

**File storage at 89.8%** is the most pressing performance issue. When file storage hits 100%, Salesforce blocks all new file uploads, Chatter attachments, and Document saves. At 18.4 GB of 20 GB, TechCorp needs immediate action — archiving old ContentVersion records, implementing retention policies, or purchasing additional storage. The `PerformanceTab` and `StatCard` render this with a red warning state.

**34 CPU governor limit warnings in 30 days:** Each warning means an Apex transaction came within 20% of the 10,000ms CPU limit. This is usually caused by inefficient loops, excessive string operations, or external callouts inside loops. 34 warnings suggest a systemic issue in one or more regularly-executed triggers or batch jobs.

### `HEALTH_SCORE` — weighted composite

```python
HEALTH_SCORE = {
    "overall": 61,
    "grade": "C+",
    "components": {
        "security":     {"score": 52, "weight": 0.30, "label": "Security & Compliance"},
        "automation":   {"score": 58, "weight": 0.25, "label": "Automation Health"},
        "data_hygiene": {"score": 64, "weight": 0.20, "label": "Data & Field Hygiene"},
        "adoption":     {"score": 72, "weight": 0.15, "label": "User Adoption"},
        "performance":  {"score": 68, "weight": 0.10, "label": "Performance & Limits"},
    },
}
```

**Weight rationale:**
- Security (30%): Highest weight because security issues have regulatory and business consequences. MFA gaps, excessive Modify All profiles, and guest user access are existential risks.
- Automation (25%): Legacy automations that break post-deprecation directly impact business processes. 36 active legacy automations is a significant liability.
- Data Hygiene (20%): Unused fields and deprecated objects slow development velocity and confuse users, but don't cause immediate outages.
- Adoption (15%): A 71.7% adoption rate is below typical Enterprise targets (~80%) but not critical.
- Performance (10%): Lowest weight because file storage is the only critical finding; API usage is healthy.

**Overall 61 = "C+"** is computed as: `0.30×52 + 0.25×58 + 0.20×64 + 0.15×72 + 0.10×68 = 15.6 + 14.5 + 12.8 + 10.8 + 6.8 = 60.5 ≈ 61`.

### `GOVERNOR_LIMITS` — 8 limits tracked

| Limit | Used | Max | Pct | Status |
|---|---|---|---|---|
| Custom Objects | 67 | 800 | 8.4% | ok |
| Custom Fields (Opportunity) | 44 | 800 | 5.5% | ok |
| Workflow Rules | 33 | 500 | 6.6% | ok |
| Active Flows | 48 | 2,000 | 2.4% | ok |
| Apex Classes | 184 | 5,000 | 3.7% | ok |
| Data Storage (MB) | 4,820 | 10,240 | 47.1% | ok |
| **File Storage (MB)** | **18,400** | **20,480** | **89.8%** | **critical** |
| Daily API Calls | 284,000 | 1,000,000 | 28.4% | ok |

Only file storage is `"critical"`. All other limits have healthy headroom, which makes the storage issue stand out clearly in the UI.

### `SLOW_QUERIES` — 4 problematic SOQL patterns

| Object | Operation | Avg Latency | Daily Executions | Owner |
|---|---|---|---|---|
| Opportunity | SELECT with 12 joins | 3,400ms | 840 | OpportunityController |
| Contact | Full text search without index | 2,800ms | 1,200 | ContactSearch.cls |
| Deal_Tracker__c | Cartesian join (missing WHERE) | 5,100ms | 320 | DealReportBatch |
| Case | SELECT * (all fields) on large set | 2,200ms | 2,100 | CaseListView |

The Cartesian join at 5,100ms average is the worst — a SOQL query with no WHERE clause on a cross-object relationship generates a Cartesian product of all record combinations. `DealReportBatch` running this 320 times per day likely approaches the 10-second SOQL query timeout threshold.

`SELECT *` equivalent in Salesforce (selecting all fields) on 42,100 Case records executing 2,100 times/day is also concerning — it adds network overhead, heap pressure, and CPU usage even if no field limit is hit.

---

## Backend: `ai.py`

### System prompt

```
You are a Senior Salesforce Solution Architect and Customer Success Manager with 10+ years of experience optimizing Salesforce Enterprise orgs.

You specialize in:
- Org health assessments (security, automation hygiene, data quality, performance)
- Salesforce platform best practices (Flows over Process Builders, least-privilege security)
- Governor limits and performance optimization
- Migration planning (Process Builder → Flow, Workflow Rules → Flow)
- Salesforce Shield, MFA enforcement, and security baselines

Return pure JSON only — no markdown fences, no extra text.
JSON structure:
{
  "overall_assessment": "excellent|good|fair|poor|critical",
  "summary": string (3 sentences max),
  "priorities": [5 objects],
  "quick_wins": [4 strings],
  "estimated_risk": "low|medium|high|critical"
}
Each priority: { "category", "finding", "action", "effort": "low|medium|high", "impact": "low|medium|high" }
quick_wins: 4 actions completable in under 2 hours each
```

The Advisor returns 5 priorities (vs 4 for Slack) because Salesforce orgs have more distinct problem categories (Security, Automation, Data Hygiene, Performance, Adoption) and more specific remediation steps.

The `estimated_risk` field is unique to this project — it summarizes the org's overall risk exposure to business disruption (data breach, automation failure, storage exhaustion) in a single signal that executives care about.

**Effort tagging** (`low|medium|high`) on each priority helps admins triage work: a "high impact, low effort" action gets done this week; a "high impact, high effort" migration gets planned for next quarter.

### `build_org_prompt()` — what Claude sees

The prompt passes:
1. Org identity (name, edition, org ID)
2. Health score components with weights
3. User stats (MFA gaps, inactive count, adoption %)
4. Object/field hygiene (unused fields count, deprecated objects)
5. Automation inventory (counts by type + specific named issues for high-severity items)
6. Security stats (profiles with Modify All, guest user, password policy) + high-severity findings verbatim
7. Performance stats (file storage %, API usage, governor warnings) + critical limits
8. 2 slowest SOQL queries with owner class names

The `chr(10).join(...)` pattern avoids backslash-in-f-string syntax (not allowed in Python 3.11 and earlier f-strings):
```python
f"""
{chr(10).join(f"  - {v['label']}: {v['score']}/100" for v in components)}
"""
```

### Caching

`_report_cache = None` — plain None (not `dict | None`) for Python 3.9 compatibility. Same pattern as the Slack project. First call hits Claude (~2–3s), subsequent calls return instantly from the in-memory cache.

---

## Backend: `main.py`

10 endpoints on port 8003:

| Method | Path | Returns |
|---|---|---|
| GET | `/health` | `{"status": "ok"}` |
| GET | `/org` | `Org` dict (8 fields) |
| GET | `/overview` | `OverviewData` — all 6 aggregate stat objects |
| GET | `/users` | `{ stats: UserStats, inactive_users: InactiveUser[] }` |
| GET | `/objects` | `{ stats: ObjectStats, top_objects: OrgObject[] }` |
| GET | `/automations` | `{ stats: AutomationStats, issues: AutomationIssue[] }` |
| GET | `/security` | `{ stats: SecurityStats, findings: SecurityFinding[] }` |
| GET | `/performance` | `{ stats: PerformanceStats, slow_queries: SlowQuery[], governor_limits: GovernorLimit[] }` |
| POST | `/advisor` | `AdvisorReport` (Claude, cached) |

**Sorting in routes:**
- `/users/at-risk` → sorted by `last_login_days` descending (most inactive first)
- `/automations` → issues sorted by severity: `{"high": 0, "medium": 1, "low": 2}` — high severity always appears first
- `/security` → findings sorted same way

The `/overview` endpoint returns all 6 stat dicts in one response to power the Overview tab with a single API call. Other tabs each call their specific endpoint for focused data.

---

## Frontend: `app/lib/types.ts`

18 interfaces covering the complete data model.

### Key design decisions

**`Severity` as an exported union type:**
```typescript
export type Severity = "high" | "medium" | "low";
```
Used in both `AutomationIssue` and `SecurityFinding`, and as keys in `SEVERITY_BADGE` and `SEVERITY_DOT` color maps. Single definition prevents inconsistency.

**`HealthComponent` for weighted score breakdown:**
```typescript
export interface HealthComponent {
  score: number;    // 0–100
  weight: number;   // 0.0–1.0 (e.g. 0.30 for security)
  label: string;    // "Security & Compliance"
}

export interface HealthScore {
  overall: number;
  grade: string;
  components: Record<string, HealthComponent>;  // keyed by slug ("security", etc.)
}
```

`Record<string, HealthComponent>` is used because the component count could change — the UI iterates via `Object.values()` rather than hardcoding 5 component names.

**`GovernorLimit.status` union:**
```typescript
export interface GovernorLimit {
  limit: string; used: number; maximum: number; pct: number;
  status: "ok" | "warning" | "critical";
}
```
The status field drives the `CRITICAL` badge in `PerformanceTab`. Using a typed union means TypeScript catches any invalid status values from the backend at compile time.

**`AdvisorReport.estimated_risk` union:**
```typescript
export interface AdvisorReport {
  overall_assessment: "excellent" | "good" | "fair" | "poor" | "critical";
  summary: string;
  priorities: AdvisorPriority[];
  quick_wins: string[];
  estimated_risk: "low" | "medium" | "high" | "critical";
  cached: boolean;
}
```
5-value assessment scale (vs 3 for Slack) because Salesforce org health has a broader range — from well-run orgs to production orgs at risk of breaking.

---

## Frontend: `app/lib/api.ts`

Same `get<T>()` pattern as the Slack project. Each endpoint returns a structured response object, not a flat array, so the types are rich:

```typescript
export const fetchUsers = () =>
  get<{ stats: UserStats; inactive_users: InactiveUser[] }>("/users");

export const fetchPerformance = () =>
  get<{ stats: PerformanceStats; slow_queries: SlowQuery[]; governor_limits: GovernorLimit[] }>("/performance");
```

The `page.tsx` destructures these inline:
```typescript
.then(([org, overview, users, objects, automations, security, performance]) => {
  setData({
    ...
    userStats: users.stats,
    inactiveUsers: users.inactive_users,
    ...
  });
})
```

This gives `page.tsx` flat, named properties which it then passes as specific props to each tab component — no tab component receives the raw API response object.

---

## Frontend: `app/lib/utils.ts`

### Score coloring — `scoreColor()` and `scoreBarColor()`

```typescript
export function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";  // A range — healthy
  if (score >= 65) return "text-blue-400";     // B range — acceptable
  if (score >= 50) return "text-amber-400";    // C range — needs work
  return "text-red-400";                        // D/F — critical
}
```

Four tiers because Salesforce health scores have a wider meaningful range than a binary pass/fail. An org at 65 is "acceptable but watch it"; one at 50 needs a remediation plan; one below 50 is a customer success incident.

### Limit coloring — `limitColor(pct: number)`

```typescript
export function limitColor(pct: number): string {
  if (pct >= 90) return "bg-red-500";      // approaching limit
  if (pct >= 70) return "bg-amber-400";    // watch zone
  return "bg-emerald-500";                  // healthy
}
```

Used in the Governor Limits progress bars in `PerformanceTab`.

### `formatMB(mb: number): string`

```typescript
export function formatMB(mb: number): string {
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${mb} MB`;
}
```

Converts `18400` to `"18.0 GB"` for readability in storage stats. The threshold is 1024 (binary) not 1000 (SI) because Salesforce reports storage in binary megabytes.

---

## Frontend: `components/HealthRing.tsx`

An SVG circular ring that renders the overall health score visually. Uses the same `strokeDasharray` / `strokeDashoffset` pattern as the CS Dashboard project:

```typescript
const circumference = 2 * Math.PI * r;
const offset = circumference - (score / 100) * circumference;
```

Two circle elements on the same center: a dark background ring (`stroke="#1e2a3a"`) and a colored arc. `rotate(-90deg)` on the SVG starts the arc at the 12 o'clock position instead of the 3 o'clock default.

Sizes: `sm` (r=32, stroke=5) and `lg` (r=54, stroke=8). The large size is used on the Overview tab; a smaller size could be added for sidebar displays.

The score number and grade letter are positioned at the center by negative top margin (CSS overlap trick):
```typescript
<div className="text-center" style={{ marginTop: -(dim / 2 + 24) }}>
  <div className={`font-bold text-4xl ${scoreColor(score)}`}>{score}</div>
  <div className="text-slate-400 text-sm">{grade}</div>
</div>
```

---

## Frontend: `components/OverviewTab.tsx`

A **server-compatible** component (no `"use client"`, no hooks) that receives all data as props. Two main sections:

**Score section (2-column):**
- Left: `HealthRing` (large) with org name caption
- Right: Score breakdown bars — 5 components, each with label, score/100, weight %, and a colored progress bar

The breakdown bar width is literally `style={{ width: \`${c.score}%\` }}` — score 52 → 52% width, score 72 → 72% width. The color changes based on `scoreBarColor(c.score)`.

**KPI section (8 stat cards in 2 rows):**
Row 1: User adoption %, MFA coverage %, unused custom fields count, file storage %
Row 2: Active flows, legacy automations (highlighted red), profiles w/ Modify All, inactive users

**Two info columns:**
- Automation Inventory: 7 automation types with count and color code
- Security Posture: 8 security settings with pass/fail coloring

---

## Frontend: `components/SecurityTab.tsx`

### `BoolCheck` sub-component

```typescript
function BoolCheck({ val, goodWhenTrue }: { val: boolean; goodWhenTrue: boolean }) {
  const good = goodWhenTrue ? val : !val;
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded ${good ? "bg-emerald-900/40 text-emerald-400" : "bg-red-900/40 text-red-400"}`}>
      {val ? "Yes" : "No"}
    </span>
  );
}
```

`goodWhenTrue` inverts the semantic: for `guest_user_active`, `goodWhenTrue={false}` means the green badge appears when `val` is `false` (guest user disabled = good). For `login_ip_ranges_configured`, `goodWhenTrue={true}` means green when `val` is `true` (configured = good).

This avoids duplicating the badge rendering logic for boolean fields with opposite polarity.

### Findings list

Severity dot + badge pattern:
```typescript
<div className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${SEVERITY_DOT[f.severity]}`} />
```

`SEVERITY_DOT` uses solid background colors (`bg-red-500`, `bg-amber-400`, `bg-slate-500`) as a compact indicator. The badge next to the area name uses the translucent ring-badge style from `SEVERITY_BADGE`.

---

## Frontend: `components/AutomationTab.tsx`

### `TYPE_COLOR` map

```typescript
const TYPE_COLOR: Record<string, string> = {
  "Flow":             "bg-blue-900/40 text-blue-400",
  "Process Builder":  "bg-amber-900/40 text-amber-400",
  "Workflow Rule":    "bg-red-900/40 text-red-400",
  "Apex Trigger":     "bg-purple-900/40 text-purple-400",
  "Validation Rule":  "bg-slate-800 text-slate-300",
};
```

Color semantics: Flow = blue (modern, Salesforce-blessed), Process Builder = amber (legacy, migrate soon), Workflow Rule = red (deprecated, urgent), Apex Trigger = purple (developer tool, review carefully), Validation Rule = neutral.

### Deprecation banner

A persistent red warning banner at the top of the tab (not dismissible) because the Workflow Rule sunset is a hard deadline, not a suggestion. Every admin who sees the Automation tab sees this immediately.

### Inventory summary grid

6 tiles in a 2x3 grid, each showing count + color + a one-line note. Tiles use `bg-slate-800/50` background — slightly lighter than the card background to create depth without a border.

---

## Frontend: `components/UsersTab.tsx`

Combined tab: user adoption stats + inactive users table + object/field stats + top objects table. This groups "what are people doing" (users) and "what data exists" (objects) because both are adoption/hygiene concerns.

### `daysColor()` — inactive user urgency

```typescript
function daysColor(days: number): string {
  if (days >= 120) return "text-red-400";    // 4+ months: freeze + reclaim
  if (days >= 90)  return "text-amber-400";  // 3+ months: outreach
  return "text-slate-300";                   // 2-3 months: watch
}
```

The action column renders suggested actions based on both `last_login_days` and `has_data`:
- `days >= 120`: "Freeze + reclaim license" — the account has been idle long enough that deactivation is appropriate
- `has_data && days < 120`: "Outreach + re-train" — records are owned, user may return
- `!has_data`: "Deactivate" — safe to remove immediately

### Top objects table

Inline `unusedPct` calculation:
```typescript
const unusedPct = o.custom_fields > 0 ? Math.round((o.unused_fields / o.custom_fields) * 100) : 0;
```

The `> 0` guard handles objects with no custom fields (e.g. standard objects like Account with only standard fields tracked). Unused % drives both the inline bar color and text color:
- > 40%: red (Revenue_Forecast__c at 46%, Compliance_Log__c at 100%)
- > 20%: amber (Deal_Tracker__c at 33%)
- ≤ 20%: emerald

---

## Frontend: `components/PerformanceTab.tsx`

### File storage warning banner

Rendered conditionally when `storage_file_pct >= 85`:
```typescript
{stats.storage_file_pct >= 85 && (
  <div className="bg-red-950/30 border border-red-800/40 rounded-xl p-4 text-sm text-red-300">
    Critical: File storage at {stats.storage_file_pct}% ...
  </div>
)}
```

At 89.8%, this banner always renders for the demo data.

### Governor limits bars

```typescript
<div
  className={`h-full rounded-full ${limitColor(l.pct)}`}
  style={{ width: `${Math.min(l.pct, 100)}%` }}
/>
```

`Math.min(l.pct, 100)` prevents the bar from overflowing if a limit somehow exceeds 100% (theoretically impossible from the API, but defensive).

The `CRITICAL` badge only appears for limits with `status === "critical"` — currently only file storage. This creates a clear visual call-out separate from the bar color.

### SOQL query table

Query latency coloring:
- `>= 4000ms` (4s): red — likely hitting Salesforce's 10s SOQL timeout threshold on large datasets
- `>= 2500ms`: amber — clearly slow, impacting UX
- `< 2500ms`: white — slow but not critical

---

## Frontend: `components/AdvisorTab.tsx`

### `IMPACT_BADGE` local map

Defined locally in `AdvisorTab.tsx` (not in `utils.ts`) because it's only used here and has the same schema as `SEVERITY_BADGE` from utils. Using the same name locally avoids importing a confusingly-named "severity badge" for a different concept (impact).

### `EFFORT_BADGE` — unique to this project

```typescript
export const EFFORT_BADGE: Record<string, string> = {
  low:    "bg-emerald-900/40 text-emerald-400 ring-1 ring-emerald-500/30",
  medium: "bg-blue-900/40   text-blue-400   ring-1 ring-blue-500/30",
  high:   "bg-purple-900/40 text-purple-400  ring-1 ring-purple-500/30",
};
```

Effort uses blue/purple (neutral-to-complex) rather than amber/red (danger signals) because high effort isn't bad — it's just scope. The `impact` badge uses the severity palette (red/amber/emerald) because impact is directional: high impact is good.

### 5-value assessment scale

`ASSESSMENT_COLOR` covers `excellent|good|fair|poor|critical`:
- excellent/good: emerald and blue (positive)
- fair: amber (caution)
- poor: red
- critical: `red-300` on `red-950/60` — slightly brighter text for maximum urgency

---

## Salesforce concepts demonstrated

| Concept | Salesforce significance | In this project |
|---|---|---|
| Governor Limits | Apex code limits enforced at runtime | Governor Limits table, CPU/Heap/DML warnings |
| OWD (Org-Wide Default) | Base sharing level for all records | Security tab stats + color-coded good/bad |
| Modify All Data | Profile permission: can see/edit every record | Findings, Overview |
| MFA enforcement | Spring 2022 Salesforce mandate | Security findings, MFA % stat card |
| Bulkification | Apex pattern: process records in collections | Automation issue (AccountTrigger) |
| Process Builder deprecation | Salesforce officially ending support | Automation tab banner, findings |
| Workflow Rule sunset | Spring 2026 end-of-life | Automation issues, deprecation banner |
| SOQL governor limit | Max 100 SOQL queries per Apex transaction | Context for slow query analysis |
| Field Audit Trail | 10-year field history retention (Salesforce Shield) | Security findings |
| Shield Platform Encryption | At-rest encryption for sensitive fields | Security findings |
| Apex CPU limit | 10,000ms CPU per transaction | Performance warnings |
| ContentVersion | Salesforce's file storage object | File storage context |
| Custom Object field limit | 800 fields max per object | Object stats: `objects_over_field_limit` |
| IsActive flag | Whether a Salesforce user can log in | `has_data` vs active user distinction |

---

## Design system

Background layers:
- Page: `#0d1117` (GitHub dark background)
- Card: `#1c2333` (dark navy)
- Header/tab bar: `#161b27` (slightly lighter)

Accent color: Blue (`blue-500` / `blue-600`) — Salesforce's primary brand color. Tab underline, buttons, spinner all blue.

Health score ring: 4-color gradient:
- emerald-500: score ≥ 80
- blue-500: score 65–79
- amber-500: score 50–64
- red-500: score < 50

---

## Deployment

### Backend (Railway)

```bash
# Procfile:
web: uvicorn main:app --host 0.0.0.0 --port $PORT

# Environment variables in Railway dashboard:
# ANTHROPIC_API_KEY = sk-ant-api03-...
```

### Frontend (Vercel)

```bash
# Environment variables in Vercel project settings:
# NEXT_PUBLIC_API_URL = https://your-project.railway.app

vercel --prod
```

---

## Extending to real Salesforce OAuth

The demo data matches real Salesforce API response shapes. To connect a real org:

1. **Create a Connected App** in Salesforce Setup → App Manager
   - OAuth scopes: `api`, `refresh_token`, `full`
   - Callback URL: `https://your-backend.railway.app/auth/callback`

2. **Add OAuth endpoints** to `main.py`:
```python
@app.get("/auth/salesforce")
def auth_salesforce():
    from urllib.parse import urlencode
    params = urlencode({
        "response_type": "code",
        "client_id": os.getenv("SF_CLIENT_ID"),
        "redirect_uri": os.getenv("SF_CALLBACK_URL"),
    })
    return RedirectResponse(f"https://login.salesforce.com/services/oauth2/authorize?{params}")

@app.get("/auth/callback")
def auth_callback(code: str):
    from simple_salesforce import Salesforce
    # Exchange code for token, create SF client, store in session
    ...
```

3. **Replace `demo_data.py`** with real API calls:
```python
from simple_salesforce import Salesforce

sf = Salesforce(instance_url="...", session_id="...")

# Equivalent of USER_STATS:
users = sf.query("SELECT Id, IsActive, LastLoginDate, Name FROM User WHERE UserType='Standard'")
```

The 10 frontend endpoints and all TypeScript types stay identical.

---

## File reference

| File | Lines | Purpose |
|---|---|---|
| `backend/demo_data.py` | ~200 | TechCorp Industries org mock — 8 data sets |
| `backend/ai.py` | 95 | Claude claude-sonnet-4-6 with prompt caching, JSON output |
| `backend/main.py` | 100 | 10 FastAPI routes, CORS, in-memory AI cache |
| `backend/requirements.txt` | 6 | fastapi, uvicorn, anthropic, python-dotenv, pydantic, simple-salesforce |
| `frontend/app/lib/types.ts` | 85 | 18 TypeScript interfaces |
| `frontend/app/lib/api.ts` | 35 | Typed fetch wrappers — 8 exported functions |
| `frontend/app/lib/utils.ts` | 60 | Color maps, scoreColor, limitColor, formatMB |
| `frontend/app/page.tsx` | 90 | Client dashboard: 7-call Promise.all, 3 render states, 6-tab router |
| `frontend/app/layout.tsx` | 36 | HTML shell, Geist fonts, metadata |
| `frontend/app/globals.css` | 20 | Dark theme, custom scrollbar |
| `frontend/app/components/Header.tsx` | 24 | Org name, instance, edition badge, sandbox tag |
| `frontend/app/components/TabNav.tsx` | 38 | 6-tab navigation, blue underline, overflow-x-auto |
| `frontend/app/components/StatCard.tsx` | 16 | KPI tile with optional warning (red tint) state |
| `frontend/app/components/HealthRing.tsx` | 40 | SVG circular score ring, sm/lg sizes |
| `frontend/app/components/OverviewTab.tsx` | 130 | Score ring, breakdown bars, 8 KPIs, 2 info columns |
| `frontend/app/components/SecurityTab.tsx` | 100 | BoolCheck sub-component, findings list, 2 config panels |
| `frontend/app/components/AutomationTab.tsx` | 85 | TYPE_COLOR map, deprecation banner, issues list, inventory grid |
| `frontend/app/components/UsersTab.tsx` | 120 | Inactive users table + objects/fields table |
| `frontend/app/components/PerformanceTab.tsx` | 110 | Storage warning, governor limits bars, slow SOQL table |
| `frontend/app/components/AdvisorTab.tsx` | 100 | Claude AI report: 3 states, assessment banner, priorities, quick wins |
