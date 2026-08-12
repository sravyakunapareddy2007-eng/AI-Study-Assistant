import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaGraduationCap, FaLock, FaUser } from "react-icons/fa";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError("Please supply both credentials.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await login(username, password);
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
          <h2 style={styles.logoTitle}>Study AI</h2>
          <p style={styles.subtitle}>Log in to access your study materials</p>
        </div>

        {error && <div style={styles.errorAlert}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username or Email</label>
            <div style={styles.inputContainer}>
              <FaUser style={styles.inputIcon} />
              <input
                id="username"
                type="text"
                placeholder="Enter username or email"
                className="form-input"
                style={styles.inputWithIcon}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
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
                placeholder="••••••••"
                className="form-input"
                style={styles.inputWithIcon}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
              />
            </div>
          </div>

          <div style={styles.optionsRow}>
            <Link to="/forgot-password" style={styles.forgotLink}>Forgot Password?</Link>
          </div>

          <button
            type="submit"
            className={`btn btn-primary ${submitting ? "btn-disabled" : ""}`}
            style={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? "Authenticating..." : "Sign In"}
          </button>
        </form>

        <div style={styles.footer}>
          <span>Don't have an account? </span>
          <Link to="/register" style={styles.registerLink}>Register here</Link>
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
    marginBottom: "28px",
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
  optionsRow: {
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "20px",
  },
  forgotLink: {
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "var(--text-muted)",
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
  },
  errorAlert: {
    background: "rgba(255, 23, 68, 0.1)",
    border: "1px solid rgba(255, 23, 68, 0.3)",
    color: "var(--danger)",
    padding: "12px",
    borderRadius: "8px",
    fontSize: "0.88rem",
    textAlign: "left",
    marginBottom: "20px",
    fontWeight: 500,
  },
  footer: {
    marginTop: "28px",
    fontSize: "0.9rem",
    color: "var(--text-muted)",
  },
  registerLink: {
    fontWeight: "700",
  }
};

export default Login;
