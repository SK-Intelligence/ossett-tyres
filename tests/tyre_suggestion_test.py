import json
import unittest
from unittest.mock import patch

from server import GEMINI_HOST, _tyre_suggestion_cache, lookup_vehicle, suggest_tyre_sizes

FACTS = {"make": "VOLKSWAGEN", "model": "GOLF", "year": 2015, "engine": "1395", "fuel": "PETROL"}


def gemini_reply(fitments):
    return 200, None, {"candidates": [{"content": {"parts": [{"text": json.dumps({"fitments": fitments})}]}}]}


class TyreSuggestionTests(unittest.TestCase):
    def setUp(self):
        _tyre_suggestion_cache.clear()

    def test_disabled_without_key_or_model(self):
        with patch.dict("os.environ", {}, clear=True):
            self.assertEqual(suggest_tyre_sizes(FACTS, requester=lambda *a: self.fail("no call")), [])
        with patch.dict("os.environ", {"GEMINI_API_KEY": "k"}, clear=True):
            self.assertEqual(suggest_tyre_sizes({**FACTS, "model": None}, requester=lambda *a: self.fail("no call")), [])

    def test_validates_sizes_and_caches(self):
        calls = []

        def requester(host, method, path, headers, body, limit):
            calls.append((host, path, headers, json.loads(body)))
            return gemini_reply([
                {"front": "205/55 R16", "likelihood": "HIGH"},
                {"front": "225/45R17", "rear": "225/45R17", "likelihood": "certain"},
                {"front": "not a tyre"},
                {"front": "225/40R18", "rear": "255/35R18"},
                {"front": "205/55R16"},
            ])

        with patch.dict("os.environ", {"GEMINI_API_KEY": "k"}, clear=True):
            first = suggest_tyre_sizes(FACTS, requester=requester)
            second = suggest_tyre_sizes(FACTS, requester=requester)
        self.assertEqual(first, [
            {"front": "205/55R16", "rear": "205/55R16", "likelihood": "high"},
            {"front": "225/45R17", "rear": "225/45R17", "likelihood": "medium"},
            {"front": "225/40R18", "rear": "255/35R18", "likelihood": "medium"},
        ])
        self.assertEqual(second, first)
        self.assertEqual(len(calls), 1)
        host, path, headers, body = calls[0]
        self.assertEqual(host, GEMINI_HOST)
        self.assertEqual(path, "/v1beta/models/gemini-flash-latest:generateContent")
        self.assertEqual(headers["x-goog-api-key"], "k")
        self.assertIn("GOLF", body["contents"][0]["parts"][0]["text"])

    def test_bad_model_name_and_bad_replies_are_ignored(self):
        with patch.dict("os.environ", {"GEMINI_API_KEY": "k", "GEMINI_MODEL": "../evil"}, clear=True):
            self.assertEqual(suggest_tyre_sizes(FACTS, requester=lambda *a: self.fail("no call")), [])
        for reply in [(429, None, {}), (200, None, {"candidates": []}), (200, None, {"candidates": [{"content": {"parts": [{"text": "nope"}]}}]})]:
            _tyre_suggestion_cache.clear()
            with patch.dict("os.environ", {"GEMINI_API_KEY": "k"}, clear=True):
                self.assertEqual(suggest_tyre_sizes(FACTS, requester=lambda *a, r=reply: r), [])

    def test_openai_compatible_provider_such_as_hugging_face(self):
        calls = []

        def requester(host, method, path, headers, body, limit):
            calls.append((host, path, headers, json.loads(body)))
            text = 'Sure! ```json\n{"fitments":[{"front":"195/65R15"},{"front":"205/55R16"}]}\n```'
            return 200, None, {"choices": [{"message": {"content": text}}]}

        env = {"LLM_BASE_URL": "https://router.huggingface.co/v1", "LLM_API_KEY": "hf_x",
               "LLM_MODEL": "meta-llama/Llama-3.3-70B-Instruct", "GEMINI_API_KEY": "ignored"}
        with patch.dict("os.environ", env, clear=True):
            result = suggest_tyre_sizes(FACTS, requester=requester)
        self.assertEqual([pair["front"] for pair in result], ["195/65R15", "205/55R16"])
        host, path, headers, body = calls[0]
        self.assertEqual((host, path), ("router.huggingface.co", "/v1/chat/completions"))
        self.assertEqual(headers["Authorization"], "Bearer hf_x")
        self.assertEqual(body["model"], "meta-llama/Llama-3.3-70B-Instruct")

    def test_insecure_base_url_is_rejected(self):
        env = {"LLM_BASE_URL": "http://example.com/v1", "LLM_MODEL": "m"}
        with patch.dict("os.environ", env, clear=True):
            self.assertEqual(suggest_tyre_sizes(FACTS, requester=lambda *a: self.fail("no call")), [])

    def test_failures_are_not_cached(self):
        replies = iter([(503, None, {}), gemini_reply([{"front": "205/55R16"}])])
        with patch.dict("os.environ", {"GEMINI_API_KEY": "k"}, clear=True):
            self.assertEqual(suggest_tyre_sizes(FACTS, requester=lambda *a: next(replies)), [])
            self.assertEqual(len(suggest_tyre_sizes(FACTS, requester=lambda *a: next(replies))), 1)

    def test_lookup_uses_suggestions_when_no_fitment_data(self):
        def requester(host, method, path, headers, body, limit):
            if host == "driver-vehicle-licensing.api.gov.uk":
                return 200, None, {"make": "VOLKSWAGEN", "colour": "GREY", "yearOfManufacture": 2015,
                                   "engineCapacity": 1395, "fuelType": "PETROL"}
            if host == "login.microsoftonline.com":
                return 200, None, {"access_token": "tok"}
            if host == "history.mot.api.gov.uk":
                return 200, None, {"model": "GOLF", "motTests": []}
            return gemini_reply([{"front": "205/55R16", "likelihood": "high"}])

        env = {
            "DVLA_API_KEY": "d", "GEMINI_API_KEY": "k",
            "MOT_CLIENT_ID": "c", "MOT_CLIENT_SECRET": "s", "MOT_API_KEY": "m",
            "MOT_SCOPE": "https://tapi.dvsa.gov.uk/.default",
            "MOT_TOKEN_URL": "https://login.microsoftonline.com/t/oauth2/v2.0/token",
        }
        with patch.dict("os.environ", env, clear=True):
            result = lookup_vehicle({"registrationNumber": "AB12CDE", "customerName": "A", "customerPhone": "07000000000"}, requester=requester)
        self.assertEqual(result["tyres"], {"fitments": [{"front": "205/55R16", "rear": "205/55R16", "likelihood": "high"}]})
        self.assertIn(["AI tyre size estimate (confirm)", "205/55R16 (likely)"], result["details"])


if __name__ == "__main__":
    unittest.main()
