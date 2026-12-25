
import os
import smtplib
from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()


def send_reset_otp_email(receiver_email: str, otp: str):
    sender_email = os.getenv("SMTP_EMAIL")
    app_password = os.getenv("SMTP_APP_PASSWORD")
    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))

    if not sender_email or not app_password:
        raise ValueError("SMTP email configuration is missing.")

    message = EmailMessage()
    message["Subject"] = "DocuMind AI - Password Reset OTP"
    message["From"] = sender_email
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

Your DocuMind AI password reset OTP is: {otp}

This OTP expires in 10 minutes.

If you did not request this, please ignore this email.

Regards,
DocuMind AI Team
"""
    )

    with smtplib.SMTP(smtp_server, smtp_port) as server:
        server.starttls()
        server.login(sender_email, app_password)
        server.send_message(message)
