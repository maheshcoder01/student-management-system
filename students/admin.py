from django.contrib import admin
from .models import Student


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "course", "year", "phone", "created_by", "created_at")
    list_filter = ("course", "year")
    search_fields = ("name", "email", "course", "phone")
    ordering = ("-created_at",)
