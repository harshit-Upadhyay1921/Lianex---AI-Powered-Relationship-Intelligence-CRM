import requests as py_requests
from google.auth.transport import requests
from google.oauth2 import id_token
from django.conf import settings
from apps.users.models import User
from google.auth.exceptions import GoogleAuthError
from apps.integrations.models import GoogleAccount

class GoogleAuthService:

    @staticmethod
    def authenticate_google_user(id_token_value, access_token):
        payload = None
        try:
            payload = id_token.verify_oauth2_token(
                id_token_value,
                requests.Request(),
                settings.GOOGLE_CLIENT_ID,
            )
        except Exception:
            if access_token:
                resp = py_requests.get(
                    "https://www.googleapis.com/oauth2/v3/userinfo",
                    headers={"Authorization": f"Bearer {access_token}"},
                    timeout=10,
                )
                if resp.status_code == 200:
                    data = resp.json()
                    payload = {
                        "email": data.get("email"),
                        "sub": data.get("sub"),
                        "given_name": data.get("given_name", ""),
                        "family_name": data.get("family_name", ""),
                    }

        if not payload or not payload.get("email"):
            return None

        email = payload["email"]

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": email,
                "first_name": payload.get("given_name", ""),
                "last_name": payload.get("family_name", ""),
            },
        )
        GoogleAccount.objects.update_or_create(
            user=user,
            defaults={
                "google_id": payload.get("sub", f"google_{user.id}"),
                "access_token": access_token,
            },
        )

        return user