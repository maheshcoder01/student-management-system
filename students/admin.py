from django.contrib import admin
from .models import Student

admin.site.site_header = "CampusTrack Admin Panel"
admin.site.site_title = "CampusTrack Admin"
admin.site.index_title = "Student Management Administration"


@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "course", "year", "phone", "created_by", "created_at")
    list_display_links = ("name", "email")
    list_filter = ("course", "year", "created_at")
    search_fields = ("name", "email", "course", "phone")
    readonly_fields = ("created_at", "updated_at")
    ordering = ("-created_at",)
    list_per_page = 25

    fieldsets = (
        ("Student Information", {"fields": ("name", "email", "phone")}),
        ("Academic Details", {"fields": ("course", "year")}),
        ("Audit", {"fields": ("created_by", "created_at", "updated_at")}),
    )
