
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai


# Find the backend folder and load its .env file.
BACKEND_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_DIR / ".env"

load_dotenv(ENV_FILE)

# Gemini model used for text generation.
GEMINI_MODEL = "gemini-3.8-flash"


def generate_ai_response(prompt: str) -> str:
    """
    Send a prompt to Gemini and return its text response.
    """

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        raise ValueError(
            "GEMINI_API_KEY is missing. Check your backend .env file."
        )

    if not prompt or not prompt.strip():
        raise ValueError("Prompt cannot be empty.")

    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt
    )

    if not response.text:
        raise RuntimeError("Gemini returned an empty response.")

    return response.text.strip()
