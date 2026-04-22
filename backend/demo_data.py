"""
Realistic demo Salesforce org: TechCorp Industries, Enterprise edition.
All metrics mirror real Salesforce Tooling API / REST API response shapes.
"""

# ── Org identity ──────────────────────────────────────────────────────────────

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

# ── Users ─────────────────────────────────────────────────────────────────────

USER_STATS = {
    "total_licenses": 180,
    "active_users": 142,
    "inactive_users": 38,          # IsActive=True but no login in 90d
    "frozen_users": 4,             # explicitly frozen
    "mfa_enabled": 118,
    "mfa_pct": round(118 / 142 * 100, 1),      # 83.1%
    "sso_enabled": 95,
    "sso_pct": round(95 / 142 * 100, 1),       # 66.9%
    "api_only_users": 12,
    "last_30d_logins": 129,
    "adoption_pct": round(129 / 180 * 100, 1), # 71.7%
}

INACTIVE_USERS = [
    {"name": "Robert Huang",      "username": "r.huang@techcorp.com",    "profile": "Sales User",         "last_login_days": 94,  "has_data": True},
    {"name": "Sandra Kowalski",   "username": "s.kowalski@techcorp.com", "profile": "Marketing User",     "last_login_days": 102, "has_data": True},
    {"name": "Miguel Torres",     "username": "m.torres@techcorp.com",   "profile": "Service User",       "last_login_days": 87,  "has_data": False},
    {"name": "Diana Park",        "username": "d.park@techcorp.com",     "profile": "Sales User",         "last_login_days": 121, "has_data": True},
    {"name": "Kevin Blackwood",   "username": "k.blackwood@techcorp.com","profile": "Read Only",          "last_login_days": 145, "has_data": False},
    {"name": "Fatima Al-Hassan",  "username": "f.alhassan@techcorp.com", "profile": "Sales User",         "last_login_days": 98,  "has_data": True},
    {"name": "James Oyelaran",    "username": "j.oyelaran@techcorp.com", "profile": "System Administrator","last_login_days": 78,  "has_data": True},
    {"name": "Chloe Beaumont",    "username": "c.beaumont@techcorp.com", "profile": "Marketing User",     "last_login_days": 110, "has_data": False},
]

# ── Objects and fields ────────────────────────────────────────────────────────

OBJECT_STATS = {
    "total_standard_objects": 42,
    "total_custom_objects": 67,
    "objects_over_field_limit": 3,     # approaching 800-field limit
    "total_custom_fields": 1284,
    "unused_custom_fields": 312,       # 0 populated records in 180 days
    "fields_no_description": 498,
    "deprecated_objects": 4,           # custom objects with 0 records
}

TOP_OBJECTS = [
    {"name": "Account",            "type": "standard", "record_count": 24800, "custom_fields": 28, "unused_fields": 4},
    {"name": "Contact",            "type": "standard", "record_count": 61200, "custom_fields": 31, "unused_fields": 6},
    {"name": "Opportunity",        "type": "standard", "record_count": 18400, "custom_fields": 44, "unused_fields": 11},
    {"name": "Case",               "type": "standard", "record_count": 42100, "custom_fields": 22, "unused_fields": 3},
    {"name": "Lead",               "type": "standard", "record_count": 33700, "custom_fields": 19, "unused_fields": 2},
    {"name": "Deal_Tracker__c",    "type": "custom",   "record_count": 5400,  "custom_fields": 67, "unused_fields": 22},
    {"name": "Partner_Portal__c",  "type": "custom",   "record_count": 1200,  "custom_fields": 48, "unused_fields": 18},
    {"name": "Support_SLA__c",     "type": "custom",   "record_count": 8900,  "custom_fields": 35, "unused_fields": 8},
    {"name": "Revenue_Forecast__c","type": "custom",   "record_count": 3100,  "custom_fields": 52, "unused_fields": 24},
    {"name": "Compliance_Log__c",  "type": "custom",   "record_count": 0,     "custom_fields": 29, "unused_fields": 29},  # deprecated
]

