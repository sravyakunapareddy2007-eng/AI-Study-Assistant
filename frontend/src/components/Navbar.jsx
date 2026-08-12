import React from "react";
import { useLocation } from "react-router-dom";
import { FaBars, FaCalendarDay } from "react-icons/fa";

/**
 * Top Navbar component to display contextual page title and toggle sidebar.
 */
const Navbar = ({ onToggleSidebar }) => {
  const location = useLocation();

  // Helper to resolve route paths to friendly screen titles
  const getPageTitle = () => {
    switch (location.pathname) {
      case "/":
        return "Study Center";
      case "/pdfs":
        return "AI PDF Assistant";
      case "/quizzes":
        return "AI Quiz Hub";
      case "/flashcards":
        return "Flashcard Review";
      case "/planner":
        return "Study Planner";
      case "/analytics":
        return "Progress & Analytics";
      case "/notes":
        return "My Notebook";
      case "/settings":
        return "Settings";
      default:
        return "AI Study Assistant";
    }
  };

  const getTodayDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <header style={styles.navbar}>
      <button style={styles.menuBtn} onClick={onToggleSidebar} aria-label="Open sidebar">
        <FaBars />
      </button>

      <h1 style={styles.pageTitle}>{getPageTitle()}</h1>

      <div style={styles.dateBadge} className="glass-card">
        <FaCalendarDay style={styles.dateIcon} />
        <span>{getTodayDate()}</span>
      </div>
    </header>
  );
};

const styles = {
  navbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 40px",
    background: "transparent",
    position: "relative",
    zIndex: 10,
    width: "100%",
  },
  menuBtn: {
    display: "none",
    background: "none",
    border: "none",
    color: "var(--text-main)",
    fontSize: "1.3rem",
    cursor: "pointer",
    alignItems: "center",
    justifyContent: "center",
    padding: "8px",
    borderRadius: "8px",
    transition: "var(--transition-fast)",
  },
  pageTitle: {
    fontSize: "1.6rem",
    fontWeight: "800",
    color: "var(--text-main)",
    margin: 0,
    letterSpacing: "-0.02em",
  },
  dateBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "8px 16px",
    borderRadius: "20px",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "var(--text-muted)",
    transform: "none",
    boxShadow: "none",
    background: "var(--bg-card)",
    border: "1px solid var(--border-glass)",
  },
  dateIcon: {
    color: "var(--primary)",
  },
  // Responsive rules applied via media query in App.css or JS overrides
};

// JavaScript Media query adjustment for mobile headers
if (typeof window !== "undefined") {
  const mediaQuery = window.matchMedia("(max-width: 992px)");
  const applyMobileStyles = (mq) => {
    if (mq.matches) {
      styles.navbar.position = "fixed";
      styles.navbar.top = 0;
      styles.navbar.left = 0;
      styles.navbar.right = 0;
      styles.navbar.backgroundColor = "var(--bg-sidebar)";
      styles.navbar.borderBottom = "1px solid var(--border-glass)";
      styles.navbar.backdropFilter = "blur(12px)";
      styles.navbar.padding = "12px 20px";
      styles.menuBtn.display = "flex";
      styles.pageTitle.fontSize = "1.25rem";
      styles.dateBadge.display = "none"; // Hide date on narrow screens
    } else {
      styles.navbar.position = "relative";
      styles.navbar.backgroundColor = "transparent";
      styles.navbar.borderBottom = "none";
      styles.navbar.backdropFilter = "none";
      styles.navbar.padding = "16px 40px";
      styles.menuBtn.display = "none";
      styles.pageTitle.fontSize = "1.6rem";
      styles.dateBadge.display = "flex";
    }
  };
  mediaQuery.addListener(applyMobileStyles);
  applyMobileStyles(mediaQuery);
}

export default Navbar;
