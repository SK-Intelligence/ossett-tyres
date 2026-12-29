import contextlib
import io
import threading
import time
import unittest
from unittest.mock import patch

from server import (
    FitmentStore,
    UpstreamError,
    VDG_HOST,
    fitment_details,
    lookup_fitments,
    sanitize_vdg_response,
)


def axle(width=225, aspect=45, rim=17, load="91", speed="V", psi=35, description=None, run_flat=False):
    return {
        "Tyre": {
            "SizeDescription": description or f"{width}/{aspect}R{rim}",
            "SectionWidthMm": width,
            "AspectRatio": aspect,
            "RimDiameterInches": rim,
            "LoadIndex": load,
            "SpeedIndex": speed,
            "IsRunFlat": run_flat,
            "Pressure": {"TyrePressure": {"Bar": 2.4, "Psi": psi}},
        }
    }


def record(front, rear=None, standard=False):
    return {"IsStandardFitmentForVehicle": standard, "Front": front, "Rear": rear or front}


def reply(records=None, code=0, success=True):
    results = {} if records is None else {"TyreDetails": {"TyreDetailsList": records}}
    return {"ResponseInformation": {"StatusCode": code, "IsSuccessStatusCode": success}, "Results": results}


class SanitizeTests(unittest.TestCase):
    def test_standard_fitment_first_with_ratings_and_pressures(self):
        fitments = sanitize_vdg_response(
            reply([record(axle(225, 40, 18, "92", psi=32)), record(axle(), axle(psi=32), standard=True)])
        )["fitments"]
        self.assertEqual([item["front"] for item in fitments], ["225/45R17", "225/40R18"])
        self.assertEqual(
            fitments[0],
            {"front": "225/45R17", "rear": "225/45R17", "frontRating": "91V", "rearRating": "91V",
             "frontPsi": 35, "rearPsi": 32, "runFlat": False, "standard": True},
        )

    def test_retained_plate_and_no_results_give_no_sizes(self):
        self.assertEqual(sanitize_vdg_response(reply([record(axle())], code=21)), {"fitments": []})
        self.assertEqual(sanitize_vdg_response(reply(code=2, success=False)), {"fitments": []})

    def test_provider_errors_and_malformed_replies_raise(self):
        for payload in (reply(code=6, success=False), reply(code=7, success=False), reply(code=[1]), None, [], {}):
            with self.subTest(payload=payload), self.assertRaises(UpstreamError):
                sanitize_vdg_response(payload)

    def test_duplicates_merge_and_bad_records_are_skipped(self):
        bad = {"Front": {"Tyre": {"SectionWidthMm": "<b>", "AspectRatio": None}}, "Rear": None}
        fitments = sanitize_vdg_response(
            reply([None, bad, record(axle()), record(axle(), standard=True)])
        )["fitments"]
        self.assertEqual(len(fitments), 1)
        self.assertTrue(fitments[0]["standard"])

    def test_standard_record_wins_over_an_earlier_duplicate(self):
        fitments = sanitize_vdg_response(
            reply([record(axle(psi=30)), record(axle(psi=41), standard=True), record(axle(run_flat=True))])
        )["fitments"]
        self.assertEqual([(f["standard"], f["frontPsi"], f["runFlat"]) for f in fitments],
                         [(True, 41, False), (False, 35, True)])

    def test_unusable_rear_is_left_blank_and_decimals_are_accepted(self):
        item = record(axle(225, 45.0, 17.0), {"Tyre": None}, standard=True)
        fitment = sanitize_vdg_response(reply([item]))["fitments"][0]
        self.assertEqual((fitment["front"], fitment["rear"]), ("225/45R17", None))
        self.assertEqual(fitment_details([fitment])[0][1], "225/45R17 91V front; front 35 psi")

    def test_van_and_run_flat_tyres_are_marked(self):
        van = axle(215, 65, 16, "109/107", "T", description="215/65R16C", run_flat=True)
        fitment = sanitize_vdg_response(reply([record(van)]))["fitments"][0]
        self.assertEqual(fitment["frontRating"], "C 109/107T")
        self.assertTrue(fitment["runFlat"])
        self.assertTrue(fitment_details([fitment])[0][1].startswith("215/65R16C 109/107T;"))


