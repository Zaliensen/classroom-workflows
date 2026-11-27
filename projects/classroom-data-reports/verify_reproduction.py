"""Run offline checks and reproduce the checked-in synthetic outputs from scratch."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
OUTPUTS = ("data/synthetic_operations.json", "report_summary.json", "report.html")


def main():
    environment = dict(os.environ, PYTHONDONTWRITEBYTECODE="1")
    subprocess.run(
        [sys.executable, "-B", "-m", "unittest", "discover", "-s", "tests", "-v"],
        cwd=ROOT, env=environment, check=True,
    )
    with tempfile.TemporaryDirectory(prefix="synthetic-report-check-") as temp:
        scratch = Path(temp)
        # No supplied dataset, report or history is copied into the fresh folder.
        for filename in ("generate_demo_data.py", "build_report.py"):
            shutil.copyfile(ROOT / filename, scratch / filename)
        for filename in ("generate_demo_data.py", "build_report.py"):
            subprocess.run(
                [sys.executable, "-B", filename], cwd=scratch,
                env=environment, check=True,
            )
        mismatches = [name for name in OUTPUTS if (scratch / name).read_bytes() != (ROOT / name).read_bytes()]
        if mismatches:
            raise SystemExit("Reproduction mismatch: " + ", ".join(mismatches))
        summary = json.loads((scratch / "report_summary.json").read_text(encoding="utf-8"))
    print("PASS: six unit tests and fresh byte-for-byte reproduction of all three outputs.")
    print(json.dumps({
        "completed_jobs": summary["known_completed_jobs"],
        "planned_jobs": summary["known_planned_jobs"],
        "recorded_rows": summary["recorded_rows"],
        "applicable_rows": summary["expected_reporting_rows"],
        "known_minutes": summary["known_minutes_logged"],
        "rows_missing_duration": summary["rows_missing_duration"],
    }, sort_keys=True))


if __name__ == "__main__":
    main()
