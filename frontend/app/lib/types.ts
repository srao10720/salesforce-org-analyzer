export interface Org {
  name: string; org_id: string; edition: string;
  org_type: string; api_version: string; instance: string;
  created_date: string; sandbox: boolean;
}

export interface HealthComponent {
  score: number; weight: number; label: string;
}

export interface HealthScore {
  overall: number; grade: string;
  components: Record<string, HealthComponent>;
}

export interface UserStats {
  total_licenses: number; active_users: number; inactive_users: number;
  frozen_users: number; mfa_enabled: number; mfa_pct: number;
  sso_enabled: number; sso_pct: number; api_only_users: number;
  last_30d_logins: number; adoption_pct: number;
}

export interface InactiveUser {
  name: string; username: string; profile: string;
  last_login_days: number; has_data: boolean;
}

export interface ObjectStats {
  total_standard_objects: number; total_custom_objects: number;
  objects_over_field_limit: number; total_custom_fields: number;
  unused_custom_fields: number; fields_no_description: number;
  deprecated_objects: number;
}

export interface OrgObject {
  name: string; type: "standard" | "custom";
  record_count: number; custom_fields: number; unused_fields: number;
}

export interface AutomationStats {
  flows_active: number; flows_inactive: number; flows_with_errors: number;
  process_builders_active: number; process_builders_inactive: number;
  workflow_rules_active: number; workflow_rules_inactive: number;
  apex_triggers: number; validation_rules: number; validation_rules_inactive: number;
  total_automations: number; automation_health_pct: number;
}

export type Severity = "high" | "medium" | "low";

export interface AutomationIssue {
  type: string; name: string; issue: string; severity: Severity;
}

export interface SecurityStats {
  profiles_total: number; profiles_with_modify_all: number; profiles_with_view_all: number;
  permission_sets_total: number; permission_sets_with_modify_all: number;
  sharing_model: string; sharing_rules_total: number;
  sharing_rules_criteria_based: number; sharing_rules_ownership_based: number;
  guest_user_active: boolean; guest_user_object_access: number;
  password_policy: string; session_timeout_hours: number;
  login_ip_ranges_configured: boolean; field_audit_trail_enabled: boolean;
  platform_encryption_enabled: boolean;
}

export interface SecurityFinding {
  area: string; finding: string; severity: Severity;
}

export interface PerformanceStats {
  daily_api_limit: number; daily_api_used: number;
  bulk_api_calls_30d: number; soql_queries_daily_avg: number; slow_queries_pct: number;
  apex_cpu_limit_warnings_30d: number; heap_size_warnings_30d: number; dml_limit_warnings_30d: number;
  storage_data_mb_used: number; storage_data_mb_limit: number; storage_data_pct: number;
  storage_file_mb_used: number; storage_file_mb_limit: number; storage_file_pct: number;
}

export interface SlowQuery {
  object: string; operation: string; avg_ms: number;
  executions_daily: number; owner: string;
}

export interface GovernorLimit {
  limit: string; used: number; maximum: number; pct: number;
  status: "ok" | "warning" | "critical";
}

export interface OverviewData {
  health_score: HealthScore;
  user_stats: UserStats;
  object_stats: ObjectStats;
  automation_stats: AutomationStats;
  security_stats: SecurityStats;
  performance_stats: PerformanceStats;
}

export interface AdvisorPriority {
  category: string; finding: string; action: string;
  effort: "low" | "medium" | "high";
  impact: "low" | "medium" | "high";
}

export interface AdvisorReport {
  overall_assessment: "excellent" | "good" | "fair" | "poor" | "critical";
  summary: string;
  priorities: AdvisorPriority[];
  quick_wins: string[];
  estimated_risk: "low" | "medium" | "high" | "critical";
  cached: boolean;
}
