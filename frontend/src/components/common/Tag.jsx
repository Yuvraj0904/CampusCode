import React from "react";

const Tag = ({ label, active = false, onClick, className = "" }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`
        inline-flex items-center px-3 py-1 rounded-full text-xs font-mono font-medium transition-colors cursor-pointer
        ${
          active
            ? "bg-primary/20 text-primary-bright border border-primary/40"
            : "bg-surface-container-high/80 text-on-surface-variant hover:text-on-surface hover:bg-surface-bright border border-outline-variant/30"
        }
        ${className}
      `}
    >
      #{label}
    </button>
  );
};

export default Tag;
