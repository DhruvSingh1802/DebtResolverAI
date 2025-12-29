const Card = ({ className, children, ...props }) => (
  <div className={`border bg-card shadow-sm rounded-lg ${className || ''}`} {...props}>
    {children}
  </div>
);
const CardHeader = ({ children }) => <div className="p-6 pb-3">{children}</div>;
const CardContent = ({ children }) => <div className="p-6 pt-0">{children}</div>;
const CardTitle = ({ children, className }) => (
  <h3 className={`text-lg font-semibold ${className || ''}`}>{children}</h3>
);
export { Card, CardHeader, CardContent, CardTitle };
