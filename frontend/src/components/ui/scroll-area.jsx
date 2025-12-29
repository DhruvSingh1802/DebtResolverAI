// src/components/ui/scroll-area.jsx
import React from "react";

export const ScrollArea = ({ className = "", ...props }) => (
  <div className={"overflow-auto " + className} {...props} />
);
