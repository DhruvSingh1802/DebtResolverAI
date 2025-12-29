import React from "react";

export function Dialog({ open, onOpenChange, children }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={() => onOpenChange(false)}   // click backdrop closes
    >
      <div
        className="bg-card rounded-lg shadow-lg max-w-2xl w-full p-6"
        onClick={(e) => e.stopPropagation()} // clicks INSIDE do NOT close
      >
        {children}
      </div>
    </div>
  );
}

export function DialogTrigger({ asChild, children }) {
  // not used because you already control `open` with state
  return children;
}

export function DialogContent(props) {
  // already rendered via Dialog above, keep for API compatibility
  return <div {...props} />;
}

export function DialogHeader({ className = "", ...props }) {
  return <div className={"mb-4 " + className} {...props} />;
}

export function DialogTitle({ className = "", ...props }) {
  return <h2 className={"text-lg font-semibold " + className} {...props} />;
}