class LookupTests(unittest.TestCase):
    def setUp(self):
        self.output = io.StringIO()
        for context in (patch("server.fitment_store", FitmentStore()), contextlib.redirect_stdout(self.output)):
            context.__enter__()
            self.addCleanup(context.__exit__, None, None, None)
        self.calls = []

    def requester(self, response):
        def request(*args):
            self.calls.append(args)
            if isinstance(response, Exception):
                raise response
            return response
        return request

    def test_reuses_result_the_same_day_only(self):
        request = self.requester((200, None, reply([record(axle())])))
        with patch("server._vdg_day", return_value=("a", "a")):
            first = lookup_fitments("AB12CDE", "k", request)
            self.assertEqual(lookup_fitments("AB12CDE", "k", request), first)
        self.assertEqual(len(self.calls), 1)
        self.assertEqual(self.calls[0][0], VDG_HOST)
        with patch("server._vdg_day", return_value=("a", "b")):
            lookup_fitments("AB12CDE", "k", request)
        self.assertEqual(len(self.calls), 2)

    def test_simultaneous_lookups_of_one_vehicle_are_paid_for_once(self):
        def slow(*args):
            self.calls.append(args)
            time.sleep(0.05)
            return 200, None, reply([record(axle())])

        threads = [threading.Thread(target=lookup_fitments, args=("AB12CDE", "k", slow)) for _ in range(6)]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join()
        self.assertEqual(len(self.calls), 1)

    def test_daily_limit_stops_paid_calls(self):
        request = self.requester((200, None, reply([record(axle())])))
        with patch.dict("os.environ", {"VDG_DAILY_LIMIT": "1"}):
            lookup_fitments("AB12CDE", "k", request)
            blocked = lookup_fitments("AA12CDE", "k", request)
        self.assertEqual(blocked, {"error": "temporarily_unavailable"})
        self.assertEqual(len(self.calls), 1)

    def test_refused_calls_do_not_use_the_limit_but_timeouts_do(self):
        good = self.requester((200, None, reply([record(axle())])))
        with patch.dict("os.environ", {"VDG_DAILY_LIMIT": "1"}):
            lookup_fitments("AB12CDE", "k", self.requester((401, None, reply(code=7, success=False))))
            self.assertIn("fitments", lookup_fitments("AB12CDE", "k", good))
        with patch("server.fitment_store", FitmentStore()), patch.dict("os.environ", {"VDG_DAILY_LIMIT": "1"}):
            lookup_fitments("AB12CDE", "k", self.requester(UpstreamError("timeout")))
            self.assertIn("error", lookup_fitments("AB12CDE", "k", good))

    def test_limit_resets_once_a_day_and_midnight_results_are_not_kept(self):
        store = FitmentStore()
        with patch("server._vdg_day", return_value=("mon", "mon")):
            self.assertTrue(store.reserve(1))
        with patch("server._vdg_day", return_value=("mon", "tue")):
            self.assertFalse(store.reserve(1))
            store.put("AB12CDE", {"fitments": []}, ("mon", "mon"))
            self.assertIsNone(store.get("AB12CDE"))
        with patch("server._vdg_day", return_value=("tue", "tue")):
            self.assertTrue(store.reserve(1))

    def test_failures_are_safe_uncached_and_do_not_log_secrets(self):
        for response in (UpstreamError("timeout"), (401, None, reply(code=7, success=False)), (200, None, None)):
            result = lookup_fitments("AB12CDE", "secret-key", self.requester(response))
            self.assertEqual(result, {"error": "temporarily_unavailable"})
        self.assertEqual(len(self.calls), 3)
        self.assertIn("code 7", self.output.getvalue())
        self.assertNotIn("secret-key", self.output.getvalue())
        self.assertNotIn("AB12CDE", self.output.getvalue())

    def test_email_details(self):
        fitments = sanitize_vdg_response(
            reply([record(axle(245, 40, 18, "93", "Y"), axle(275, 35, 18, "95", "Y"), standard=True), record(axle())])
        )["fitments"]
        self.assertEqual(fitment_details(fitments), [
            ["Standard factory tyres", "245/40R18 93Y front / 275/35R18 95Y rear; front 35 psi, rear 35 psi"],
            ["Optional factory tyres", "225/45R17 91V; front 35 psi, rear 35 psi"],
        ])


if __name__ == "__main__":
    unittest.main()
