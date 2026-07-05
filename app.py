"""
User Profile Card Generator — Backend
Flask REST API with a single POST /generate-profile endpoint.
"""

import re
import html
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
MAX_BIO_LENGTH = 300
URL_REGEX = re.compile(
    r"^https?://"                # http:// or https://
    r"(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+"  # domain
    r"[A-Za-z]{2,}"             # TLD
    r"(?:[/?#]\S*)?$",          # optional path / query / fragment
    re.IGNORECASE,
)
MAX_NAME_LENGTH = 100


def _validate_profile(data: dict) -> str | None:
    """Return an error message string if *data* is invalid, else None."""

    if not isinstance(data, dict):
        return "Request body must be a JSON object."

    # --- Name ---
    name = data.get("name")
    if not name or not isinstance(name, str) or not name.strip():
        return "Name is required."
    if len(name.strip()) > MAX_NAME_LENGTH:
        return f"Name must not exceed {MAX_NAME_LENGTH} characters."

    # --- Bio ---
    bio = data.get("bio")
    if not bio or not isinstance(bio, str) or not bio.strip():
        return "Bio is required."
    if len(bio.strip()) > MAX_BIO_LENGTH:
        return f"Bio must not exceed {MAX_BIO_LENGTH} characters."

    # --- Image URL ---
    image_url = data.get("image_url")
    if image_url is not None:
        if not isinstance(image_url, str):
            return "Image URL must be a string."
        val = image_url.strip()
        if val and not URL_REGEX.match(val):
            return "Invalid image URL."

    return None


@app.route("/generate-profile", methods=["POST"])
def generate_profile():
    """Validate and return formatted profile data."""

    # Ensure the request has JSON content
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    # Validate
    error = _validate_profile(data)
    if error:
        return jsonify({"error": error}), 400

    # Sanitize & format
    img = data.get("image_url")
    formatted = {
        "name": html.escape(data["name"].strip().title()),
        "bio": html.escape(data["bio"].strip()),
        "image_url": img.strip() if (img and isinstance(img, str)) else "",
    }

    return jsonify(formatted), 200


# Health-check (handy for quick testing)
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


if __name__ == "__main__":
    app.run(debug=True, port=5000)
