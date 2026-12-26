from django.conf import settings
from django.db.models import Q
from django.http import FileResponse, HttpResponse
from rest_framework import status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Student
from .serializers import LoginSerializer, RegisterSerializer, StudentSerializer, UserSerializer


class RegisterView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "token": token.key,
                "user": UserSerializer(user).data,
                "message": "Registration successful.",
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        token, _ = Token.objects.get_or_create(user=user)
        return Response(
            {
                "token": token.key,
                "user": UserSerializer(user).data,
                "message": "Login successful.",
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.auth:
            request.auth.delete()
        return Response({"message": "Logged out successfully."}, status=status.HTTP_200_OK)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"user": UserSerializer(request.user).data}, status=status.HTTP_200_OK)


class StudentViewSet(viewsets.ModelViewSet):
    serializer_class = StudentSerializer
    permission_classes = [IsAuthenticated]
    queryset = Student.objects.all()

    def get_queryset(self):
        qs = Student.objects.all()
        search = self.request.query_params.get("search", "").strip()
        course = self.request.query_params.get("course", "").strip()
        year = self.request.query_params.get("year", "").strip()

        if search:
            qs = qs.filter(Q(name__icontains=search) | Q(email__icontains=search))
        if course and course.lower() != "all":
            qs = qs.filter(course__iexact=course)
        if year and year.lower() != "all":
            qs = qs.filter(year__iexact=year)

        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


def serve_react_app(request):
    index_path = settings.FRONTEND_DIST_DIR / "index.html"
    if index_path.exists():
        return FileResponse(open(index_path, "rb"), content_type="text/html")
    return HttpResponse(
        "<!doctype html><html><head><title>Student Management System</title></head>"
        "<body style='font-family:sans-serif;padding:2rem;'>"
        "<h2>Frontend build not found</h2>"
        "<p>Run <code>cd frontend && npm run build</code> and restart the server.</p>"
        "</body></html>",
        content_type="text/html",
        status=200,
    )
