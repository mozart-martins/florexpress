from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.shop import Shop
from app.auth.security import verify_password, create_access_token
from app.schemas.auth import LoginRequest, TokenResponse


def authenticate_shop(request: LoginRequest, db: Session) -> TokenResponse:
    shop = _find_active_shop_by_email(request.email, db)
    _verify_credentials(request.password, shop.hashed_password)
    token = create_access_token(shop.id)
    return TokenResponse(access_token=token)


def _find_active_shop_by_email(email: str, db: Session) -> Shop:
    shop = db.query(Shop).filter(Shop.email == email, Shop.is_active == True).first()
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
