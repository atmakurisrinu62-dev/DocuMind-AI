
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.user import User
from app.models.password_reset import PasswordResetOTP

from app.utils.jwt import create_access_token
from app.utils.password import hash_password, verify_password

from app.services.email_service import send_reset_otp_email


# -----------------------------
# Register User
# -----------------------------

def register_user(
    db: Session,
    username: str,
    email: str,
    password: str
):

    existing = db.query(User).filter(
        User.email == email
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already exists"
        )

    hashed = hash_password(password)

    user = User(
        username=username,
        email=email,
        password=hashed
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "message": "Registration successful"
    }


# -----------------------------
# Login User
# -----------------------------

def login_user(
    db: Session,
    email: str,
    password: str
):

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        password,
        user.password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    token = create_access_token({
        "sub": user.email
    })

    return {
        "message": "Login Success",
        "access_token": token,
        "token_type": "bearer"
    }


# -----------------------------
# Forgot Password - Request OTP
# -----------------------------

def request_password_reset(
    db: Session,
    email: str
):

    user = db.query(User).filter(
        User.email == email
    ).first()

    # Do not reveal whether an email is registered.
    generic_message = (
        "If an account exists for this email, "
        "a password reset OTP has been sent."
    )

    if not user:
        return {
            "message": generic_message
        }

    otp = f"{secrets.randbelow(1_000_000):06d}"

    otp_hash = hash_password(otp)

    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=10
    )

    # Remove previous OTPs for this user.
    db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id
    ).delete(synchronize_session=False)

    reset_record = PasswordResetOTP(
        user_id=user.id,
        otp_hash=otp_hash,
        expires_at=expires_at,
        attempts=0
    )

    db.add(reset_record)
    db.commit()

    try:
        send_reset_otp_email(
            user.email,
            otp
        )

    except Exception:
        db.query(PasswordResetOTP).filter(
            PasswordResetOTP.user_id == user.id
        ).delete(synchronize_session=False)

        db.commit()

        raise HTTPException(
            status_code=500,
            detail="Unable to send reset email. Please try again."
        )

    return {
        "message": generic_message
    }


# -----------------------------
# Reset Password - Verify OTP
# -----------------------------

def reset_password(
    db: Session,
    email: str,
    otp: str,
    new_password: str
):

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    reset_record = db.query(PasswordResetOTP).filter(
        PasswordResetOTP.user_id == user.id
    ).first()

    if not reset_record:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired OTP"
        )

    # Check OTP expiration.
    now = datetime.now(timezone.utc)
    expiry = reset_record.expires_at

    # Handle databases that return naive datetimes.
    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)

    if now > expiry:
        db.delete(reset_record)
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="OTP has expired. Request a new OTP."
        )

    # Maximum 5 attempts.
    if reset_record.attempts >= 5:
        db.delete(reset_record)
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Maximum OTP attempts exceeded. Request a new OTP."
        )

    # Verify OTP.
    if not verify_password(
        otp,
        reset_record.otp_hash
    ):
        reset_record.attempts += 1
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid OTP"
        )

    # Update password.
    user.password = hash_password(new_password)

    # Delete OTP after successful password reset.
    db.delete(reset_record)

    db.commit()

    return {
        "message": "Password reset successful. Please login with your new password."
    }
