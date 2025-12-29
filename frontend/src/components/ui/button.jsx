const Button = ({ children, className, variant = 'default', ...props }) => (
  <button 
    className={`px-4 py-2 rounded-md font-medium transition-all ${
      variant === 'outline' 
        ? 'border bg-transparent hover:bg-accent hover:text-foreground' 
        : 'bg-primary text-primary-foreground hover:bg-primary/90'
    } ${className || ''}`} 
    {...props}
  >
    {children}
  </button>
);
export { Button };
