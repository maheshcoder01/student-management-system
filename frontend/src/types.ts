export const BRANCHES = [
  "CSE",
  "IT",
  "E&TC",
  "Mechanical",
  "Civil",
  "MCA",
  "M.Sc",
] as const;

export type Branch = (typeof BRANCHES)[number];

export interface Student {
  id: number;
  name: string;
  roll_no: string;
  branch: Branch;
  marks: number;
  email: string;
  created_at: string;
}

export type StudentInput = Omit<Student, "id" | "created_at">;
