import { useCallback, useEffect, useMemo, useState } from "react";

import { createStudent, deleteStudent, getStudents, updateStudent } from "./api";
import StudentForm from "./StudentForm";
import { BRANCHES, type Student, type StudentInput } from "./types";

function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All branches");
  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setStudents(await getStudents());
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load students.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(query) ||
        student.roll_no.toLowerCase().includes(query);
      const matchesBranch =
        branchFilter === "All branches" || student.branch === branchFilter;
      return matchesSearch && matchesBranch;
    });
  }, [students, search, branchFilter]);

  const averageMarks =
    students.length === 0
      ? "—"
      : (
          students.reduce((total, student) => total + student.marks, 0) /
          students.length
        ).toFixed(1);

  function openAddForm() {
    setEditingStudent(null);
    setError("");
    setFormOpen(true);
  }

  function openEditForm(student: Student) {
    setEditingStudent(student);
    setError("");
    setFormOpen(true);
  }

  async function saveStudent(student: StudentInput) {
    setSaving(true);
    setError("");
    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, student);
      } else {
        await createStudent(student);
      }
      setFormOpen(false);
      setEditingStudent(null);
      await loadStudents();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save this student.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function removeStudent(student: Student) {
    if (!window.confirm(`Delete the record for ${student.name}?`)) return;

    setError("");
    try {
      await deleteStudent(student.id);
      setStudents((current) =>
        current.filter((item) => item.id !== student.id),
      );
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this student.",
      );
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-5 sm:px-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-md shadow-indigo-200">
            S
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight sm:text-xl">
              Student Management System
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              A clear view of your student records
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <article className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total students
                </p>
                <p className="mt-3 text-3xl font-bold tracking-tight">
                  {loading ? "…" : students.length}
                </p>
              </div>
              <span className="rounded-xl bg-indigo-50 px-3 py-2 text-lg text-indigo-600">
                #
              </span>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Student records in your database
            </p>
          </article>
          <article className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Average marks
                </p>
                <p className="mt-3 text-3xl font-bold tracking-tight">
                  {loading ? "…" : averageMarks}
                  {!loading && students.length > 0 && (
                    <span className="ml-1 text-base font-medium text-slate-400">
                      / 100
                    </span>
                  )}
                </p>
              </div>
              <span className="rounded-xl bg-emerald-50 px-3 py-2 text-lg text-emerald-600">
                %
              </span>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Average score across all students
            </p>
          </article>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                Student directory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Search, filter, and manage student records.
              </p>
            </div>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-100"
              onClick={openAddForm}
              type="button"
            >
              <span aria-hidden="true" className="text-lg leading-none">
                +
              </span>
              Add Student
            </button>
          </div>

          <div className="flex flex-col gap-3 p-5 sm:flex-row sm:p-6">
            <label className="relative block flex-1">
              <span className="sr-only">Search by name or roll number</span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              >
                ⌕
              </span>
              <input
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or roll number"
                type="search"
                value={search}
              />
            </label>
            <label>
              <span className="sr-only">Filter by branch</span>
              <select
                aria-label="Filter by branch"
                className="w-full min-w-44 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100 sm:w-auto"
                onChange={(event) => setBranchFilter(event.target.value)}
                value={branchFilter}
              >
                <option>All branches</option>
                {BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && (
            <div
              className="mx-5 mb-4 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:mx-6 sm:flex-row sm:items-center sm:justify-between"
              role="alert"
            >
              <span>
                {error.includes("Failed to fetch")
                  ? "Could not reach the backend. Start Django on http://127.0.0.1:8000 and try again."
                  : error}
              </span>
              <button
                className="self-start font-semibold underline underline-offset-2 sm:self-auto"
                onClick={() => void loadStudents()}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Name</th>
                  <th className="px-6 py-3.5 font-semibold">Roll No</th>
                  <th className="px-6 py-3.5 font-semibold">Branch</th>
                  <th className="px-6 py-3.5 font-semibold">Marks</th>
                  <th className="px-6 py-3.5 font-semibold">Email</th>
                  <th className="px-6 py-3.5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      className="px-6 py-14 text-center text-slate-500"
                      colSpan={6}
                    >
                      <span className="inline-flex items-center gap-3">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
                        Loading student records…
                      </span>
                    </td>
                  </tr>
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td className="px-6 py-14 text-center" colSpan={6}>
                      <p className="font-semibold text-slate-700">
                        {students.length === 0
                          ? "No students yet"
                          : "No matching students"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {students.length === 0
                          ? "Add a student to get started."
                          : "Try another search or branch filter."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr
                      className="transition hover:bg-slate-50/80"
                      key={student.id}
                    >
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {student.name}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-600">
                        {student.roll_no}
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                          {student.branch}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">
                        {student.marks}
                        <span className="text-slate-400"> / 100</span>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {student.email}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            aria-label={`Edit ${student.name}`}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50"
                            onClick={() => openEditForm(student)}
                            type="button"
                          >
                            Edit
                          </button>
                          <button
                            aria-label={`Delete ${student.name}`}
                            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                            onClick={() => void removeStudent(student)}
                            type="button"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && students.length > 0 && (
            <div className="border-t border-slate-100 px-6 py-3.5 text-xs text-slate-500">
              Showing {filteredStudents.length} of {students.length} students
            </div>
          )}
        </section>
      </div>

      {formOpen && (
        <StudentForm
          errorMessage={error}
          key={editingStudent?.id ?? "new-student"}
          onCancel={() => {
            setFormOpen(false);
            setEditingStudent(null);
          }}
          onSubmit={saveStudent}
          saving={saving}
          student={editingStudent}
        />
      )}
    </main>
  );
}

export default App;
