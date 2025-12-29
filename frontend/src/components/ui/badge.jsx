// src/components/ui/badge.jsx
import React from "react";

export const Badge = ({ className = "", ...props }) => (
  <span
    className={
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold " +
      className
    }
    {...props}
  />
);
