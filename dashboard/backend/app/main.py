from typing import Literal

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="Adolescent Health Program Dashboard API",
    description=(
        "Aggregate demo metrics for outreach, counseling, and referral activity. "
        "The included figures are fictional and must not be used for clinical care."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)

# Fictional aggregate figures for the prototype. They do not describe real people,
# facilities, or program performance. Values cover six demonstration months.
MONTHS = [
    {"month": "Jan", "touchpoints": 468, "sessions": 24, "referrals": 33, "completed": 21, "in_progress": 7, "awaiting_contact": 5},
    {"month": "Feb", "touchpoints": 512, "sessions": 28, "referrals": 39, "completed": 29, "in_progress": 6, "awaiting_contact": 4},
    {"month": "Mar", "touchpoints": 541, "sessions": 31, "referrals": 43, "completed": 32, "in_progress": 7, "awaiting_contact": 4},
    {"month": "Apr", "touchpoints": 603, "sessions": 34, "referrals": 52, "completed": 40, "in_progress": 8, "awaiting_contact": 4},
    {"month": "May", "touchpoints": 648, "sessions": 39, "referrals": 59, "completed": 47, "in_progress": 8, "awaiting_contact": 4},
    {"month": "Jun", "touchpoints": 702, "sessions": 42, "referrals": 62, "completed": 49, "in_progress": 9, "awaiting_contact": 4},
]

PERIODS = {
    "30d": (1, "Latest demo month"),
    "90d": (3, "Latest 3 demo months"),
    "180d": (6, "All 6 demo months"),
}


def sum_field(rows: list[dict], field: str) -> int:
    return sum(row[field] for row in rows)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "dataset": "fictional aggregate demo"}


@app.get("/api/dashboard")
def get_dashboard(
    period: Literal["30d", "90d", "180d"] = Query(default="90d"),
) -> dict:
    month_count, period_label = PERIODS[period]
    selected = MONTHS[-month_count:]
    previous_month = MONTHS[-2]
    latest_month = MONTHS[-1]

    touchpoints = sum_field(selected, "touchpoints")
    sessions = sum_field(selected, "sessions")
    referrals = sum_field(selected, "referrals")
    completed = sum_field(selected, "completed")
    in_progress = sum_field(selected, "in_progress")
    awaiting_contact = sum_field(selected, "awaiting_contact")
    completion_rate = round((completed / referrals) * 100) if referrals else 0
    previous_rate = round((previous_month["completed"] / previous_month["referrals"]) * 100)
    latest_rate = round((latest_month["completed"] / latest_month["referrals"]) * 100)

    return {
        "demo": True,
        "period": period,
        "period_label": period_label,
        "kpis": {
            "touchpoints": touchpoints,
            "sessions": sessions,
            "referrals": referrals,
            "completed_referrals": completed,
            "completion_rate": completion_rate,
            "open_follow_ups": in_progress + awaiting_contact,
            "latest_month_touchpoint_change": round(
                ((latest_month["touchpoints"] - previous_month["touchpoints"]) / previous_month["touchpoints"]) * 100
            ),
            "latest_month_session_change": round(
                ((latest_month["sessions"] - previous_month["sessions"]) / previous_month["sessions"]) * 100
            ),
            "latest_month_completion_change": latest_rate - previous_rate,
        },
        "trend": [
            {
                "month": row["month"],
                "touchpoints": row["touchpoints"],
                "sessions": row["sessions"],
            }
            for row in selected
        ],
        "referral_pathway": {
            "completed": completed,
            "in_progress": in_progress,
            "awaiting_contact": awaiting_contact,
            "total": referrals,
        },
        "focus_areas": [
            {"title": "Consent and communication", "description": "Support young people to understand consent and express preferences."},
            {"title": "Pregnancy prevention", "description": "Offer age-appropriate information on pregnancy risk and contraception options."},
            {"title": "Confidential support", "description": "Provide nonjudgmental counseling and timely reproductive-health or substance-use referrals."},
        ],
    }
