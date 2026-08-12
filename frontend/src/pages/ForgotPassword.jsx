import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaGraduationCap, FaEnvelope, FaArrowLeft } from "react-icons/fa";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please input your email address.");
      return;
    }

    setError("");
    setMessage("");
    setSubmitting(true);

    try {
      const msg = await forgotPassword(email.trim());
      setMessage(msg);
      setSubmitting(false);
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
          <h2 style={styles.logoTitle}>Recover Password</h2>
          <p style={styles.subtitle}>Enter your email to receive recovery instructions</p>
        </div>

        {error && <div style={styles.errorAlert}>{error}</div>}
        {message && <div style={styles.successAlert}>{message}</div>}

        {!message && (
          <form onSubmit={handleSubmit} style={styles.form}>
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

            <button
              type="submit"
              className={`btn btn-primary ${submitting ? "btn-disabled" : ""}`}
              style={styles.submitBtn}
              disabled={submitting}
            >
              {submitting ? "Sending Reset Link..." : "Submit Request"}
            </button>
          </form>
        )}

        <div style={styles.footer}>
          <Link to="/login" style={styles.backLink}>
            <FaArrowLeft style={styles.backIcon} />
            <span>Back to Sign In</span>
          </Link>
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
    marginBottom: "20px",
    fontWeight: 500,
  },
  successAlert: {
    background: "rgba(0, 230, 118, 0.1)",
    border: "1px solid rgba(0, 230, 118, 0.3)",
    color: "var(--success)",
    padding: "16px",
    borderRadius: "8px",
    fontSize: "0.9rem",
    textAlign: "left",
    marginBottom: "20px",
    fontWeight: 500,
    lineHeight: "1.5",
  },
  footer: {
    marginTop: "28px",
    display: "flex",
    justifyContent: "center",
  },
  backLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "0.9rem",
    fontWeight: "700",
    color: "var(--text-muted)",
  },
  backIcon: {
    fontSize: "0.8rem",
  }
};

export default ForgotPassword;
