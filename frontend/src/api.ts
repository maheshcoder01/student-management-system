import type { Student, StudentInput } from "./types";

const API_URL = (import.meta as any).env?.VITE_API_URL || 'https://student-management-system-dqhd.onrender.com/api/students/'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const responseText = await response.text();
  let responseBody: unknown;
  if (responseText) {
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      responseBody = responseText;
    }
  }

  if (!response.ok) {
    let message = "Request failed";
    if (typeof responseBody === "string") {
      message = responseBody;
    } else if (responseBody && typeof responseBody === "object") {
      if (
        "detail" in responseBody &&
        typeof responseBody.detail === "string"
      ) {
        message = responseBody.detail;
      } else {
        message = Object.values(responseBody)
          .flatMap((value) =>
            Array.isArray(value) ? value.map(String) : [String(value)],
          )
          .join(" ");
      }
    }
    throw new Error(message);
  }

  return responseBody as T;
}

export function getStudents(): Promise<Student[]> {
  return request<Student[]>(API_URL);
}

export function createStudent(student: StudentInput): Promise<Student> {
  return request<Student>(API_URL, {
    method: "POST",
    body: JSON.stringify(student),
  });
}

export function updateStudent(
  id: number,
  student: StudentInput,
): Promise<Student> {
  return request<Student>(`${API_URL}${id}/`, {
    method: "PUT",
    body: JSON.stringify(student),
  });
}

export function deleteStudent(id: number): Promise<void> {
  return request<void>(`${API_URL}${id}/`, { method: "DELETE" });
}
