import React from "react";
import { User } from "lucide-react";

const Avatar = ({ src, alt = "User avatar", size = "md", online = false, className = "" }) => {
  const sizes = {
    xs: "w-6 h-6 text-xs",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-14 h-14 text-base",
    xl: "w-20 h-20 text-xl",
  };

  const statusBadgeSizes = {
    xs: "w-1.5 h-1.5 bottom-0 right-0",
    sm: "w-2 h-2 bottom-0 right-0",
    md: "w-2.5 h-2.5 bottom-0 right-0",
    lg: "w-3.5 h-3.5 bottom-0.5 right-0.5",
    xl: "w-4 h-4 bottom-1 right-1",
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className={`${sizes[size]} rounded-full object-cover ring-2 ring-outline-variant/30`}
          onError={(e) => {
            e.target.style.display = "none";
            e.target.nextSibling.style.display = "flex";
          }}
        />
      ) : null}
      <div
        className={`${sizes[size]} rounded-full bg-surface-container-high border border-outline-variant text-on-surface-variant flex items-center justify-center font-bold ${
          src ? "hidden" : "flex"
        }`}
      >
        {alt && alt !== "User avatar" ? (
          alt.substring(0, 2).toUpperCase()
        ) : (
          <User className="w-1/2 h-1/2" />
        )}
      </div>
      {online && (
        <span
          className={`absolute rounded-full bg-emerald-500 ring-2 ring-background ${statusBadgeSizes[size]}`}
        />
      )}
    </div>
  );
};

export default Avatar;
