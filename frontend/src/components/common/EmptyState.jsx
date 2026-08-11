import React from "react";
import { FolderOpen } from "lucide-react";
import Button from "./Button";

const EmptyState = ({
  icon: Icon = FolderOpen,
  title = "No items found",
  description = "There is nothing to display here yet.",
  actionLabel,
  onAction,
  className = "",
}) => {
  return (
    <div className={`bg-surface-container/60 rounded-xl border border-white/5 p-10 text-center flex flex-col items-center justify-center space-y-4 ${className}`}>
      <div className="p-4 bg-surface-container-high/80 rounded-2xl text-on-surface-variant ring-1 ring-white/5">
        <Icon className="w-10 h-10 stroke-[1.5]" />
      </div>
      <div className="max-w-xs space-y-1">
        <h3 className="text-lg font-semibold text-on-surface font-headline">{title}</h3>
        <p className="text-xs text-on-surface-variant">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button size="sm" onClick={onAction} className="mt-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
