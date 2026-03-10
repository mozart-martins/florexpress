"""
CLI para onboarding manual de florists.

Usage:
    python manage.py create-shop --name "Rosas da Maria" --slug rosas-da-maria --email maria@email.com --password secret123
"""

import argparse
import sys

from app.database import SessionLocal
from app.models.shop import Shop
from app.auth.security import hash_password


def create_shop(name: str, slug: str, email: str, phone: str, password: str) -> None:
    db = SessionLocal()
    try:
        _assert_slug_is_available(slug, db)
        _assert_email_is_available(email, db)
        shop = Shop(
            name=name,
            slug=slug,
            email=email,
            phone=phone,
            hashed_password=hash_password(password),
        )
        db.add(shop)
        db.commit()
        print(f"✅ Loja '{name}' criada com sucesso! Slug: /{slug}")
    finally:
        db.close()


def _assert_slug_is_available(slug: str, db) -> None:
    if db.query(Shop).filter(Shop.slug == slug).first():
        print(f"❌ Slug '{slug}' já está em uso.")
        sys.exit(1)


def _assert_email_is_available(email: str, db) -> None:
    if db.query(Shop).filter(Shop.email == email).first():
        print(f"❌ E-mail '{email}' já está em uso.")
        sys.exit(1)


def _build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="FlorExpress — administração via CLI")
    subparsers = parser.add_subparsers(dest="command")

    create_parser = subparsers.add_parser("create-shop", help="Criar uma nova loja")
    create_parser.add_argument("--name", required=True)
    create_parser.add_argument("--slug", required=True)
    create_parser.add_argument("--email", required=True)
    create_parser.add_argument("--password", required=True)
    create_parser.add_argument("--phone", default="")

    return parser


if __name__ == "__main__":
    parser = _build_argument_parser()
    args = parser.parse_args()

    if args.command == "create-shop":
        create_shop(args.name, args.slug, args.email, args.phone, args.password)
    else:
        parser.print_help()
