import { useEffect, useState, type FormEvent } from "react";

import { BRANCHES, type Student, type StudentInput } from "./types";

interface StudentFormProps {
  student: Student | null;
  saving: boolean;
  errorMessage: string;
  onCancel: () => void;
  onSubmit: (student: StudentInput) => Promise<void>;
}

type FormValues = {
  name: string;
  roll_no: string;
  branch: StudentInput["branch"];
  marks: string;
  email: string;
};

const emptyValues: FormValues = {
  name: "",
  roll_no: "",
  branch: "CSE",
  marks: "",
  email: "",
};

export default function StudentForm({
  student,
  saving,
  errorMessage,
  onCancel,
  onSubmit,
}: StudentFormProps) {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    setValues(
      student
        ? {
            name: student.name,
            roll_no: student.roll_no,
            branch: student.branch,
            marks: String(student.marks),
            email: student.email,
          }
        : emptyValues,
    );
    setValidationError("");
  }, [student]);

  function updateField<Field extends keyof FormValues>(
    field: Field,
    value: FormValues[Field],
  ) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const marks = Number(values.marks);

    if (!values.name.trim() || !values.roll_no.trim()) {
      setValidationError("Name and roll number are required.");
      return;
    }
    if (!Number.isInteger(marks) || marks < 0 || marks > 100) {
      setValidationError("Marks must be a whole number from 0 to 100.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setValidationError("Enter a valid email address.");
      return;
    }

    setValidationError("");
    await onSubmit({
      name: values.name.trim(),
      roll_no: values.roll_no.trim(),
      branch: values.branch,
      marks,
      email: values.email.trim(),
    });
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100";
  const labelClass = "block text-sm font-medium text-slate-700";

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onCancel();
      }}
    >
      <section
        aria-labelledby="student-form-title"
        aria-modal="true"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
        role="dialog"
      >
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
            Student record
          </p>
          <h2
            className="mt-1 text-2xl font-bold tracking-tight text-slate-900"
            id="student-form-title"
          >
            {student ? "Edit student" : "Add a student"}
          </h2>
        </div>

        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Full name
              <input
                autoFocus
                className={inputClass}
                maxLength={100}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="e.g. Asha Patil"
                required
                value={values.name}
              />
            </label>
            <label className={labelClass}>
              Roll number
              <input
                className={inputClass}
                maxLength={20}
                onChange={(event) => updateField("roll_no", event.target.value)}
                placeholder="e.g. CS-101"
                required
                value={values.roll_no}
              />
            </label>
            <label className={labelClass}>
              Branch
              <select
                className={inputClass}
                onChange={(event) =>
                  updateField(
                    "branch",
                    event.target.value as StudentInput["branch"],
                  )
                }
                value={values.branch}
              >
                {BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Marks (0–100)
              <input
                className={inputClass}
                max={100}
                min={0}
                onChange={(event) => updateField("marks", event.target.value)}
                placeholder="e.g. 86"
                required
                step={1}
                type="number"
                value={values.marks}
              />
            </label>
          </div>
          <label className={labelClass}>
            Email address
            <input
              className={inputClass}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="student@example.com"
              required
              type="email"
              value={values.email}
            />
          </label>

          {validationError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {validationError}
            </p>
          )}
          {errorMessage && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              disabled={saving}
              onClick={onCancel}
              type="button"
            >
              Cancel
            </button>
            <button
              className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving}
              type="submit"
            >
              {saving ? "Saving…" : student ? "Save changes" : "Add student"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
