import copy
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from generate_demo_data import make_fixture
from build_report import summarize, validate, render


class ReportingTests(unittest.TestCase):
    def test_coverage_distinguishes_unrecorded_and_inapplicable(self):
        result = summarize(make_fixture())
        self.assertEqual((result["recorded_rows"], result["expected_reporting_rows"]), (10, 11))
        self.assertEqual((result["not_recorded_rows"], result["not_applicable_rows"]), (1, 1))

    def test_weighted_rate_and_zero_are_not_missing(self):
        data = make_fixture()
        rows = [r for r in data["rows"] if r["status"] == "recorded"]
        result = summarize(data)
        self.assertEqual((result["known_completed_jobs"], result["known_planned_jobs"]), (127, 141))
        self.assertAlmostEqual(result["completion_rate_on_recorded_rows"], 127 / 141)
        self.assertEqual(result["known_minutes_logged"], 464)
        self.assertEqual(sum(r["planned_jobs"] == 0 for r in rows), 1)
        self.assertEqual(result["rows_missing_duration"], 1)

    def test_zero_denominator_is_explicit(self):
        data = make_fixture()
        for row in data["rows"]:
            if row["status"] == "recorded":
                row.update(planned_jobs=0, completed_jobs=0, reviewed_jobs=0, issue_jobs=0)
        self.assertIsNone(summarize(data)["completion_rate_on_recorded_rows"])
        self.assertIn("Not defined (zero denominator)", render(data))

    def test_added_identity_field_and_false_provenance_rejected(self):
        data = make_fixture(); data["rows"][0]["student_id"] = "invented-test-marker"
        with self.assertRaises(ValueError): validate(data)
        data = make_fixture(); data["synthetic"] = False
        with self.assertRaises(ValueError): validate(data)

    def test_invalid_counts_duplicates_and_missingness_rejected(self):
        for change in ("negative", "boolean", "overcomplete", "duplicate", "null_as_zero"):
            data = make_fixture()
            if change == "negative": data["rows"][0]["planned_jobs"] = -1
            if change == "boolean": data["rows"][0]["completed_jobs"] = True
            if change == "overcomplete": data["rows"][0]["completed_jobs"] = 999
            if change == "duplicate": data["rows"][1] = copy.deepcopy(data["rows"][0])
            if change == "null_as_zero": data["rows"][4]["completed_jobs"] = 0
            with self.subTest(change=change), self.assertRaises(ValueError): validate(data)

    def test_determinism_and_no_remote_assets_or_input_ui_in_report(self):
        self.assertEqual(make_fixture(), make_fixture())
        page = render(make_fixture())
        for tag in ("script", "input", "form", "iframe", "img", "audio", "video", "object", "embed", "link"):
            self.assertNotIn("<" + tag, page)
        source_link = 'href="https://github.com/Zaliensen/classroom-workflows/tree/main/projects/classroom-data-reports"'
        self.assertIn(source_link, page)
        self.assertEqual(page.count("https://"), 1)
        self.assertIn("Entirely fictional demonstration", page)


if __name__ == "__main__":
    unittest.main()
