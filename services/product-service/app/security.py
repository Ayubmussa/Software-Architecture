"""Who is calling, and may they?

The gateway is the only caller. It proves itself with a shared key and tells us which signed-in user
the request is for. Anything without the key is refused, so these routes cannot be reached directly.
"""
import hmac
import os
from typing import NamedTuple

from fastapi import Header, HTTPException, status


def require_internal(x_internal_key: str | None = Header(default=None)) -> None:
    expected = os.getenv("INTERNAL_API_KEY", "")
    if not expected:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "INTERNAL_API_KEY is not configured")
    if not x_internal_key or not hmac.compare_digest(x_internal_key.encode(), expected.encode()):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Missing or wrong internal key")


class Actor(NamedTuple):
    id: str | None
    role: str | None

    @property
    def is_admin(self) -> bool:
        return self.role == "admin"


def get_actor(
    x_user_id: str | None = Header(default=None),
    x_user_role: str | None = Header(default=None),
) -> Actor:
    return Actor((x_user_id or "").strip()[:64] or None, (x_user_role or "").strip() or None)
