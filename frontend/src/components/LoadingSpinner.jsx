import React from "react";

/**
 * Reusable loading spinner component with a customizable message.
 */
const LoadingSpinner = ({ message = "Analyzing and processing..." }) => {
  return (
    <div className="spinner-container">
      <div className="spinner"></div>
      <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", fontWeight: 500 }}>
        {message}
      </p>
    </div>
  );
};

export default LoadingSpinner;
