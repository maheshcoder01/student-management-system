import React, { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GraduationCap, Loader2, Lock, User, ArrowRight, ShieldCheck, Users, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../api";

export default function LoginPage() {
  const { login, isAuthenticated, isInitializing } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Please enter your username/email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(username.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Unable to sign in. Please try again.");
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
            <h1>Student Management System</h1>
            <p>
              A unified college portal to enroll students, track courses and academic years, and
              manage records securely from one dashboard.
            </p>
          </div>

          <div className="brand-features">
            <div className="brand-feature">
              <ShieldCheck size={18} />
              <span>Protected with Token Authentication</span>
            </div>
            <div className="brand-feature">
              <Users size={18} />
              <span>Complete Add, Edit &amp; Delete Records</span>
            </div>
            <div className="brand-feature">
              <Search size={18} />
              <span>Instant Search, Course &amp; Year Filters</span>
            </div>
          </div>

          <div className="brand-footer">
            Django Admin is available separately at <code>/admin</code>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-header">
            <h2>Welcome back</h2>
            <p>Sign in to access your student dashboard.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-group">
              <label htmlFor="login-username">Username or Email</label>
              <div className="input-with-icon">
                <User size={16} className="input-icon" />
                <input
                  id="login-username"
                  type="text"
                  placeholder="Enter your username or email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="input-with-icon">
                <Lock size={16} className="input-icon" />
                <input
                  id="login-password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link to="/register">Create an account</Link>
          </p>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <a href="/admin/" className="btn btn-secondary btn-full admin-login-link">
            <ShieldCheck size={16} />
            <span>Admin Login</span>
          </a>
        </div>
      </div>
    </div>
  );
}
