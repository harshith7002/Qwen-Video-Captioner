import os
from typing import List
from openai import AsyncOpenAI, APIError, APIConnectionError, AuthenticationError

class QwenServiceError(Exception):
    """Custom exception for Qwen API integration failures."""
    pass

class QwenService:
    def __init__(self):
        self.model = os.getenv("QWEN_MODEL", "qwen2.5-vl:3b")
        self.base_url = os.getenv("QWEN_BASE_URL", "http://localhost:11434/v1")
        self.api_key = os.getenv("QWEN_API_KEY", "")

        # Automatically set default placeholder key for local Ollama endpoints
        if not self.api_key and ("11434" in self.base_url or "localhost" in self.base_url or "127.0.0.1" in self.base_url):
            self.api_key = "ollama"

    def is_configured(self) -> bool:
        return bool(self.api_key and self.api_key.strip())

    async def generate_caption(self, frames_b64: List[str]) -> str:
        """
        Sends sampled video frames to Qwen Vision-Language model to generate a cohesive caption.
        """
        if not self.is_configured():
            raise QwenServiceError(
                "Qwen API key is not configured. Please add your QWEN_API_KEY to the .env file."
            )

        if not frames_b64:
            raise QwenServiceError("No video frames provided for captioning.")

        client = AsyncOpenAI(
            api_key=self.api_key,
            base_url=self.base_url,
            timeout=60.0
        )

        prompt_text = (
            "You are analyzing a sequence of representative frames sampled chronologically from a video.\n"
            "Describe what happens throughout this video in 2–4 natural, cohesive sentences.\n"
            "Focus on the main subject, key actions, interactions, setting, and meaningful changes over time.\n"
            "Do not describe each frame separately. Do not invent details that cannot be inferred from the visual evidence.\n"
            "If the visual evidence is unclear or insufficient, explicitly state your uncertainty."
        )

        content = [{"type": "text", "text": prompt_text}]

        for frame_b64 in frames_b64:
            content.append({
                "type": "image_url",
                "image_url": {
                    "url": frame_b64
                }
            })

        messages = [
            {
                "role": "user",
                "content": content
            }
        ]

        try:
            response = await client.chat.completions.create(
                model=self.model,
                messages=messages,
                max_tokens=500,
                temperature=0.4
            )

            if not response.choices or not response.choices[0].message.content:
                raise QwenServiceError("Received an empty response from Qwen model.")

            caption = response.choices[0].message.content.strip()
            return caption

        except AuthenticationError:
            raise QwenServiceError(
                f"Invalid API Key for Qwen provider ({self.base_url}). Please verify QWEN_API_KEY."
            )
        except APIConnectionError:
            raise QwenServiceError(
                f"Unable to reach Qwen API endpoint ({self.base_url}). Please check your internet connection or base URL."
            )
        except APIError as e:
            raise QwenServiceError(f"Qwen API error ({e.code or 'unknown'}): {e.message}")
        except Exception as e:
            raise QwenServiceError(f"Unexpected error communicating with Qwen model: {str(e)}")
