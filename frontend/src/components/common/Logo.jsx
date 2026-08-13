import React from "react";
import { Link } from "react-router-dom";
import { Code2 } from "lucide-react";

const Logo = ({ size = "md", showText = true, className = "" }) => {
  const iconSizes = {
    sm: "w-6 h-6 p-1 text-xs",
    md: "w-9 h-9 p-2 text-sm",
    lg: "w-12 h-12 p-2.5 text-base",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-2.5 group ${className}`}
    >
      <div
        className={`rounded-xl bg-linear-to-br from-sky-400 to-indigo-600 text-slate-950 font-black shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform flex items-center justify-center ${iconSizes[size]}`}
      >
        <Code2 className="w-full h-full stroke-[2.5]" />
      </div>
      {showText && (
        <span
          className={`font-black tracking-tight text-transparent bg-clip-text bg-linear-to-r from-sky-200 via-indigo-200 to-white font-headline ${textSizes[size]}`}
        >
          Campus<span className="text-sky-300">Code</span>
        </span>
      )}
    </Link>
  );
};

export default Logo;
