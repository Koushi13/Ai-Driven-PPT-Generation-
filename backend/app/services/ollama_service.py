"""Lightweight Ollama HTTP client helpers."""

import json
from collections.abc import AsyncIterator
from typing import Any

import httpx

from app.config import settings


def _chat_url() -> str:
    return f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat"


def _build_messages(system_prompt: str, user_prompt: str) -> list[dict[str, str]]:
    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]


def _build_payload(
    *,
    model: str,
    system_prompt: str,
    user_prompt: str,
    temperature: float,
    stream: bool,
    response_format: str | dict[str, Any] | None = None,
) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "model": model,
        "messages": _build_messages(system_prompt, user_prompt),
        "stream": stream,
        "options": {"temperature": temperature},
    }
    if response_format is not None:
        payload["format"] = response_format
    return payload


def chat_completion(
    *,
    model: str,
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.7,
    response_format: str | dict[str, Any] | None = None,
    timeout: float | None = None,
) -> str:
    resolved_timeout = timeout or getattr(settings, "LLM_CALL_TIMEOUT_SECONDS", 35.0)
    payload = _build_payload(
        model=model,
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        temperature=temperature,
        stream=False,
        response_format=response_format,
    )

    with httpx.Client(timeout=resolved_timeout) as client:
        response = client.post(_chat_url(), json=payload)
        response.raise_for_status()

    data = response.json()
    message = data.get("message") if isinstance(data, dict) else None
    content = message.get("content") if isinstance(message, dict) else None
    if not isinstance(content, str):
        raise ValueError("Invalid Ollama response: missing message content")
    return content


async def stream_chat_completion(
    *,
    model: str,
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.7,
    timeout: float | None = None,
) -> AsyncIterator[str]:
    resolved_timeout = timeout or getattr(settings, "LLM_STREAM_TIMEOUT_SECONDS", 120.0)
    payload = _build_payload(
        model=model,
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        temperature=temperature,
        stream=True,
    )

    async with httpx.AsyncClient(timeout=resolved_timeout) as client:
        async with client.stream("POST", _chat_url(), json=payload) as response:
            response.raise_for_status()
            async for line in response.aiter_lines():
                if not line:
                    continue
                try:
                    chunk = json.loads(line)
                except json.JSONDecodeError:
                    continue

                if isinstance(chunk, dict) and chunk.get("error"):
                    raise RuntimeError(str(chunk["error"]))

                message = chunk.get("message") if isinstance(chunk, dict) else None
                content = message.get("content") if isinstance(message, dict) else None
                if isinstance(content, str) and content:
                    yield content
