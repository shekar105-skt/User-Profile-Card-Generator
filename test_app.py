import unittest
import json
from app import app

class TestProfileGenerator(unittest.TestCase):
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True

    def test_health_check(self):
        response = self.app.get("/health")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["status"], "ok")

    def test_valid_profile_submission(self):
        payload = {
            "name": "john doe",
            "bio": "A passionate software developer.",
            "image_url": "https://example.com/avatar.png"
        }
        response = self.app.post(
            "/generate-profile",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        # Verify formatting: name title-cased
        self.assertEqual(data["name"], "John Doe")
        self.assertEqual(data["bio"], "A passionate software developer.")
        self.assertEqual(data["image_url"], "https://example.com/avatar.png")

    def test_missing_name(self):
        payload = {
            "name": "",
            "bio": "A passionate software developer.",
            "image_url": "https://example.com/avatar.png"
        }
        response = self.app.post(
            "/generate-profile",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data["error"], "Name is required.")

    def test_missing_bio(self):
        payload = {
            "name": "Jane",
            "bio": "",
            "image_url": "https://example.com/avatar.png"
        }
        response = self.app.post(
            "/generate-profile",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data["error"], "Bio is required.")

    def test_bio_too_long(self):
        payload = {
            "name": "Jane",
            "bio": "a" * 301,
            "image_url": "https://example.com/avatar.png"
        }
        response = self.app.post(
            "/generate-profile",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data["error"], "Bio must not exceed 300 characters.")

    def test_invalid_image_url(self):
        payload = {
            "name": "Jane",
            "bio": "Hello world",
            "image_url": "ftp://invalid-url"
        }
        response = self.app.post(
            "/generate-profile",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data["error"], "Invalid image URL.")

    def test_invalid_json(self):
        response = self.app.post(
            "/generate-profile",
            data="Not JSON",
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 400)
        data = json.loads(response.data)
        self.assertEqual(data["error"], "Request body must be valid JSON.")

    def test_optional_image_url_missing(self):
        payload = {
            "name": "Jane Doe",
            "bio": "A passionate developer."
        }
        response = self.app.post(
            "/generate-profile",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["name"], "Jane Doe")
        self.assertEqual(data["image_url"], "")

    def test_optional_image_url_empty_string(self):
        payload = {
            "name": "Jane Doe",
            "bio": "A passionate developer.",
            "image_url": "   "
        }
        response = self.app.post(
            "/generate-profile",
            data=json.dumps(payload),
            content_type="application/json"
        )
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertEqual(data["name"], "Jane Doe")
        self.assertEqual(data["image_url"], "")

if __name__ == "__main__":
    unittest.main()
