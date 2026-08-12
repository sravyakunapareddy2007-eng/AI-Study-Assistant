import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { 
  FaCog, 
  FaSun, 
  FaMoon, 
  FaUser, 
  FaEnvelope, 
  FaLock, 
  FaCheckCircle 
} from "react-icons/fa";

const Settings = () => {
  const { user, updateProfile } = useAuth();
  const { darkMode, toggleTheme } = useTheme();

  // Profile Form States
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmitProfile = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email address is required.");
      return;
    }

    if (password && password.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Entered passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = { email: email.trim() };
      if (password) {
        payload.password = password;
      }
      
      await updateProfile(payload);
      setSuccess("Profile settings updated successfully!");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleThemeInSettings = async (mode) => {
    if (darkMode !== mode) {
      toggleTheme();
      // Sync dark mode setting to backend if authenticated
      try {
        await updateProfile({ dark_mode: mode });
      } catch (err) {
        console.error("Failed to sync theme preference with cloud:", err);
      }
    }
  };

  return (
    <div style={styles.container} className="page-transition">
      <div style={styles.grid}>
        
        {/* Left Column: Theme & General Settings */}
        <div style={styles.col}>
          <div className="glass-card" style={styles.card}>
            <div style={styles.cardHeader}>
              <FaCog style={{ color: "var(--primary)", fontSize: "1.1rem" }} />
              <h3 style={styles.cardTitle}>Appearance Settings</h3>
            </div>
            
            <p style={styles.cardDesc}>
              Choose your preferred interface theme. Dark mode is optimized for night study sessions, and light mode for bright settings.
            </p>

            <div style={styles.themeSelectorRow}>
              <button
                onClick={() => handleToggleThemeInSettings(false)}
                style={{
                  ...styles.themeButton,
                  backgroundColor: !darkMode ? "var(--primary)" : "rgba(255,255,255,0.03)",
                  color: !darkMode ? "var(--text-opposite)" : "var(--text-main)",
                  borderColor: !darkMode ? "var(--primary)" : "var(--border-glass)"
                }}
              >
                <FaSun />
                <span>Light Theme</span>
              </button>

              <button
                onClick={() => handleToggleThemeInSettings(true)}
                style={{
                  ...styles.themeButton,
                  backgroundColor: darkMode ? "var(--primary)" : "rgba(255,255,255,0.03)",
                  color: darkMode ? "var(--text-opposite)" : "var(--text-main)",
                  borderColor: darkMode ? "var(--primary)" : "var(--border-glass)"
                }}
              >
                <FaMoon />
                <span>Dark Theme</span>
              </button>
            </div>
          </div>

          {/* Student Status Summary Card */}
          <div className="glass-card" style={styles.card}>
            <div style={styles.cardHeader}>
              <FaUser style={{ color: "var(--secondary)", fontSize: "1.1rem" }} />
              <h3 style={styles.cardTitle}>Student Credentials</h3>
            </div>
            
            <div style={styles.credList}>
              <div style={styles.credItem}>
                <span style={styles.credLabel}>Username</span>
                <span style={styles.credVal}>{user?.username}</span>
              </div>
              <div style={styles.credItem}>
                <span style={styles.credLabel}>Role</span>
                <span style={styles.credVal}>Data Science / Developer Candidate</span>
              </div>
              <div style={styles.credItem}>
                <span style={styles.credLabel}>Active Streak</span>
                <span style={styles.credVal}>{user?.streak_count} Days Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Edit Profile */}
        <div className="glass-card" style={styles.profileCard}>
          <div style={styles.cardHeader}>
            <FaUser style={{ color: "var(--primary)", fontSize: "1.1rem" }} />
            <h3 style={styles.cardTitle}>Edit Profile details</h3>
          </div>

          {error && <div style={styles.errorAlert}>{error}</div>}
          {success && (
            <div style={styles.successAlert}>
              <FaCheckCircle style={{ marginRight: "6px" }} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmitProfile} style={styles.form}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email Address</label>
              <div style={styles.inputContainer}>
                <FaEnvelope style={styles.inputIcon} />
                <input
                  id="email"
                  type="email"
                  placeholder="name@university.edu"
                  className="form-input"
                  style={styles.inputWithIcon}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>
            </div>

            <div style={styles.divider} />
            <h4 style={styles.sectionSub}>Change Password</h4>
            <p style={styles.subDesc}>Leave fields blank if you do not wish to modify your password.</p>

            <div className="form-group">
              <label className="form-label" htmlFor="password">New Password</label>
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
              <label className="form-label" htmlFor="confirmPassword">Confirm New Password</label>
              <div style={styles.inputContainer}>
                <FaLock style={styles.inputIcon} />
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Repeat new password"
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
              {submitting ? "Updating Settings..." : "Save Settings"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "calc(100vh - 120px)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "28px",
  },
  col: {
    display: "flex",
    flexDirection: "column",
    gap: "28px",
  },
  card: {
    padding: "28px",
    textAlign: "left",
    transform: "none",
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "12px",
    marginBottom: "16px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "1.1rem",
    fontWeight: "700",
  },
  cardDesc: {
    fontSize: "0.88rem",
    color: "var(--text-muted)",
    lineHeight: "1.5",
    marginBottom: "20px",
  },
  themeSelectorRow: {
    display: "flex",
    gap: "12px",
  },
  themeButton: {
    flex: 1,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    padding: "14px",
    borderRadius: "8px",
    border: "1px solid",
    fontSize: "0.9rem",
    fontWeight: "700",
    cursor: "pointer",
    transition: "var(--transition-fast)",
  },
  credList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  credItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "0.92rem",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "8px",
  },
  credLabel: {
    fontWeight: "600",
    color: "var(--text-muted)",
  },
  credVal: {
    fontWeight: "700",
    color: "var(--text-main)",
  },
  profileCard: {
    padding: "28px",
    textAlign: "left",
    transform: "none",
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
  },
  inputWithIcon: {
    paddingLeft: "44px",
    width: "100%",
    background: "rgba(0,0,0,0.15)",
  },
  divider: {
    height: "1px",
    background: "var(--border-glass)",
    margin: "24px 0 16px 0",
  },
  sectionSub: {
    fontSize: "0.95rem",
    fontWeight: "700",
    margin: 0,
    color: "var(--text-main)",
  },
  subDesc: {
    fontSize: "0.78rem",
    color: "var(--text-muted)",
    marginBottom: "12px",
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
    marginTop: "20px",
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
    padding: "12px",
    borderRadius: "8px",
    fontSize: "0.88rem",
    textAlign: "left",
    marginBottom: "20px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
  }
};

// JavaScript Media query adjustment for narrow layouts
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyResponsiveSettingsLayout = (mq) => {
    if (mq.matches) {
      styles.grid.gridTemplateColumns = "1fr";
    } else {
      styles.grid.gridTemplateColumns = "1fr 1fr";
    }
  };
  mediaQuery.addListener(applyResponsiveSettingsLayout);
  applyResponsiveSettingsLayout(mediaQuery);
}

export default Settings;
