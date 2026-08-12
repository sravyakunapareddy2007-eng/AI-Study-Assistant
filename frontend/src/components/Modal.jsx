import React from "react";
import { FaTimes } from "react-icons/fa";

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div 
        className="glass-card" 
        style={styles.card} 
        onClick={(e) => e.stopPropagation()}
      >
        <div style={styles.header}>
          <h3 style={styles.title}>{title}</h3>
          <button style={styles.closeBtn} onClick={onClose} aria-label="Close modal">
            <FaTimes />
          </button>
        </div>
        <div style={styles.body}>
          {children}
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(6, 4, 15, 0.6)",
    backdropFilter: "blur(8px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "20px",
  },
  card: {
    width: "100%",
    maxWidth: "550px",
    maxHeight: "90vh",
    display: "flex",
    flexDirection: "column",
    padding: "28px",
    transform: "none", // Prevent cards scaling on overlay hover
    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.4)",
    overflowY: "auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid var(--border-glass)",
    paddingBottom: "16px",
    marginBottom: "20px",
  },
  title: {
    margin: 0,
    fontSize: "1.35rem",
    fontWeight: "700",
    color: "var(--text-main)",
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "var(--text-muted)",
    cursor: "pointer",
    fontSize: "1.1rem",
    display: "flex",
    alignItems: "center",
    transition: "color 0.2s ease",
  },
  body: {
    color: "var(--text-main)",
  }
};

styles.closeBtn[":hover"] = {
  color: "var(--danger)"
};

export default Modal;
