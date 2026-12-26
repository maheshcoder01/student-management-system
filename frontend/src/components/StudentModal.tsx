import React, { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import {
  ACADEMIC_YEARS,
  AcademicYear,
  SUGGESTED_COURSES,
  Student,
  StudentFormData,
} from "../types";
import { ApiError } from "../api";

interface StudentModalProps {
  isOpen: boolean;
  editingStudent: Student | null;
  onClose: () => void;
  onSubmit: (data: StudentFormData) => Promise<void>;
}

const INITIAL_FORM: StudentFormData = {
  name: "",
  email: "",
  course: "",
  year: "1st Year",
  phone: "",
};

export default function StudentModal({
  isOpen,
  editingStudent,
  onClose,
  onSubmit,
}: StudentModalProps) {
  const [form, setForm] = useState<StudentFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (editingStudent) {
        setForm({
          name: editingStudent.name,
          email: editingStudent.email,
          course: editingStudent.course,
          year: editingStudent.year,
          phone: editingStudent.phone,
        });
      } else {
        setForm(INITIAL_FORM);
      }
      setErrors({});
      setGeneralError("");
    }
  }, [isOpen, editingStudent]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      nextErrors.name = "Please enter the student's full name (min 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (form.course.trim().length < 2) {
      nextErrors.course = "Please enter or select a course.";
    }
    const digits = form.phone.replace(/\D/g, "");
    if (!/^[0-9+\-\s()]+$/.test(form.phone.trim()) || digits.length < 7 || digits.length > 15) {
      nextErrors.phone = "Enter a valid phone number (7–15 digits).";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        course: form.course.trim(),
        year: form.year,
        phone: form.phone.trim(),
      });
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setErrors(err.fieldErrors);
        } else {
          setGeneralError(err.message);
        }
      } else {
        setGeneralError("Failed to save student. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{editingStudent ? "Edit Student" : "Add New Student"}</h2>
            <p className="modal-subtitle">
              {editingStudent
                ? "Update the student's academic and contact details."
                : "Enter the details below to enroll a new student."}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          {generalError && <div className="alert alert-error">{generalError}</div>}

          <div className="form-group">
            <label htmlFor="student-name">Full Name</label>
            <input
              id="student-name"
              type="text"
              placeholder="e.g. Aarav Sharma"
              value={form.name}
              onChange={(e) => {
                setForm({ ...form, name: e.target.value });
                if (errors.name) setErrors({ ...errors, name: "" });
              }}
              className={errors.name ? "input-error" : ""}
              autoFocus
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="student-email">Email Address</label>
            <input
              id="student-email"
              type="email"
              placeholder="e.g. aarav@college.edu"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: "" });
              }}
              className={errors.email ? "input-error" : ""}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="student-course">Course</label>
              <input
                id="student-course"
                type="text"
                list="course-suggestions"
                placeholder="e.g. B.Tech Computer Science"
                value={form.course}
                onChange={(e) => {
                  setForm({ ...form, course: e.target.value });
                  if (errors.course) setErrors({ ...errors, course: "" });
                }}
                className={errors.course ? "input-error" : ""}
              />
              <datalist id="course-suggestions">
                {SUGGESTED_COURSES.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              {errors.course && <span className="field-error">{errors.course}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="student-year">Year</label>
              <select
                id="student-year"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value as AcademicYear })}
                className={errors.year ? "input-error" : ""}
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              {errors.year && <span className="field-error">{errors.year}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="student-phone">Phone Number</label>
            <input
              id="student-phone"
              type="tel"
              placeholder="e.g. +91 9876543210"
              value={form.phone}
              onChange={(e) => {
                setForm({ ...form, phone: e.target.value });
                if (errors.phone) setErrors({ ...errors, phone: "" });
              }}
              className={errors.phone ? "input-error" : ""}
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spin" />}
              {editingStudent ? "Save Changes" : "Add Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
