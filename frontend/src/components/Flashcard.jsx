import React, { useState } from "react";
import { FaCheck, FaTrash, FaUndo } from "react-icons/fa";

/**
 * Flashcard component with 3D flip styling and status management.
 */
const Flashcard = ({ front, back, learned, onToggleLearned, onDelete }) => {
  const [flipped, setFlipped] = useState(false);

  const handleCardClick = () => {
    setFlipped(!flipped);
  };

  const handleAction = (e, callback) => {
    e.stopPropagation(); // Avoid flipping the card when clicking action buttons
    if (callback) callback();
  };

  return (
    <div 
      className={`flashcard-container ${flipped ? "flipped" : ""}`} 
      onClick={handleCardClick}
    >
      <div className="flashcard-inner">
        {/* Front Side */}
        <div className="flashcard-front">
          <div style={styles.badgeContainer}>
            {learned ? (
              <span className="badge badge-success">Learned</span>
            ) : (
              <span className="badge badge-primary">Unlearned</span>
            )}
          </div>
          
          <p style={styles.cardText}>{front}</p>
          
          <div style={styles.hintText}>Click to reveal answer</div>
          
          <div style={styles.actions}>
            {onToggleLearned && (
              <button 
                title="Mark as learned"
                style={styles.actionBtnSuccess} 
                onClick={(e) => handleAction(e, () => onToggleLearned(!learned))}
              >
                <FaCheck />
              </button>
            )}
            {onDelete && (
              <button 
                title="Delete flashcard"
                style={styles.actionBtnDanger} 
                onClick={(e) => handleAction(e, onDelete)}
              >
                <FaTrash />
              </button>
            )}
          </div>
        </div>

        {/* Back Side */}
        <div className="flashcard-back">
          <div style={styles.badgeContainer}>
            <span className="badge badge-primary">Explanation</span>
          </div>
          
          <p style={styles.cardText}>{back}</p>
          
          <div style={styles.hintText}>Click to show question</div>
          
          <div style={styles.actions}>
            <button 
              title="Flip back"
              style={styles.actionBtnNeutral} 
              onClick={(e) => handleAction(e, () => setFlipped(false))}
            >
              <FaUndo />
            </button>
            {onToggleLearned && (
              <button 
                title={learned ? "Mark as unlearned" : "Mark as learned"}
                style={learned ? styles.actionBtnNeutral : styles.actionBtnSuccess} 
                onClick={(e) => handleAction(e, () => onToggleLearned(!learned))}
              >
                {learned ? "Set Active" : <FaCheck />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  badgeContainer: {
    position: "absolute",
    top: "16px",
    left: "20px",
  },
  cardText: {
    fontSize: "1.1rem",
    fontWeight: "500",
    lineHeight: "1.6",
    margin: "12px 0 20px 0",
    textAlign: "center",
  },
  hintText: {
    fontSize: "0.8rem",
    color: "var(--text-muted)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginTop: "auto",
  },
  actions: {
    display: "flex",
    gap: "12px",
    marginTop: "20px",
  },
  actionBtnSuccess: {
    background: "rgba(0, 230, 118, 0.1)",
    border: "1px solid rgba(0, 230, 118, 0.3)",
    color: "var(--success)",
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "var(--transition-fast)",
  },
  actionBtnDanger: {
    background: "rgba(255, 23, 68, 0.1)",
    border: "1px solid rgba(255, 23, 68, 0.3)",
    color: "var(--danger)",
    width: "38px",
    height: "38px",
    borderRadius: "50%",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "var(--transition-fast)",
  },
  actionBtnNeutral: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid var(--border-glass)",
    color: "var(--text-main)",
    padding: "0 14px",
    height: "38px",
    borderRadius: "19px",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    fontSize: "0.85rem",
    fontWeight: "600",
    transition: "var(--transition-fast)",
  }
};

export default Flashcard;