# ── Automations ───────────────────────────────────────────────────────────────

AUTOMATION_STATS = {
    "flows_active": 48,
    "flows_inactive": 31,              # deactivated / draft
    "flows_with_errors": 6,            # faulted in last 30d
    "process_builders_active": 14,     # legacy — should migrate to Flow
    "process_builders_inactive": 8,
    "workflow_rules_active": 22,       # very legacy — Salesforce deprecated these
    "workflow_rules_inactive": 11,
    "apex_triggers": 18,
    "validation_rules": 94,
    "validation_rules_inactive": 9,
    "total_automations": 48 + 31 + 14 + 8 + 22 + 11 + 18 + 94,   # 246
    "automation_health_pct": round(48 / (48 + 14 + 22) * 100, 1), # % of "active" that are Flows (modern)
}

AUTOMATION_ISSUES = [
    {"type": "Flow", "name": "Lead_Routing_v3", "issue": "6 fault emails in last 30 days", "severity": "high"},
    {"type": "Flow", "name": "Opportunity_Close_Automation", "issue": "Calls deprecated API endpoint (v30.0)", "severity": "high"},
    {"type": "Process Builder", "name": "Account_Onboarding", "issue": "Salesforce deprecated Process Builder — migrate to Flow", "severity": "medium"},
    {"type": "Process Builder", "name": "Contact_Nurture_Sequence", "issue": "Salesforce deprecated Process Builder — migrate to Flow", "severity": "medium"},
    {"type": "Workflow Rule", "name": "Opportunity_Stage_Email", "issue": "Workflow Rules deprecated — migrate to Flow before Spring '26", "severity": "medium"},
    {"type": "Workflow Rule", "name": "Lead_Assignment_Rule", "issue": "Workflow Rules deprecated — migrate to Flow before Spring '26", "severity": "medium"},
    {"type": "Apex Trigger", "name": "AccountTrigger", "issue": "Missing bulkification — DML inside for-loop (governor limit risk)", "severity": "high"},
    {"type": "Validation Rule", "name": "Opportunity_Amount_Required", "issue": "Blocks API integrations — no bypass for system user", "severity": "low"},
]

# ── Security ──────────────────────────────────────────────────────────────────

SECURITY_STATS = {
    "profiles_total": 24,
    "profiles_with_modify_all": 6,    # should be ≤ 3 for principle of least privilege
    "profiles_with_view_all": 11,
    "permission_sets_total": 38,
    "permission_sets_with_modify_all": 2,
    "sharing_model": "Private",        # Account/Opportunity OWD: Private (good)
    "sharing_rules_total": 47,
    "sharing_rules_criteria_based": 31,
    "sharing_rules_ownership_based": 16,
    "guest_user_active": True,
    "guest_user_object_access": 3,    # # of objects accessible to guest (should be 0)
    "password_policy": "Medium",       # should be "High" for Enterprise
    "session_timeout_hours": 12,       # should be ≤ 8
    "login_ip_ranges_configured": False,
    "field_audit_trail_enabled": False,
    "platform_encryption_enabled": False,
}

SECURITY_FINDINGS = [
    {"area": "Profiles", "finding": "6 profiles have 'Modify All Data' — exceeds recommended maximum of 3", "severity": "high"},
    {"area": "Guest User", "finding": "Guest user has access to 3 objects — should be locked down completely", "severity": "high"},
    {"area": "Password Policy", "finding": "Password complexity set to 'Medium' — Enterprise orgs should use 'High'", "severity": "medium"},
    {"area": "Session Timeout", "finding": "Session timeout at 12 hours — should be ≤ 8 hours per Salesforce security baseline", "severity": "medium"},
    {"area": "MFA Adoption", "finding": f"83.1% MFA adoption — 24 active users still missing MFA (Salesforce requires 100%)", "severity": "high"},
    {"area": "Login IP Ranges", "finding": "No IP range restrictions configured — any IP can authenticate", "severity": "medium"},
    {"area": "Field Audit Trail", "finding": "Field Audit Trail not enabled — no 10-year field history retention", "severity": "low"},
    {"area": "Platform Encryption", "finding": "Shield Platform Encryption not enabled — sensitive fields stored in plaintext", "severity": "low"},
]

