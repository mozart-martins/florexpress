"""
CLI para onboarding manual de florists.

Usage:
    python manage.py create-shop --name "Rosas da Maria" --slug rosas-da-maria --email maria@email.com --password 123456
    python manage.py update-shop --slug rosas-da-maria --name "Flores da Maria" --phone "(11) 99999-9999" --pix_key maria@pix.com
"""

import argparse
import sys

from app.database import SessionLocal
from app.models.shop import Shop
from app.auth.security import hash_password


def create_shop(name: str, slug: str, email: str, phone: str, password: str, pix_key: str | None) -> None:
    db = SessionLocal()
    try:
        _assert_slug_is_available(slug, db)
        shop = Shop(
            name=name,
            slug=slug,
            email=email,
            phone=phone,
            pix_key=pix_key,
            hashed_password=hash_password(password),
        )
        db.add(shop)
        db.commit()
        print(f"✅ Loja '{name}' criada com sucesso! Slug: /{slug}")
    finally:
        db.close()


def update_shop(slug: str, name: str | None, new_slug: str | None, phone: str | None, pix_key: str | None) -> None:
    db = SessionLocal()
    try:
        if new_slug:
            _assert_slug_is_available(new_slug, db)
        shop = db.query(Shop).filter(Shop.slug == slug).first()
        if not shop:
            print(f"❌ Loja com slug '{slug}' não encontrada.")
            sys.exit(1)
        if name:
            shop.name = name
        if new_slug:
            shop.slug = new_slug
        if phone is not None:
            shop.phone = phone
        if pix_key is not None:
            shop.pix_key = pix_key
        db.commit()
        print(f"✅ Loja '{shop.name}' atualizada com sucesso!")
    finally:
        db.close()


def _assert_slug_is_available(slug: str, db) -> None:
    if db.query(Shop).filter(Shop.slug == slug).first():
        print(f"❌ Slug '{slug}' já está em uso.")
        sys.exit(1)


def _build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="FlorExpress — administração via CLI")
    subparsers = parser.add_subparsers(dest="command")

    create_parser = subparsers.add_parser("create-shop", help="Criar uma nova loja")
    create_parser.add_argument("--name", required=True)
    create_parser.add_argument("--slug", required=True)
    create_parser.add_argument("--email", required=True)
    create_parser.add_argument("--password", required=True)
    create_parser.add_argument("--phone", required=True)
    create_parser.add_argument("--pix_key", default=None, help="Chave Pix da loja")

    update_parser = subparsers.add_parser("update-shop", help="Atualizar dados de uma loja")
    update_parser.add_argument("--slug", required=True, help="Slug da loja a ser atualizada")
    update_parser.add_argument("--name", default=None, help="Novo nome da loja")
    update_parser.add_argument("--phone", default=None, help="Novo telefone da loja")
    update_parser.add_argument("--new_slug", default=None, help="Novo slug da loja")
    update_parser.add_argument("--pix_key", default=None, help="Nova Chave Pix da loja")

    return parser


if __name__ == "__main__":
    parser = _build_argument_parser()
    args = parser.parse_args()

    if args.command == "create-shop":
        create_shop(args.name, args.slug, args.email, args.phone, args.password, args.pix_key)
    elif args.command == "update-shop":
        update_shop(args.slug, args.name, args.new_slug, args.phone, args.pix_key)
    else:
        parser.print_help()
