import React from "react";
import { Loader2 } from "lucide-react";

const Button = ({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = "left",
  fullWidth = false,
  className = "",
  type = "button",
  onClick,
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";

  const variants = {
    primary: "bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-300 hover:to-indigo-400 text-slate-950 font-semibold shadow-md shadow-indigo-500/20 active:scale-[0.98]",
    secondary: "bg-surface-container-high hover:bg-surface-bright text-on-surface border border-outline-variant/60 active:scale-[0.98]",
    outline: "bg-transparent border border-outline-variant hover:border-primary text-on-surface hover:text-primary active:scale-[0.98]",
    ghost: "bg-transparent hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface",
    tertiary: "bg-tertiary/15 text-tertiary hover:bg-tertiary/25 border border-tertiary/30 font-semibold",
    danger: "bg-error-container/80 hover:bg-error-container text-error border border-error/30 font-semibold",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-6 py-2.5 text-base gap-2.5",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`
        ${baseStyles}
        ${variants[variant] || variants.primary}
        ${sizes[size] || sizes.md}
        ${fullWidth ? "w-full" : ""}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <>
          {Icon && iconPosition === "left" && <Icon className="w-4 h-4" />}
          <span>{children}</span>
          {Icon && iconPosition === "right" && <Icon className="w-4 h-4" />}
        </>
      )}
    </button>
  );
};

export default Button;
