from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Student(models.Model):
    class Branch(models.TextChoices):
        CSE = "CSE", "CSE"
        IT = "IT", "IT"
        ETC = "E&TC", "E&TC"
        MECHANICAL = "Mechanical", "Mechanical"
        CIVIL = "Civil", "Civil"
        MCA = "MCA", "MCA"
        MSC = "M.Sc", "M.Sc"

    name = models.CharField(max_length=100)
    roll_no = models.CharField(max_length=20, unique=True)
    branch = models.CharField(max_length=50, choices=Branch.choices)
    marks = models.IntegerField(
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )
    email = models.EmailField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.roll_no})"
