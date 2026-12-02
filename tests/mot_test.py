import unittest
from unittest.mock import patch

from server import (
    ApiError,
    MOT_HOST,
    _mot_token,
    check_vehicle,
    lookup_mot,
    mot_details,
    normalise_check_payload,
    sanitize_mot_response,
)

MOT_ENV = {
    "DVLA_API_KEY": "dvla-key",
    "MOT_CLIENT_ID": "client",
    "MOT_CLIENT_SECRET": "secret",
    "MOT_API_KEY": "mot-key",
    "MOT_SCOPE": "https://tapi.dvsa.gov.uk/.default",
    "MOT_TOKEN_URL": "https://login.microsoftonline.com/tenant/oauth2/v2.0/token",
}

MOT_PAYLOAD = {
    "registration": "AB12CDE",
    "make": "FORD",
    "model": "FOCUS",
    "fuelType": "Petrol",
    "engineSize": "999",
    "firstUsedDate": "2020-03-01",
    "hasOutstandingRecall": "No",
    "vin": "MUST-NOT-LEAK",
    "motTests": [
        {
            "completedDate": "2025-03-01T10:00:00.000Z",
            "testResult": "PASSED",
            "expiryDate": "2026-02-28",
            "odometerValue": "41234",
            "odometerUnit": "MI",
            "motTestNumber": "123",
            "defects": [
                {"text": "Nearside Front Tyre worn close to legal limit", "type": "ADVISORY", "dangerous": False},
                {"text": "Brake pipe slightly corroded", "type": "ADVISORY", "dangerous": False},
            ],
        }
    ],
}


class MotTests(unittest.TestCase):
    def setUp(self):
        _mot_token.update({"value": "", "expires": 0.0})

    def test_sanitize_keeps_only_public_fields(self):
        mot = sanitize_mot_response(MOT_PAYLOAD)
        self.assertEqual(mot["model"], "FOCUS")
        self.assertEqual(mot["tests"][0]["date"], "2025-03-01")
        self.assertEqual(mot["tests"][0]["mileage"], "41234")
        self.assertEqual(len(mot["tests"][0]["defects"]), 2)
        self.assertNotIn("MUST-NOT-LEAK", repr(mot))
        self.assertNotIn("123", [mot["tests"][0].get("motTestNumber")])

    def test_details_include_model_and_tyre_notes_only(self):
        details = mot_details(sanitize_mot_response(MOT_PAYLOAD))
        self.assertIn(["Model", "FOCUS"], details)
        notes = [value for label, value in details if label == "MOT tyre note"]
        self.assertEqual(notes, ["Nearside Front Tyre worn close to legal limit"])

    def test_lookup_is_skipped_without_configuration(self):
        with patch.dict("os.environ", {}, clear=True):
            self.assertIsNone(lookup_mot("AB12CDE", requester=lambda *a: self.fail("no call expected")))

    def test_lookup_fetches_token_then_history(self):
        calls = []

        def requester(host, method, path, headers, body, limit):
            calls.append((host, method, path, headers))
            if host == "login.microsoftonline.com":
                return 200, None, {"access_token": "tok", "expires_in": 3600}
            return 200, None, MOT_PAYLOAD

        with patch.dict("os.environ", MOT_ENV, clear=True):
            mot = lookup_mot("AB12CDE", requester=requester)
            lookup_mot("AB12CDE", requester=requester)
        self.assertEqual(mot["model"], "FOCUS")
        self.assertEqual([c[0] for c in calls], ["login.microsoftonline.com", MOT_HOST, MOT_HOST])
        self.assertEqual(calls[1][3]["Authorization"], "Bearer tok")
        self.assertEqual(calls[1][3]["X-API-Key"], "mot-key")

    def test_lookup_failure_returns_none(self):
        with patch.dict("os.environ", MOT_ENV, clear=True):
            self.assertIsNone(lookup_mot("AB12CDE", requester=lambda *a: (401, None, {})))

    def test_check_payload_accepts_registration_only(self):
        self.assertEqual(normalise_check_payload({"registrationNumber": "ab12 cde"}), {"registrationNumber": "AB12CDE"})
        for bad in ({}, {"registrationNumber": "AB12CDE", "x": 1}, {"registrationNumber": "!!"}, {"registrationNumber": 5}):
            with self.assertRaises(ApiError):
                normalise_check_payload(bad)

    def test_check_vehicle_combines_dvla_status_and_mot(self):
        def requester(host, method, path, headers, body, limit):
            if host == "driver-vehicle-licensing.api.gov.uk":
                return 200, None, {"make": "FORD", "colour": "BLUE", "yearOfManufacture": 2020,
                                   "taxStatus": "Taxed", "taxDueDate": "2026-04-01",
                                   "motStatus": "Valid", "motExpiryDate": "2026-02-28", "markedForExport": False}
            if host == "login.microsoftonline.com":
                return 200, None, {"access_token": "tok"}
            return 200, None, MOT_PAYLOAD

        with patch.dict("os.environ", MOT_ENV, clear=True):
            result = check_vehicle({"registrationNumber": "AB12CDE"}, requester=requester)
        self.assertEqual(result["vehicle"]["taxStatus"], "Taxed")
        self.assertEqual(result["vehicle"]["markedForExport"], "No")
        self.assertEqual(result["mot"]["model"], "FOCUS")

    def test_check_vehicle_maps_unknown_registration(self):
        with patch.dict("os.environ", MOT_ENV, clear=True):
            with self.assertRaises(ApiError) as caught:
                check_vehicle({"registrationNumber": "AB12CDE"}, requester=lambda *a: (404, None, {}))
        self.assertEqual(caught.exception.status, 400)


if __name__ == "__main__":
    unittest.main()
