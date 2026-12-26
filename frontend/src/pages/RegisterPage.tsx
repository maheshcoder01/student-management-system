import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GraduationCap, Loader2, Lock, Mail, User, ArrowRight, BadgeCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api";

export default function RegisterPage() {
  const { register, isAuthenticated, isInitializing } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isInitializing) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (username.trim().length < 3) {
      errors.username = "Username must be at least 3 characters.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }
    if (password !== confirmPassword) {
      errors.confirm_password = "Passwords do not match.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        full_name: fullName.trim(),
        username: username.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirm_password: confirmPassword,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (Object.keys(err.fieldErrors).length > 0) {
          setFieldErrors(err.fieldErrors);
        } else {
          setGeneralError(err.message);
        }
      } else {
        setGeneralError("Registration failed. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand-panel">
          <div className="brand-logo">
            <div className="brand-icon">
              <GraduationCap size={24} />
            </div>
            <span>CampusTrack</span>
          </div>

          <div className="brand-hero">
            <h1>Create Your Staff Account</h1>
            <p>
              Register to manage student admissions, update records, and organize cohorts across
              departments and academic years.
            </p>
          </div>

          <div className="brand-features">
            <div className="brand-feature">
              <BadgeCheck size={18} />
              <span>Instant access to the Student Dashboard</span>
            </div>
            <div className="brand-feature">
              <BadgeCheck size={18} />
              <span>Secure password hashing &amp; token auth</span>
            </div>
            <div className="brand-feature">
              <BadgeCheck size={18} />
              <span>Built for modern college administration</span>
            </div>
          </div>

          <div className="brand-footer">
            Already registered? Use your username or email to sign in.
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-header">
            <h2>Register</h2>
            <p>Set up your account in under a minute.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {generalError && <div className="alert alert-error">{generalError}</div>}

            <div className="form-group">
              <label htmlFor="reg-fullname">Full Name (optional)</label>
              <div className="input-with-icon">
                <User size={16} className="input-icon" />
                <input
                  id="reg-fullname"
                  type="text"
                  placeholder="e.g. Mahesh Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-username">Username</label>
                <div className="input-with-icon">
                  <User size={16} className="input-icon" />
                  <input
                    id="reg-username"
                    type="text"
                    placeholder="e.g. mahesh01"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (fieldErrors.username) setFieldErrors({ ...fieldErrors, username: "" });
                    }}
                    className={fieldErrors.username ? "input-error" : ""}
                    autoComplete="username"
                  />
                </div>
                {fieldErrors.username && <span className="field-error">{fieldErrors.username}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-email">Email</label>
                <div className="input-with-icon">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="reg-email"
                    type="email"
                    placeholder="you@college.edu"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: "" });
                    }}
                    className={fieldErrors.email ? "input-error" : ""}
                    autoComplete="email"
                  />
                </div>
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="reg-password">Password</label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="reg-password"
                    type="password"
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: "" });
                    }}
                    className={fieldErrors.password ? "input-error" : ""}
                    autoComplete="new-password"
                  />
                </div>
                {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-confirm">Confirm Password</label>
                <div className="input-with-icon">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="reg-confirm"
                    type="password"
                    placeholder="Repeat password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirm_password) {
                        setFieldErrors({ ...fieldErrors, confirm_password: "" });
                      }
                    }}
                    className={fieldErrors.confirm_password ? "input-error" : ""}
                    autoComplete="new-password"
                  />
                </div>
                {fieldErrors.confirm_password && (
                  <span className="field-error">{fieldErrors.confirm_password}</span>
                )}
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
