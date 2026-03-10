from datetime import datetime, timedelta, timezone

from jose import jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.shop import Shop


_ALGORITHM = "HS256"
_password_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


def hash_password(plain_password: str) -> str:
    return _password_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return _password_context.verify(plain_password, hashed_password)


def create_access_token(shop_id: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(minutes=settings.access_token_expire_minutes)
    payload = {"sub": shop_id, "exp": expiration}
    return jwt.encode(payload, settings.secret_key, algorithm=_ALGORITHM)


def decode_shop_id_from_token(token: str) -> str:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[_ALGORITHM])
        shop_id: str = payload.get("sub")
        if shop_id is None:
            raise ValueError("Token without subject")
        return shop_id
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido ou expirado.",
            headers={"WWW-Authenticate": "Bearer"},
        )


def get_current_shop(
    token: str = Depends(_oauth2_scheme),
    db: Session = Depends(get_db),
) -> Shop:
    shop_id = decode_shop_id_from_token(token)
    shop = db.query(Shop).filter(Shop.id == shop_id, Shop.is_active == True).first()
    if shop is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Loja não encontrada ou inativa.")
    return shop
