import re
import unicodedata

from sqlalchemy.orm import Session

from app.models.shop import Shop


def generate_slug(name: str) -> str:
    normalized = unicodedata.normalize("NFKD", name)
    ascii_only = normalized.encode("ascii", "ignore").decode("ascii")
    lowercased = ascii_only.lower()
    hyphenated = lowercased.replace(" ", "-")
    cleaned = re.sub(r"[^a-z0-9-]", "", hyphenated)
    return re.sub(r"-{2,}", "-", cleaned).strip("-")


def ensure_unique_slug(base_slug: str, db: Session) -> str:
    if not _slug_exists(base_slug, db):
        return base_slug

    counter = 1
    while True:
        candidate = f"{base_slug}-{counter}"
        if not _slug_exists(candidate, db):
            return candidate
        counter += 1


def _slug_exists(slug: str, db: Session) -> bool:
    return db.query(Shop).filter(Shop.slug == slug).first() is not None