# ── Performance / API ─────────────────────────────────────────────────────────

PERFORMANCE_STATS = {
    "daily_api_limit": 1000000,       # Enterprise: 1M API calls/day
    "daily_api_used": 284000,         # 28.4% — healthy
    "bulk_api_calls_30d": 14200,
    "soql_queries_daily_avg": 42800,
    "slow_queries_pct": 8.4,          # queries taking >2s
    "apex_cpu_limit_warnings_30d": 34,
    "heap_size_warnings_30d": 12,
    "dml_limit_warnings_30d": 8,
    "storage_data_mb_used": 4820,
    "storage_data_mb_limit": 10240,   # Enterprise: 10 GB
    "storage_data_pct": round(4820 / 10240 * 100, 1),  # 47.1%
    "storage_file_mb_used": 18400,
    "storage_file_mb_limit": 20480,   # Enterprise: 20 GB
    "storage_file_pct": round(18400 / 20480 * 100, 1), # 89.8% — critical!
}

SLOW_QUERIES = [
    {"object": "Opportunity", "operation": "SELECT with 12 joins", "avg_ms": 3400, "executions_daily": 840, "owner": "OpportunityController"},
    {"object": "Contact",     "operation": "Full text search without index", "avg_ms": 2800, "executions_daily": 1200, "owner": "ContactSearch.cls"},
    {"object": "Deal_Tracker__c", "operation": "Cartesian join (missing WHERE)", "avg_ms": 5100, "executions_daily": 320, "owner": "DealReportBatch"},
    {"object": "Case",        "operation": "SELECT * (all fields) on large set", "avg_ms": 2200, "executions_daily": 2100, "owner": "CaseListView"},
]

# ── Health score ──────────────────────────────────────────────────────────────

HEALTH_SCORE = {
    "overall": 61,
    "grade": "C+",
    "components": {
        "security": {"score": 52, "weight": 0.30, "label": "Security & Compliance"},
        "automation": {"score": 58, "weight": 0.25, "label": "Automation Health"},
        "data_hygiene": {"score": 64, "weight": 0.20, "label": "Data & Field Hygiene"},
        "adoption": {"score": 72, "weight": 0.15, "label": "User Adoption"},
        "performance": {"score": 68, "weight": 0.10, "label": "Performance & Limits"},
    },
}

# ── Limits ────────────────────────────────────────────────────────────────────

GOVERNOR_LIMITS = [
    {"limit": "Custom Objects", "used": 67, "maximum": 800, "pct": 8.4, "status": "ok"},
    {"limit": "Custom Fields (Opportunity)", "used": 44, "maximum": 800, "pct": 5.5, "status": "ok"},
    {"limit": "Workflow Rules", "used": 33, "maximum": 500, "pct": 6.6, "status": "ok"},
    {"limit": "Active Flows", "used": 48, "maximum": 2000, "pct": 2.4, "status": "ok"},
    {"limit": "Apex Classes", "used": 184, "maximum": 5000, "pct": 3.7, "status": "ok"},
    {"limit": "Data Storage (MB)", "used": 4820, "maximum": 10240, "pct": 47.1, "status": "ok"},
    {"limit": "File Storage (MB)", "used": 18400, "maximum": 20480, "pct": 89.8, "status": "critical"},
    {"limit": "Daily API Calls", "used": 284000, "maximum": 1000000, "pct": 28.4, "status": "ok"},
]
