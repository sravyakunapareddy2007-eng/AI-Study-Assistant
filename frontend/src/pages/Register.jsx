import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaGraduationCap, FaLock, FaUser, FaEnvelope } from "react-icons/fa";

const Register = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please complete all requested inputs.");
      return;
    }
    
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Entered passwords do not match.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await register(username.trim(), email.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err);
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.page} className="page-transition">
      <div className="glass-card" style={styles.card}>
        <div style={styles.header}>
          <FaGraduationCap style={styles.logoIcon} />
          <h2 style={styles.logoTitle}>Create Account</h2>
          <p style={styles.subtitle}>Unlock your AI-powered study dashboard</p>
        </div>

        {error && <div style={styles.errorAlert}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <div style={styles.inputContainer}>
              <FaUser style={styles.inputIcon} />
              <input
                id="username"
                type="text"
                placeholder="Choose a username"
                className="form-input"
                style={styles.inputWithIcon}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div style={styles.inputContainer}>
              <FaEnvelope style={styles.inputIcon} />
              <input
                id="email"
                type="email"
                placeholder="student@university.edu"
                className="form-input"
                style={styles.inputWithIcon}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div style={styles.inputContainer}>
              <FaLock style={styles.inputIcon} />
              <input
                id="password"
                type="password"
                placeholder="Min. 6 characters"
                className="form-input"
                style={styles.inputWithIcon}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
            <div style={styles.inputContainer}>
              <FaLock style={styles.inputIcon} />
              <input
                id="confirmPassword"
                type="password"
                placeholder="Repeat password"
                className="form-input"
                style={styles.inputWithIcon}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${submitting ? "btn-disabled" : ""}`}
            style={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? "Creating Account..." : "Register Now"}
          </button>
        </form>

        <div style={styles.footer}>
          <span>Already have an account? </span>
          <Link to="/login" style={styles.loginLink}>Sign In</Link>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "100vh",
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "40px 32px",
    textAlign: "center",
  },
  header: {
    marginBottom: "24px",
  },
  logoIcon: {
    fontSize: "2.8rem",
    color: "var(--primary)",
    marginBottom: "8px",
  },
  logoTitle: {
    fontSize: "1.8rem",
    fontWeight: "800",
    color: "var(--text-main)",
    margin: 0,
  },
  subtitle: {
    fontSize: "0.88rem",
    color: "var(--text-muted)",
    marginTop: "6px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
  },
  inputContainer: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute",
    left: "16px",
    color: "var(--text-muted)",
    fontSize: "0.95rem",
    pointerEvents: "none",
  },
  inputWithIcon: {
    paddingLeft: "44px",
    width: "100%",
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
    marginTop: "12px",
  },
  errorAlert: {
    background: "rgba(255, 23, 68, 0.1)",
    border: "1px solid rgba(255, 23, 68, 0.3)",
    color: "var(--danger)",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "0.88rem",
    textAlign: "left",
    marginBottom: "16px",
    fontWeight: 500,
  },
  footer: {
    marginTop: "24px",
    fontSize: "0.9rem",
    color: "var(--text-muted)",
  },
  loginLink: {
    fontWeight: "700",
  }
};

export default Register;
