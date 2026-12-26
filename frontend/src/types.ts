export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

export type AcademicYear = "1st Year" | "2nd Year" | "3rd Year" | "4th Year";

export const ACADEMIC_YEARS: AcademicYear[] = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
];

export const SUGGESTED_COURSES = [
  "B.Tech Computer Science",
  "B.Tech Electronics",
  "B.Tech Mechanical",
  "B.Sc Computer Science",
  "B.Sc Mathematics",
  "BCA",
  "MCA",
  "MBA",
  "BBA",
  "B.Com",
];

export interface Student {
  id: number;
  name: string;
  email: string;
  course: string;
  year: AcademicYear;
  phone: string;
  created_at: string;
  updated_at: string;
}

export interface StudentFormData {
  name: string;
  email: string;
  course: string;
  year: AcademicYear;
  phone: string;
}

export interface StudentFilters {
  search: string;
  course: string;
  year: string;
}
