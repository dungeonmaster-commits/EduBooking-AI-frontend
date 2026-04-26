import { forwardRef } from 'react';
import { motion }     from 'framer-motion';
import { cn }         from '../../utils/cn';

const variants = {
  primary:   'bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white shadow-glow-violet',
  secondary: 'bg-app-surface border border-app-border hover:border-violet-600/50 text-slate-200 hover:text-white',
  ghost:     'hover:bg-app-hover text-slate-400 hover:text-white',
  danger:    'bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300',
  success:   'bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-emerald-400',
  cyan:      'bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white',
};

const sizes = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg',
  sm: 'px-3 py-2 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
  xl: 'px-8 py-4 text-lg rounded-2xl',
};

const Button = forwardRef(({
  children,
  variant  = 'primary',
  size     = 'md',
  loading  = false,
  disabled = false,
  icon,
  iconRight,
  fullWidth = false,
  className,
  onClick,
  type = 'button',
  ...props
}, ref) => {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      whileTap={{ scale: isDisabled ? 1 : 0.97 }}
      whileHover={{ scale: isDisabled ? 1 : 1.01 }}
      transition={{ duration: 0.15 }}
      className={cn(
        // Base styles
        'relative inline-flex items-center justify-center gap-2',
        'font-medium transition-all duration-200 cursor-pointer',
        'focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:ring-offset-2 focus:ring-offset-app-bg',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100',
        // Variant + size
        variants[variant],
        sizes[size],
        // Full width
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {/* Loading spinner */}
      {loading && (
        <svg
          className="animate-spin h-4 w-4 shrink-0"
          fill="none" viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25" cx="12" cy="12" r="10"
            stroke="currentColor" strokeWidth="4"
          />
          <path
            className="opacity-75" fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}

      {/* Left icon */}
      {!loading && icon && (
        <span className="shrink-0 w-4 h-4">{icon}</span>
      )}

      {children}

      {/* Right icon */}
      {iconRight && (
        <span className="shrink-0 w-4 h-4">{iconRight}</span>
      )}
    </motion.button>
  );
});

Button.displayName = 'Button';
export default Button;