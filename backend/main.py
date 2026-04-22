import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from demo_data import (
    ORG, USER_STATS, INACTIVE_USERS, OBJECT_STATS, TOP_OBJECTS,
    AUTOMATION_STATS, AUTOMATION_ISSUES, SECURITY_STATS, SECURITY_FINDINGS,
    PERFORMANCE_STATS, SLOW_QUERIES, HEALTH_SCORE, GOVERNOR_LIMITS,
)
from ai import generate_org_report

load_dotenv()

app = FastAPI(title="Salesforce Org Health API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_report_cache = None


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/org")
def get_org():
    """Org identity and metadata."""
    return ORG


@app.get("/overview")
def get_overview():
    """Health score + all aggregate stats for the overview tab."""
    return {
        "health_score": HEALTH_SCORE,
        "user_stats": USER_STATS,
        "object_stats": OBJECT_STATS,
        "automation_stats": AUTOMATION_STATS,
        "security_stats": SECURITY_STATS,
        "performance_stats": PERFORMANCE_STATS,
    }


@app.get("/users")
def get_users():
    """User adoption stats and inactive user list."""
    return {
        "stats": USER_STATS,
        "inactive_users": sorted(INACTIVE_USERS, key=lambda u: u["last_login_days"], reverse=True),
    }


@app.get("/objects")
def get_objects():
    """Object and field health — top objects with unused field counts."""
    return {
        "stats": OBJECT_STATS,
        "top_objects": TOP_OBJECTS,
    }


@app.get("/automations")
def get_automations():
    """Automation inventory with issues."""
    return {
        "stats": AUTOMATION_STATS,
        "issues": sorted(AUTOMATION_ISSUES, key=lambda i: {"high": 0, "medium": 1, "low": 2}[i["severity"]]),
    }


@app.get("/security")
def get_security():
    """Security posture and findings."""
    return {
        "stats": SECURITY_STATS,
        "findings": sorted(SECURITY_FINDINGS, key=lambda f: {"high": 0, "medium": 1, "low": 2}[f["severity"]]),
    }


@app.get("/performance")
def get_performance():
    """API usage, storage, governor limits, slow queries."""
    return {
        "stats": PERFORMANCE_STATS,
        "slow_queries": SLOW_QUERIES,
        "governor_limits": GOVERNOR_LIMITS,
    }


@app.post("/advisor")
def org_advisor():
    """
    AI-powered org health report from Claude.
    Cached per server session.
    """
    global _report_cache

    if not os.getenv("ANTHROPIC_API_KEY"):
        raise HTTPException(status_code=500, detail="ANTHROPIC_API_KEY not configured")

    if _report_cache is not None:
        return {**_report_cache, "cached": True}

    report = generate_org_report(
        ORG, USER_STATS, OBJECT_STATS, AUTOMATION_STATS,
        SECURITY_STATS, PERFORMANCE_STATS, HEALTH_SCORE,
        AUTOMATION_ISSUES, SECURITY_FINDINGS, SLOW_QUERIES, GOVERNOR_LIMITS,
    )
    _report_cache = report
    return {**report, "cached": False}
