import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  LogOut,
  Plus,
  Search,
  Pencil,
  Trash2,
  Users,
  BookOpen,
  Calendar,
  Award,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  Mail,
} from "lucide-react";
import { ApiError, studentApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { ACADEMIC_YEARS, Student, StudentFormData } from "../types";
import StudentModal from "../components/StudentModal";
import ConfirmDialog from "../components/ConfirmDialog";

interface ToastState {
  type: "success" | "error";
  message: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getYearBadgeClass(year: string): string {
  switch (year) {
    case "1st Year":
      return "badge badge-blue";
    case "2nd Year":
      return "badge badge-green";
    case "3rd Year":
      return "badge badge-amber";
    case "4th Year":
      return "badge badge-purple";
    default:
      return "badge";
  }
}

export default function DashboardPage() {
  const { user, logout, forceLogout } = useAuth();
  const navigate = useNavigate();

  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Debounce search query slightly for smooth API calls
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchAllSummary = useCallback(async () => {
    try {
      const data = await studentApi.list();
      setAllStudents(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        forceLogout();
        navigate("/login", { replace: true });
      }
    }
  }, [forceLogout, navigate]);

  const fetchFilteredStudents = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await studentApi.list({
        search: debouncedSearch,
        course: courseFilter,
        year: yearFilter,
      });
      setStudents(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        forceLogout();
        navigate("/login", { replace: true });
        return;
      }
      setLoadError(err instanceof Error ? err.message : "Failed to load students.");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, courseFilter, yearFilter, forceLogout, navigate]);

  useEffect(() => {
    fetchAllSummary();
  }, [fetchAllSummary]);

  useEffect(() => {
    fetchFilteredStudents();
  }, [fetchFilteredStudents]);

  const availableCourses = useMemo(() => {
    const set = new Set<string>();
    allStudents.forEach((s) => {
      if (s.course.trim()) set.add(s.course.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [allStudents]);

  const stats = useMemo(() => {
    const total = allStudents.length;
    const courses = new Set(allStudents.map((s) => s.course.trim().toLowerCase())).size;
    const firstYear = allStudents.filter((s) => s.year === "1st Year").length;
    const finalYear = allStudents.filter((s) => s.year === "4th Year").length;
    return { total, courses, firstYear, finalYear };
  }, [allStudents]);

  const hasActiveFilters =
    search.trim() !== "" || courseFilter !== "all" || yearFilter !== "all";

  const handleResetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCourseFilter("all");
    setYearFilter("all");
  };

  const handleOpenAdd = () => {
    setEditingStudent(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (student: Student) => {
    setEditingStudent(student);
    setModalOpen(true);
  };

  const handleSaveStudent = async (data: StudentFormData) => {
    if (editingStudent) {
      await studentApi.update(editingStudent.id, data);
      showToast("success", `Updated ${data.name}'s record.`);
    } else {
      await studentApi.create(data);
      showToast("success", `Added ${data.name} to the directory.`);
    }
    await Promise.all([fetchAllSummary(), fetchFilteredStudents()]);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentApi.remove(deleteTarget.id);
      showToast("success", `Removed ${deleteTarget.name} from the directory.`);
      setDeleteTarget(null);
      await Promise.all([fetchAllSummary(), fetchFilteredStudents()]);
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to delete student.");
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const displayName = user?.first_name
    ? `${user.first_name}${user.last_name ? ` ${user.last_name}` : ""}`
    : user?.username || "User";

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-brand">
            <div className="brand-icon brand-icon-sm">
              <GraduationCap size={20} />
            </div>
            <div>
              <span className="topbar-title">CampusTrack</span>
              <span className="topbar-subtitle">Student Management System</span>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="user-chip">
              <div className="avatar avatar-sm">{getInitials(displayName)}</div>
              <div className="user-chip-info">
                <span className="user-chip-name">{displayName}</span>
                <span className="user-chip-role">{user?.email}</span>
              </div>
            </div>
            <button type="button" className="btn btn-outline-danger" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        {toast && (
          <div className={`toast toast-${toast.type}`} role="status">
            {toast.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{toast.message}</span>
          </div>
        )}

        <section className="page-header">
          <div>
            <h1>Student Directory</h1>
            <p>Manage enrollments, search student profiles, and filter by course or year.</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
            <Plus size={18} />
            <span>Add Student</span>
          </button>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon stat-blue">
              <Users size={20} />
            </div>
            <div>
              <p className="stat-label">Total Students</p>
              <p className="stat-value">{stats.total}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-indigo">
              <BookOpen size={20} />
            </div>
            <div>
              <p className="stat-label">Active Courses</p>
              <p className="stat-value">{stats.courses}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-green">
              <Calendar size={20} />
            </div>
            <div>
              <p className="stat-label">1st Year</p>
              <p className="stat-value">{stats.firstYear}</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-purple">
              <Award size={20} />
            </div>
            <div>
              <p className="stat-label">4th Year</p>
              <p className="stat-value">{stats.finalYear}</p>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search by student name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search students"
              />
            </div>

            <div className="filter-group">
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                aria-label="Filter by course"
              >
                <option value="all">All Courses</option>
                {availableCourses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>

              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                aria-label="Filter by year"
              >
                <option value="all">All Years</option>
                {ACADEMIC_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn-secondary btn-compact"
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={14} />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {loadError && (
            <div className="alert alert-error table-alert">
              <AlertCircle size={16} />
              <span>{loadError}</span>
            </div>
          )}

          {loading ? (
            <div className="table-state">
              <Loader2 size={24} className="spin" />
              <p>Loading students...</p>
            </div>
          ) : students.length === 0 ? (
            <div className="table-state empty-state">
              <div className="empty-icon">
                <GraduationCap size={32} />
              </div>
              <h3>{hasActiveFilters ? "No matching students found" : "No students added yet"}</h3>
              <p>
                {hasActiveFilters
                  ? "Try adjusting your search query or clearing the selected filters."
                  : "Click \"Add Student\" to enroll your first student record."}
              </p>
              {hasActiveFilters ? (
                <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                  Clear Filters
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
                  <Plus size={16} />
                  Add Student
                </button>
              )}
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Course</th>
                    <th>Year</th>
                    <th>Phone</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>
                        <div className="student-cell">
                          <div className="avatar">{getInitials(student.name)}</div>
                          <div>
                            <div className="student-name">{student.name}</div>
                            <div className="student-email">
                              <Mail size={12} />
                              <span>{student.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="course-pill">{student.course}</span>
                      </td>
                      <td>
                        <span className={getYearBadgeClass(student.year)}>{student.year}</span>
                      </td>
                      <td>
                        <div className="phone-cell">
                          <Phone size={13} />
                          <span>{student.phone}</span>
                        </div>
                      </td>
                      <td className="text-right">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="action-btn action-edit"
                            onClick={() => handleOpenEdit(student)}
                            title={`Edit ${student.name}`}
                          >
                            <Pencil size={14} />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            className="action-btn action-delete"
                            onClick={() => setDeleteTarget(student)}
                            title={`Delete ${student.name}`}
                          >
                            <Trash2 size={14} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && students.length > 0 && (
            <div className="table-footer">
              Showing <strong>{students.length}</strong>{" "}
              {students.length === 1 ? "student" : "students"}
              {hasActiveFilters && allStudents.length !== students.length
                ? ` (filtered from ${allStudents.length} total)`
                : ""}
            </div>
          )}
        </section>
      </main>

      <StudentModal
        isOpen={modalOpen}
        editingStudent={editingStudent}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveStudent}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={`Are you sure you want to delete ${deleteTarget?.name ?? "this student"}? This action cannot be undone.`}
        confirmLabel="Delete Student"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
