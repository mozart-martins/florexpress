from pydantic import BaseModel, EmailStr


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    name: str
    phone: str
    email: EmailStr
    password: str


class SignupResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    slug: str
