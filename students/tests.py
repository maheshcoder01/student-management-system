from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import Student


class StudentManagementAPITests(APITestCase):
    def setUp(self):
        self.register_url = reverse("auth-register")
        self.login_url = reverse("auth-login")
        self.logout_url = reverse("auth-logout")
        self.me_url = reverse("auth-me")
        self.students_url = "/api/students/"

        self.user_data = {
            "username": "teststaff",
            "email": "staff@college.edu",
            "password": "Password123!",
            "confirm_password": "Password123!",
            "full_name": "Test Staff",
        }

    def _register_and_auth(self):
        res = self.client.post(self.register_url, self.user_data, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        token = res.data["token"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        return token

    def test_root_serves_react_app(self):
        res = self.client.get("/")
        self.assertEqual(res.status_code, 200)
        self.assertIn("text/html", res["Content-Type"])

    def test_unauthenticated_cannot_access_students(self):
        res = self.client.get(self.students_url)
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_register_login_me_logout_flow(self):
        token = self._register_and_auth()

        me_res = self.client.get(self.me_url)
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["user"]["username"], "teststaff")

        logout_res = self.client.post(self.logout_url)
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        # Old token should no longer work
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {token}")
        self.assertEqual(self.client.get(self.me_url).status_code, status.HTTP_401_UNAUTHORIZED)

        # Login with username
        login_res = self.client.post(
            self.login_url,
            {"username": "teststaff", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertIn("token", login_res.data)

        # Login with email
        email_login_res = self.client.post(
            self.login_url,
            {"username": "staff@college.edu", "password": "Password123!"},
            format="json",
        )
        self.assertEqual(email_login_res.status_code, status.HTTP_200_OK)

    def test_student_crud_search_filter_validation(self):
        self._register_and_auth()

        # Validation error: invalid phone and email
        bad_res = self.client.post(
            self.students_url,
            {
                "name": "A",
                "email": "not-an-email",
                "course": "",
                "year": "1st Year",
                "phone": "abc",
            },
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Create two students
        s1_res = self.client.post(
            self.students_url,
            {
                "name": "Aarav Sharma",
                "email": "aarav@college.edu",
                "course": "B.Tech Computer Science",
                "year": "1st Year",
                "phone": "+91 9876543210",
            },
            format="json",
        )
        self.assertEqual(s1_res.status_code, status.HTTP_201_CREATED)
        s1_id = s1_res.data["id"]

        s2_res = self.client.post(
            self.students_url,
            {
                "name": "Priya Patel",
                "email": "priya@college.edu",
                "course": "MBA",
                "year": "2nd Year",
                "phone": "9123456780",
            },
            format="json",
        )
        self.assertEqual(s2_res.status_code, status.HTTP_201_CREATED)

        # Duplicate email rejected
        dup_res = self.client.post(
            self.students_url,
            {
                "name": "Aarav Clone",
                "email": "AARAV@college.edu",
                "course": "BCA",
                "year": "1st Year",
                "phone": "9998887776",
            },
            format="json",
        )
        self.assertEqual(dup_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Search by name / email
        search_res = self.client.get(f"{self.students_url}?search=priya")
        self.assertEqual(len(search_res.data), 1)
        self.assertEqual(search_res.data[0]["name"], "Priya Patel")

        # Filter by course
        course_res = self.client.get(f"{self.students_url}?course=MBA")
        self.assertEqual(len(course_res.data), 1)
        self.assertEqual(course_res.data[0]["email"], "priya@college.edu")

        # Filter by year
        year_res = self.client.get(f"{self.students_url}?year=1st%20Year")
        self.assertEqual(len(year_res.data), 1)
        self.assertEqual(year_res.data[0]["id"], s1_id)

        # Edit student
        edit_res = self.client.put(
            f"{self.students_url}{s1_id}/",
            {
                "name": "Aarav Verma",
                "email": "aarav@college.edu",
                "course": "B.Tech Computer Science",
                "year": "2nd Year",
                "phone": "+91 9876543210",
            },
            format="json",
        )
        self.assertEqual(edit_res.status_code, status.HTTP_200_OK)
        self.assertEqual(edit_res.data["name"], "Aarav Verma")
        self.assertEqual(edit_res.data["year"], "2nd Year")

        # Delete student
        del_res = self.client.delete(f"{self.students_url}{s1_id}/")
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Student.objects.count(), 1)
