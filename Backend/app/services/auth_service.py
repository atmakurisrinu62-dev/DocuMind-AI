from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models.user import User
from app.utils.jwt import create_access_token
from app.utils.password import hash_password, verify_password


def register_user(db: Session, username: str, email: str, password: str):

    existing = db.query(User).filter(User.email == email).first()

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

    return {"message": "Registration successful"}


def login_user(db: Session, email: str, password: str):

    user = db.query(User).filter(User.email == email).first()

    if not user or not verify_password(password, user.password):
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