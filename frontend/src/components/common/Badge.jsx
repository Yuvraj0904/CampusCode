import React from "react";
import { CheckCircle2, ShieldAlert, Award, Star } from "lucide-react";

const Badge = ({ variant = "default", children, icon: Icon, className = "" }) => {
  const variants = {
    default: "bg-surface-container-high text-on-surface-variant border-outline-variant/40",
    primary: "bg-primary-dark/20 text-primary-bright border-primary/30",
    secondary: "bg-secondary-container/40 text-secondary border-secondary/30",
    tertiary: "bg-tertiary-container/20 text-tertiary border-tertiary/40",
    success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
    warning: "bg-amber-500/10 text-amber-400 border-amber-500/30",
    verified: "bg-sky-500/10 text-sky-300 border-sky-500/30 font-semibold",
    admin: "bg-purple-500/10 text-purple-300 border-purple-500/30",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        variants[variant] || variants.default
      } ${className}`}
    >
      {Icon && <Icon className="w-3 h-3" />}
      {variant === "verified" && !Icon && <CheckCircle2 className="w-3 h-3 text-sky-400" />}
      <span>{children}</span>
    </span>
  );
};

export default Badge;
