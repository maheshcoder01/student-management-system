from django.contrib import admin

from .models import Student


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("name", "roll_no", "branch", "marks", "email", "created_at")
    list_filter = ("branch",)
    search_fields = ("name", "roll_no", "email")
