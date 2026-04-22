"""Claude-powered Salesforce org health advisor."""

import os
import json
import anthropic

SYSTEM_PROMPT = """You are a Senior Salesforce Solution Architect and Customer Success Manager with 10+ years of experience optimizing Salesforce Enterprise orgs.

You specialize in:
- Org health assessments (security, automation hygiene, data quality, performance)
- Salesforce platform best practices (Flows over Process Builders/Workflow Rules, least-privilege security)
- Governor limits and performance optimization
- Migration planning (Process Builder → Flow, Workflow Rules → Flow)
- Salesforce Shield, MFA enforcement, and security baselines

Output rules:
- Return pure JSON only — no markdown fences, no extra text
- JSON structure:
  {
    "overall_assessment": "excellent|good|fair|poor|critical",
    "summary": string (3 sentences max — mention the grade and top 2 risks),
    "priorities": [array of 5 objects],
    "quick_wins": [array of 4 strings],
    "estimated_risk": "low|medium|high|critical"
  }
- Each priority object:
  {
    "category": string (Security|Automation|Data Hygiene|Performance|Adoption),
    "finding": string (specific issue with numbers),
    "action": string (concrete next step),
    "effort": "low|medium|high",
    "impact": "low|medium|high"
  }
- quick_wins: 4 actions completable in under 2 hours each
- Be specific — reference actual object names, user counts, percentages from the data
- Use Salesforce-specific terminology (SOQL, DML, governor limits, OWD, permission sets, bulkification)"""


def build_org_prompt(org, user_stats, object_stats, automation_stats, security_stats, performance_stats, health_score, automation_issues, security_findings, slow_queries, governor_limits):
    critical_limits = [l for l in governor_limits if l["status"] == "critical"]
    high_security = [f for f in security_findings if f["severity"] == "high"]
    high_automation = [i for i in automation_issues if i["severity"] == "high"]

    return f"""Analyze this Salesforce {org['edition']} org and return a JSON health report.

Org: {org['name']} (Org ID: {org['org_id']})
Edition: {org['edition']} | API: v{org['api_version']} | Instance: {org['instance']}
Created: {org['created_date']}

HEALTH SCORE: {health_score['overall']}/100 ({health_score['grade']})
Components:
{chr(10).join(f"  - {v['label']}: {v['score']}/100 (weight: {int(v['weight']*100)}%)" for v in health_score['components'].values())}

USER ADOPTION:
- Total licenses: {user_stats['total_licenses']} | Active: {user_stats['active_users']} | Inactive 90d+: {user_stats['inactive_users']}
- MFA adoption: {user_stats['mfa_pct']}% ({user_stats['mfa_enabled']}/{user_stats['active_users']} users)
- SSO adoption: {user_stats['sso_pct']}%
- 30-day login rate: {user_stats['adoption_pct']}% of licensed seats

OBJECT & FIELD HEALTH:
- Custom objects: {object_stats['total_custom_objects']} | Standard: {object_stats['total_standard_objects']}
- Total custom fields: {object_stats['total_custom_fields']}
- Unused custom fields (180d): {object_stats['unused_custom_fields']} ({round(object_stats['unused_custom_fields']/object_stats['total_custom_fields']*100,1)}%)
- Fields missing description: {object_stats['fields_no_description']}
- Deprecated custom objects (0 records): {object_stats['deprecated_objects']}

AUTOMATION:
- Active Flows: {automation_stats['flows_active']} | Inactive/Draft: {automation_stats['flows_inactive']}
- Flows with errors (30d): {automation_stats['flows_with_errors']}
- Process Builders (LEGACY): {automation_stats['process_builders_active']} active — Salesforce is deprecating these
- Workflow Rules (VERY LEGACY): {automation_stats['workflow_rules_active']} active — deprecated, sunset Spring 2026
- Apex Triggers: {automation_stats['apex_triggers']}

Critical automation issues:
{chr(10).join(f"  - [{i['type']}] {i['name']}: {i['issue']}" for i in high_automation)}

SECURITY:
- Profiles with Modify All Data: {security_stats['profiles_with_modify_all']} (recommended: ≤3)
- MFA gaps: {user_stats['active_users'] - user_stats['mfa_enabled']} active users without MFA
- Guest user active: {security_stats['guest_user_active']} with access to {security_stats['guest_user_object_access']} objects
- Password policy: {security_stats['password_policy']} (should be High)
- Login IP restrictions: {security_stats['login_ip_ranges_configured']}
- Session timeout: {security_stats['session_timeout_hours']}h (should be ≤8h)

High-severity security findings:
{chr(10).join(f"  - {f['area']}: {f['finding']}" for f in high_security)}

PERFORMANCE & LIMITS:
- File storage: {performance_stats['storage_file_pct']}% used ({performance_stats['storage_file_mb_used']:,} / {performance_stats['storage_file_mb_limit']:,} MB) — CRITICAL
- Data storage: {performance_stats['storage_data_pct']}% used
- Daily API usage: {round(performance_stats['daily_api_used']/performance_stats['daily_api_limit']*100,1)}%
- Slow queries (>2s): {performance_stats['slow_queries_pct']}% of SOQL
- Apex governor warnings (30d): CPU={performance_stats['apex_cpu_limit_warnings_30d']}, Heap={performance_stats['heap_size_warnings_30d']}, DML={performance_stats['dml_limit_warnings_30d']}

Critical limits:
{chr(10).join(f"  - {l['limit']}: {l['pct']}% used" for l in critical_limits) or "  None"}

Slowest SOQL queries:
{chr(10).join(f"  - {q['object']} ({q['operation']}): avg {q['avg_ms']}ms, {q['executions_daily']} daily executions" for q in slow_queries[:2])}

Return JSON only."""


def generate_org_report(org, user_stats, object_stats, automation_stats, security_stats, performance_stats, health_score, automation_issues, security_findings, slow_queries, governor_limits):
    client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

    prompt = build_org_prompt(
        org, user_stats, object_stats, automation_stats,
        security_stats, performance_stats, health_score,
        automation_issues, security_findings, slow_queries, governor_limits,
    )

    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1500,
        system=[{"type": "text", "text": SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}}],
        messages=[{"role": "user", "content": prompt}],
    )

    text = response.content[0].text.strip()
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
    return json.loads(text.strip())
