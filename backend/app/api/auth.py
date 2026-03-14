from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.auth import (
    LoginRequest,
    TokenResponse,
    SignupRequest,
    SignupResponse,
)
from app.services import auth_service
from app.utils.rate_limit import signup_attempt_allowed, record_signup_attempt

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    return auth_service.authenticate_shop(request, db)


@router.post(
    "/signup",
    response_model=SignupResponse,
    status_code=status.HTTP_201_CREATED,
)
def signup(
    body: SignupRequest, request: Request, db: Session = Depends(get_db)
):
    ip = request.client.host
    if not signup_attempt_allowed(ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Limite de cadastros atingido. Tente novamente amanhã.",
        )
    record_signup_attempt(ip)
    return auth_service.signup_shop(body, db)
