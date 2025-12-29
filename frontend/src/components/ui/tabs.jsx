// src/components/ui/tabs.jsx
import React, { useState } from "react";

export const Tabs = ({ defaultValue, value, onValueChange, children, ...props }) => {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const set = (v) => {
    setInternal(v);
    onValueChange?.(v);
  };
  return (
    <div data-value={current} {...props}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(child, { tabsValue: current, setTabsValue: set })
          : child
      )}
    </div>
  );
};

export const TabsList = ({ className = "", ...props }) => (
  <div className={"inline-flex rounded-lg bg-muted p-1 " + className} {...props} />
);

export const TabsTrigger = ({ value, tabsValue, setTabsValue, className = "", ...props }) => (
  <button
    className={
      "px-3 py-1 text-sm rounded-md " +
      (tabsValue === value ? "bg-background shadow" : "text-muted-foreground") +
      " " +
      className
    }
    onClick={() => setTabsValue(value)}
    {...props}
  />
);

export const TabsContent = ({ value, tabsValue, className = "", ...props }) =>
  tabsValue === value ? <div className={className} {...props} /> : null;
