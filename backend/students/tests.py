from rest_framework.test import APITestCase
from rest_framework import status


class StudentApiTests(APITestCase):
    endpoint = "/api/students/"

    def setUp(self):
        self.student_data = {
            "name": "Asha Patil",
            "roll_no": "CS-101",
            "branch": "CSE",
            "marks": 86,
            "email": "asha@example.com",
        }

    def test_student_crud_flow(self):
        create_response = self.client.post(
            self.endpoint, self.student_data, format="json"
        )
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        student_id = create_response.data["id"]

        list_response = self.client.get(self.endpoint)
        self.assertEqual(list_response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_response.data), 1)

        detail_url = f"{self.endpoint}{student_id}/"
        self.assertEqual(
            self.client.get(detail_url).status_code, status.HTTP_200_OK
        )

        updated_data = {**self.student_data, "marks": 92}
        update_response = self.client.put(
            detail_url, updated_data, format="json"
        )
        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.assertEqual(update_response.data["marks"], 92)

        self.assertEqual(
            self.client.delete(detail_url).status_code,
            status.HTTP_204_NO_CONTENT,
        )
        self.assertEqual(self.client.get(self.endpoint).data, [])

    def test_marks_outside_range_are_rejected(self):
        invalid_data = {**self.student_data, "marks": 101}
        response = self.client.post(self.endpoint, invalid_data, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("marks", response.data)
