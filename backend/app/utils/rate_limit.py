from collections import defaultdict
from datetime import datetime, timedelta, timezone

_signup_attempts: dict[str, list[datetime]] = defaultdict(list)

_MAX_ATTEMPTS = 5
_WINDOW = timedelta(hours=24)


def signup_attempt_allowed(ip: str) -> bool:
    _purge_expired_attempts(ip)
    return len(_signup_attempts[ip]) < _MAX_ATTEMPTS


def record_signup_attempt(ip: str) -> None:
    _signup_attempts[ip].append(datetime.now(tz=timezone.utc))


def _purge_expired_attempts(ip: str) -> None:
    cutoff = datetime.now(tz=timezone.utc) - _WINDOW
    _signup_attempts[ip] = [t for t in _signup_attempts[ip] if t > cutoff]
