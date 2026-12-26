import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Create or update the default demo/admin user on every deploy."

    def handle(self, *args, **options):
        User = get_user_model()

        username = os.environ.get("DEFAULT_USER_USERNAME", "mahesh")
        email = os.environ.get("DEFAULT_USER_EMAIL", "mahesh@student.com").strip().lower()
        password = os.environ.get("DEFAULT_USER_PASSWORD", "Mahesh@123")

        user = User.objects.filter(username__iexact=username).first()
        if user is None:
            user = User.objects.filter(email__iexact=email).first()

        created = False
        if user is None:
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
            )
            created = True
        else:
            user.username = username
            user.email = email
            user.set_password(password)

        user.is_active = True
        user.is_staff = True
        user.is_superuser = True
        user.save()

        action = "Created" if created else "Updated"
        self.stdout.write(
            self.style.SUCCESS(
                f"{action} default superuser '{user.username}' ({user.email})."
            )
        )
