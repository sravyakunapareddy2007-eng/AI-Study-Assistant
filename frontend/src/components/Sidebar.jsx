import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { 
  FaGraduationCap, 
  FaThLarge, 
  FaFilePdf, 
  FaQuestionCircle, 
  FaClone, 
  FaCalendarAlt, 
  FaChartLine, 
  FaStickyNote, 
  FaCog, 
  FaSignOutAlt, 
  FaMoon, 
  FaSun,
  FaFire,
  FaTimes
} from "react-icons/fa";

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const location = useLocation();

  const menuItems = [
    { name: "Dashboard", path: "/", icon: <FaThLarge /> },
    { name: "PDF Study Assistant", path: "/pdfs", icon: <FaFilePdf /> },
    { name: "AI Quiz Generator", path: "/quizzes", icon: <FaQuestionCircle /> },
    { name: "Flashcards", path: "/flashcards", icon: <FaClone /> },
    { name: "Study Planner", path: "/planner", icon: <FaCalendarAlt /> },
    { name: "Progress Analytics", path: "/analytics", icon: <FaChartLine /> },
    { name: "My Notes", path: "/notes", icon: <FaStickyNote /> },
    { name: "Settings", path: "/settings", icon: <FaCog /> },
  ];

  const handleLogout = () => {
    logout();
    if (toggleSidebar && isOpen) toggleSidebar();
  };

  return (
    <>
      {/* Mobile Drawer Overlay */}
      <div 
        className={`sidebar-overlay ${isOpen ? "active" : ""}`} 
        onClick={toggleSidebar}
      />

      <div style={{ ...styles.sidebar, left: isOpen ? "0px" : styles.sidebar.left }}>
        {/* Header Branding */}
        <div style={styles.branding}>
          <FaGraduationCap style={styles.logoIcon} />
          <span style={styles.logoText}>Study AI</span>
          
          <button style={styles.closeBtn} onClick={toggleSidebar}>
            <FaTimes />
          </button>
        </div>

        {/* Gamified Streak Counter */}
        {user && (
          <div className="glass-card" style={styles.streakCard}>
            <FaFire style={styles.fireIcon} />
            <div style={styles.streakInfo}>
              <div style={styles.streakCount}>{user.streak_count} Days</div>
              <div style={styles.streakLabel}>Learning Streak</div>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <nav style={styles.navMenu}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={toggleSidebar}
                style={{
                  ...styles.navLink,
                  backgroundColor: isActive ? "var(--primary)" : "transparent",
                  color: isActive ? "var(--text-opposite)" : "var(--text-main)",
                }}
              >
                <span style={styles.linkIcon}>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Options Profile & Controls */}
        <div style={styles.footer}>
          {/* Theme Toggle */}
          <button style={styles.themeToggle} onClick={toggleTheme}>
            {darkMode ? (
              <>
                <FaSun style={styles.themeIcon} />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <FaMoon style={styles.themeIcon} />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          {/* User Info Block */}
          {user && (
            <div style={styles.userInfo}>
              <div style={styles.userAvatar}>
                {user.username.substring(0, 2).toUpperCase()}
              </div>
              <div style={styles.userDetail}>
                <div style={styles.userName}>{user.username}</div>
                <div style={styles.userEmail}>{user.email}</div>
              </div>
            </div>
          )}

          {/* Log Out Button */}
          <button style={styles.logoutBtn} onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
};

const styles = {
  sidebar: {
    position: "fixed",
    top: 0,
    bottom: 0,
    left: "-260px", // Collapsed state on mobile by default
    width: "260px",
    backgroundColor: "var(--bg-sidebar)",
    backdropFilter: "blur(20px)",
    borderRight: "1px solid var(--border-glass)",
    display: "flex",
    flexDirection: "column",
    padding: "24px 16px",
    zIndex: 100,
    transition: "var(--transition-smooth)",
  },
  branding: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "8px 12px 24px 12px",
    borderBottom: "1px solid var(--border-glass)",
    position: "relative",
  },
  logoIcon: {
    fontSize: "2rem",
    color: "var(--primary)",
  },
  logoText: {
    fontSize: "1.45rem",
    fontWeight: "800",
    background: "linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    letterSpacing: "-0.03em",
  },
  closeBtn: {
    display: "none",
    position: "absolute",
    right: "0px",
    background: "none",
    border: "none",
    color: "var(--text-main)",
    fontSize: "1.1rem",
    cursor: "pointer",
  },
  streakCard: {
    margin: "16px 0",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    borderRadius: "12px",
    background: "rgba(255, 110, 64, 0.08)",
    border: "1px solid rgba(255, 110, 64, 0.2)",
    transform: "none",
    boxShadow: "none",
  },
  fireIcon: {
    color: "#ff6e40",
    fontSize: "1.8rem",
    filter: "drop-shadow(0 0 4px rgba(255, 110, 64, 0.4))",
  },
  streakInfo: {
    display: "flex",
    flexDirection: "column",
  },
  streakCount: {
    fontSize: "1.05rem",
    fontWeight: "700",
    color: "var(--text-main)",
    lineHeight: 1.2,
  },
  streakLabel: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  navMenu: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    flexGrow: 1,
    overflowY: "auto",
    padding: "8px 0",
  },
  navLink: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
    padding: "12px 16px",
    borderRadius: "10px",
    fontSize: "0.95rem",
    fontWeight: "600",
    transition: "var(--transition-fast)",
  },
  linkIcon: {
    fontSize: "1.1rem",
    display: "flex",
    alignItems: "center",
  },
  footer: {
    borderTop: "1px solid var(--border-glass)",
    paddingTop: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  themeToggle: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    width: "100%",
    padding: "10px 16px",
    borderRadius: "10px",
    border: "1px solid var(--border-glass)",
    background: "rgba(255, 255, 255, 0.03)",
    color: "var(--text-main)",
    fontSize: "0.9rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "var(--transition-fast)",
  },
  themeIcon: {
    fontSize: "1rem",
    color: "var(--warning)",
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "8px",
    borderRadius: "10px",
    background: "rgba(255, 255, 255, 0.02)",
  },
  userAvatar: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)",
    color: "var(--text-opposite)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.85rem",
    fontWeight: "700",
    boxShadow: "0 4px 8px rgba(0,0,0,0.15)",
  },
  userDetail: {
    display: "flex",
    flexDirection: "column",
    maxWidth: "150px",
    overflow: "hidden",
  },
  userName: {
    fontSize: "0.9rem",
    fontWeight: "700",
    color: "var(--text-main)",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },
  userEmail: {
    fontSize: "0.75rem",
    color: "var(--text-muted)",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    overflow: "hidden",
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    width: "100%",
    padding: "10px 16px",
    borderRadius: "10px",
    border: "none",
    background: "rgba(255, 23, 68, 0.08)",
    color: "var(--danger)",
    fontSize: "0.9rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "var(--transition-fast)",
  }
};

// Add desktop styling override
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(min-width: 993px)");
  const applyDesktopStyles = (mq) => {
    if (mq.matches) {
      styles.sidebar.left = "0px";
      styles.branding.paddingRight = "12px";
    } else {
      styles.sidebar.left = "-260px";
    }
  };
  mediaQuery.addListener(applyDesktopStyles);
  applyDesktopStyles(mediaQuery);
}

styles.themeToggle[":hover"] = {
  backgroundColor: "rgba(255, 255, 255, 0.08)",
};
styles.logoutBtn[":hover"] = {
  backgroundColor: "rgba(255, 23, 68, 0.15)",
};

export default Sidebar;
