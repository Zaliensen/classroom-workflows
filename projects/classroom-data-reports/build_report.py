"""Validate the fixed synthetic fixture and build a local operational report."""
import html
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
WORKSTREAMS = {"device_setup", "materials_preparation", "report_review"}
MEASURES = {"planned_jobs", "completed_jobs", "reviewed_jobs", "issue_jobs", "minutes_logged"}
ROW_KEYS = {"period", "workstream", "status"} | MEASURES
TOP_KEYS = {"schema_version", "synthetic", "provenance", "unit", "rows"}
PROVENANCE = "Invented by deterministic arithmetic for this portfolio; no real records read, sampled, transformed or fitted."


def validate(data):
    if set(data) != TOP_KEYS or data["synthetic"] is not True or data["schema_version"] != 1:
        raise ValueError("Only the exact synthetic demonstration schema is accepted")
    if data["provenance"] != PROVENANCE or data["unit"] != "fictional operational jobs, never learners":
        raise ValueError("Synthetic provenance/unit declaration differs from this demonstration")
    if not isinstance(data["rows"], list) or len(data["rows"]) != 12:
        raise ValueError("Expected twelve fictional workflow rows")
    seen = set()
    for row in data["rows"]:
        if not isinstance(row, dict) or set(row) != ROW_KEYS:
            raise ValueError("Unexpected fields: do not add identities, comments or source records")
        key = (row["period"], row["workstream"])
        if row["period"] not in {"P01", "P02", "P03", "P04"} or row["workstream"] not in WORKSTREAMS or key in seen:
            raise ValueError("Invalid or duplicate fictional period/workstream")
        seen.add(key)
        if row["status"] not in {"recorded", "not_recorded", "not_applicable"}:
            raise ValueError("Unknown reporting status")
        if row["status"] != "recorded":
            if any(row[m] is not None for m in MEASURES):
                raise ValueError("Unrecorded/inapplicable measures must be null, not zero")
            continue
        for field in MEASURES:
            value = row[field]
            if field == "minutes_logged" and value is None:
                continue
            if type(value) is not int or value < 0:
                raise ValueError("Recorded counts must be nonnegative integers; booleans are not counts")
        if row["completed_jobs"] > row["planned_jobs"] or row["reviewed_jobs"] > row["completed_jobs"] or row["issue_jobs"] > row["planned_jobs"]:
            raise ValueError("Workflow count relationships are inconsistent")
    return data


def summarize(data):
    validate(data)
    rows = data["rows"]
    recorded = [r for r in rows if r["status"] == "recorded"]
    eligible = [r for r in rows if r["status"] != "not_applicable"]
    planned = sum(r["planned_jobs"] for r in recorded)
    completed = sum(r["completed_jobs"] for r in recorded)
    return {
        "synthetic": True,
        "recorded_rows": len(recorded),
        "expected_reporting_rows": len(eligible),
        "not_recorded_rows": sum(r["status"] == "not_recorded" for r in rows),
        "not_applicable_rows": sum(r["status"] == "not_applicable" for r in rows),
        "reporting_coverage": len(recorded) / len(eligible) if eligible else None,
        "known_planned_jobs": planned,
        "known_completed_jobs": completed,
        "completion_rate_on_recorded_rows": completed / planned if planned else None,
        "rows_missing_duration": sum(r["minutes_logged"] is None for r in recorded),
        "known_minutes_logged": sum(r["minutes_logged"] for r in recorded if r["minutes_logged"] is not None),
    }


def render(data):
    totals = summarize(data)
    rate = totals["completion_rate_on_recorded_rows"]
    rate_text = "Not defined (zero denominator)" if rate is None else f"{rate:.1%}"
    body_rows = []
    for r in data["rows"]:
        values = [r["period"], r["workstream"].replace("_", " "), r["status"].replace("_", " "), *[r[k] for k in ("planned_jobs", "completed_jobs", "reviewed_jobs", "issue_jobs", "minutes_logged")]]
        body_rows.append("<tr>" + "".join("<td>" + ("Not recorded" if v is None and r["status"] != "not_applicable" else "Not applicable" if v is None else html.escape(str(v))) + "</td>" for v in values) + "</tr>")
    return '''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Synthetic classroom workflow report</title><style>body{font:17px/1.5 system-ui,sans-serif;max-width:1100px;margin:2rem auto;padding:0 1rem;color:#182a35;background:#f6f8fa}h1{line-height:1.15}.notice{border-left:5px solid #245e76;background:#e8f2f6;padding:1rem}.stats{display:flex;gap:1rem;flex-wrap:wrap}.stat{background:white;border:1px solid #cad5dc;padding:1rem;flex:1;min-width:180px}.stat strong{display:block;font-size:1.65rem}.table-wrap{overflow:auto}table{border-collapse:collapse;background:white;width:100%}caption{text-align:left;padding:.7rem 0;font-weight:600}th,td{border:1px solid #cad5dc;text-align:left;padding:.55rem}th{background:#e8eef2}a{color:#135571}small{font-size:.9rem}</style>
<h1>Classroom workflow report</h1><p class="notice"><strong>Entirely fictional demonstration.</strong> Every count was invented from scratch. No student, school or staff records were read. These are operational jobs, not learner performance. Periods P01–P04 do not represent real dates.</p>
<div class="stats"><div class="stat">Known completed / planned jobs<strong>''' + f'{totals["known_completed_jobs"]} / {totals["known_planned_jobs"]}' + '''</strong>Recorded rows only</div><div class="stat">Completion rate<strong>''' + rate_text + '''</strong>Ratio of totals; missing rows excluded</div><div class="stat">Reporting coverage<strong>''' + f'{totals["recorded_rows"]} / {totals["expected_reporting_rows"]}' + '''</strong>Applicable rows with recorded counts</div></div>
<h2>Read the gaps before the rate</h2><p>One applicable row is not recorded; one row is not applicable. A recorded zero means known none and remains in coverage. One recorded row lacks duration; known minutes therefore do not estimate total effort. Do not compare people or infer learning outcomes from these metrics.</p>
<div class="table-wrap"><table><caption>Invented operational work by artificial period and workstream</caption><thead><tr>''' + ''.join('<th scope="col">'+h+'</th>' for h in ['Period','Workstream','Status','Planned','Completed','Reviewed','Issue jobs','Minutes']) + '</tr></thead><tbody>' + ''.join(body_rows) + '''</tbody></table></div>
<h2>Definitions and limits</h2><p>A job is an invented unit of preparation/reporting work. Reviewed jobs are a subset of completed jobs. Issue jobs may overlap completed jobs and must not be added to completion counts. This sample has no demographic or disability groups, small-cell student summaries, free-text comments, IEP fields or learner IDs.</p><p>The schema rejects extra fields but cannot certify that any future input is safe or synthetic. Do not substitute real records. This is a synthetic portfolio demonstration, not legal approval or a student decision tool.</p><p>See <a href="README.md">README</a>, <a href="DATA_DICTIONARY.md">data dictionary</a> and <a href="PRIVACY.md">privacy boundaries</a>.</p><p><a href="https://github.com/Zaliensen/classroom-workflows/tree/main/projects/classroom-data-reports">View the generator, invented fixture and tests</a>.</p></html>'''


if __name__ == "__main__":
    data = json.loads((ROOT / "data/synthetic_operations.json").read_text(encoding="utf-8"))
    (ROOT / "report.html").write_bytes(render(data).encode("utf-8"))
    (ROOT / "report_summary.json").write_bytes((json.dumps(summarize(data), indent=2) + "\n").encode("utf-8"))
    print("Built report from the fixed synthetic fixture; no external requests or student records.")
