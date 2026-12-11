
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt

from app.models.database import get_db
from app.models.schemas import (
    RegisterRequest,
    LoginRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest
)
from app.models.user import User
from app.models.password_reset import PasswordResetOTP

from app.services.auth_service import (
    register_user,
    login_user,
    request_password_reset,
    reset_password
)

from app.utils.jwt import SECRET_KEY, ALGORITHM


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

security = HTTPBearer()


# -----------------------------
# Register
# -----------------------------

@router.post("/register")
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    return register_user(
        db,
        data.username,
        data.email,
        data.password
    )


# -----------------------------
# Login
# -----------------------------

@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    return login_user(
        db,
        data.email,
        data.password
    )


# -----------------------------
# Forgot Password - Send OTP
# -----------------------------

@router.post("/forgot-password")
def forgot_password(
    data: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    return request_password_reset(
        db,
        data.email
    )


# -----------------------------
# Reset Password - Verify OTP
# -----------------------------

@router.post("/reset-password")
def reset_user_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    return reset_password(
        db,
        data.email,
        data.otp,
        data.new_password
    )


# -----------------------------
# Current User Authentication
# -----------------------------

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        email = payload.get("sub")

        if email is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid Token"
            )

        user = db.query(User).filter(
            User.email == email
        ).first()

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User not found"
            )

        return user

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or Expired Token"
        )
