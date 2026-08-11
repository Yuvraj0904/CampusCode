import React from "react";
import { Loader2 } from "lucide-react";

export const Spinner = ({ size = "md", className = "" }) => {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };
  return <Loader2 className={`animate-spin text-primary ${sizes[size]} ${className}`} />;
};

export const LoadingPage = ({ label = "Loading CampusCode..." }) => {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 space-y-4 text-center">
      <Spinner size="lg" />
      <p className="text-sm font-medium text-on-surface-variant font-mono">{label}</p>
    </div>
  );
};

export const CardSkeleton = () => {
  return (
    <div className="bg-surface-container rounded-xl border border-white/5 p-5 space-y-4 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-surface-container-high rounded-full" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-surface-container-high rounded w-1/3" />
          <div className="h-3 bg-surface-container-high rounded w-1/4" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-5 bg-surface-container-high rounded w-3/4" />
        <div className="h-4 bg-surface-container-high rounded w-full" />
        <div className="h-4 bg-surface-container-high rounded w-5/6" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="h-6 w-16 bg-surface-container-high rounded-full" />
        <div className="h-6 w-16 bg-surface-container-high rounded-full" />
      </div>
    </div>
  );
};

export default Spinner;
