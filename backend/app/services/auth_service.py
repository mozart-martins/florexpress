from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.shop import Shop
from app.auth.security import (
    verify_password,
    hash_password,
    create_access_token,
)
from app.schemas.auth import (
    LoginRequest,
    TokenResponse,
    SignupRequest,
    SignupResponse,
)
from app.utils.slug import generate_slug, ensure_unique_slug
from app.services.category_service import create_default_categories


def authenticate_shop(request: LoginRequest, db: Session) -> TokenResponse:
    shop = _find_active_shop_by_email(request.email, db)
    _verify_credentials(request.password, shop.hashed_password)
    token = create_access_token(shop.id)
    return TokenResponse(access_token=token)


def signup_shop(request: SignupRequest, db: Session) -> SignupResponse:
    _assert_email_is_available(request.email, db)
    slug = ensure_unique_slug(generate_slug(request.name), db)
    shop = _build_shop(request, slug)
    db.add(shop)
    db.commit()
    db.refresh(shop)
    create_default_categories(shop.id, db)
    token = create_access_token(shop.id)
    return SignupResponse(access_token=token, slug=shop.slug)


def _build_shop(request: SignupRequest, slug: str) -> Shop:
    return Shop(
        name=request.name.title(),
        slug=slug,
        email=request.email,
        phone=request.phone,
        hashed_password=hash_password(request.password),
    )


def _assert_email_is_available(email: str, db: Session) -> None:
    if db.query(Shop).filter(Shop.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este e-mail já está cadastrado.",
        )


def _find_active_shop_by_email(email: str, db: Session) -> Shop:
    shop = (
        db.query(Shop)
        .filter(Shop.email == email, Shop.is_active.is_(True))
        .first()
    )
    if shop is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha inválidos.",
        )
    return shop


def _verify_credentials(plain_password: str, hashed_password: str) -> None:
    if not verify_password(plain_password, hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="E-mail ou senha inválidos.",
        )
