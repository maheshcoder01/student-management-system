import re
from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers
from .models import Student

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name")


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150, required=True)
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, min_length=6, required=True)
    confirm_password = serializers.CharField(write_only=True, required=False)
    full_name = serializers.CharField(max_length=150, required=False, allow_blank=True)

    def validate_username(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Username must be at least 3 characters long.")
        if not re.match(r"^[A-Za-z0-9_.+-]+$", cleaned):
            raise serializers.ValidationError(
                "Username may contain only letters, numbers, and _ . + - characters."
            )
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError("This username is already taken.")
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return cleaned

    def validate(self, attrs):
        confirm = attrs.get("confirm_password")
        if confirm is not None and attrs["password"] != confirm:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        full_name = validated_data.get("full_name", "").strip()
        first_name = ""
        last_name = ""
        if full_name:
            parts = full_name.split(" ", 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ""

        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
            first_name=first_name,
            last_name=last_name,
        )
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, required=True)

    def validate(self, attrs):
        identifier = (attrs.get("username") or attrs.get("email") or "").strip()
        password = attrs.get("password", "")

        if not identifier:
            raise serializers.ValidationError("Please enter your username or email.")

        user = authenticate(username=identifier, password=password)
        if user is None:
            matched_user = User.objects.filter(email__iexact=identifier).first()
            if matched_user is None:
                matched_user = User.objects.filter(username__iexact=identifier).first()
            if matched_user:
                user = authenticate(username=matched_user.username, password=password)

        if user is None:
            raise serializers.ValidationError("Invalid username/email or password.")
        if not user.is_active:
            raise serializers.ValidationError("This account has been disabled.")

        attrs["user"] = user
        return attrs


class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = (
            "id",
            "name",
            "email",
            "course",
            "year",
            "phone",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Student name must be at least 2 characters.")
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        qs = Student.objects.filter(email__iexact=cleaned)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A student with this email already exists.")
        return cleaned

    def validate_course(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Course name is required.")
        return cleaned

    def validate_phone(self, value):
        cleaned = value.strip()
        if not re.match(r"^[0-9+\-\s()]+$", cleaned):
            raise serializers.ValidationError(
                "Phone number can only contain digits, spaces, +, -, and parentheses."
            )
        digits = re.sub(r"\D", "", cleaned)
        if len(digits) < 7 or len(digits) > 15:
            raise serializers.ValidationError("Phone number must contain between 7 and 15 digits.")
        return cleaned
