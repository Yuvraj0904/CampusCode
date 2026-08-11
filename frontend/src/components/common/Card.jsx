import React from "react";

const Card = ({ children, hoverable = true, className = "", onClick, ...props }) => {
  return (
    <div
      onClick={onClick}
      className={`
        bg-surface-container rounded-xl border border-white/5 p-5
        ${hoverable ? "hover:border-primary/40 hover:bg-surface-container-high/60 transition-all duration-200" : ""}
        ${onClick ? "cursor-pointer" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
