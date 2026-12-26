from django.contrib import admin
from django.urls import include, path, re_path
from students.views import serve_react_app

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("students.urls")),
    # Catch-all route for React SPA (/, /login, /register, /dashboard, etc.)
    re_path(r"^(?!api/|admin/|static/).*$", serve_react_app, name="react-app"),
]
