from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
# from fastapi.staticfiles import StaticFiles

from app.models.database import Base, engine
from app.models.password_reset import PasswordResetOTP

from app.routes.upload import router as upload_router
from app.routes.chat import router as chat_router
from app.routes.auth import router as auth_router
from app.routes.documents import router as documents_router

from app.routes.auth import get_current_user
# from fastapi.responses import FileResponse

# Import models
from app.models.document import Document
from app.models.user import User


app = FastAPI(
    title="DocuTrust API",
    version="1.0.0"
)


# Create tables
Base.metadata.create_all(bind=engine)


# -----------------------------
# CORS
# -----------------------------

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",

        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# -----------------------------
# Routers
# -----------------------------

app.include_router(upload_router)

app.include_router(chat_router)

app.include_router(auth_router)

app.include_router(documents_router)


# -----------------------------
# Home
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "DocuTrust Running"
    }


# -----------------------------
# Profile
# -----------------------------

@app.get("/profile")
def profile(
    user=Depends(get_current_user)
):

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email
    }

