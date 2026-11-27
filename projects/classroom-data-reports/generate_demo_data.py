"""Create invented aggregate workflow counts. Reads no source or student records."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WORKSTREAMS = ("device_setup", "materials_preparation", "report_review")


def make_fixture():
    rows = []
    for period in range(1, 5):
        for index, workstream in enumerate(WORKSTREAMS):
            planned = 8 + period * 2 + index * 3
            completed = planned - ((period + index) % 4)
            row = {
                "period": f"P{period:02}",
                "workstream": workstream,
                "status": "recorded",
                "planned_jobs": planned,
                "completed_jobs": completed,
                "reviewed_jobs": max(0, completed - 2),
                "issue_jobs": (period + index) % 3,
                "minutes_logged": completed * (3 + index),
            }
            if period == 2 and index == 1:
                row.update(status="not_recorded", **{k: None for k in row if k.endswith("_jobs") or k == "minutes_logged"})
            if period == 3 and index == 2:
                row.update(status="not_applicable", **{k: None for k in row if k.endswith("_jobs") or k == "minutes_logged"})
            if period == 4 and index == 0:
                row.update(planned_jobs=0, completed_jobs=0, reviewed_jobs=0, issue_jobs=0, minutes_logged=0)
            if period == 1 and index == 2:
                row["minutes_logged"] = None
            rows.append(row)
    return {
        "schema_version": 1,
        "synthetic": True,
        "provenance": "Invented by deterministic arithmetic for this portfolio; no real records read, sampled, transformed or fitted.",
        "unit": "fictional operational jobs, never learners",
        "rows": rows,
    }


if __name__ == "__main__":
    target = ROOT / "data" / "synthetic_operations.json"
    target.parent.mkdir(exist_ok=True)
    target.write_bytes((json.dumps(make_fixture(), indent=2) + "\n").encode("utf-8"))
    print("Generated 12 wholly invented workflow rows; read no input records.")
