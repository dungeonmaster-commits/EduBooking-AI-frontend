import { forwardRef, useState } from 'react';
import { Eye, EyeOff }          from 'lucide-react';
import { cn }                   from '../../utils/cn';

const Input = forwardRef(({
  label,
  error,
  hint,
  icon,
  iconRight,
  type      = 'text',
  className,
  containerClassName,
  disabled  = false,
  required  = false,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType  = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={cn('flex flex-col gap-1.5', containerClassName)}>
      {/* Label */}
      {label && (
        <label className="text-sm font-medium text-slate-300">
          {label}
          {required && <span className="text-rose-400 ml-1">*</span>}
        </label>
      )}

      {/* Input wrapper */}
      <div className="relative">
        {/* Left icon */}
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4">
            {icon}
          </div>
        )}

        <input
          ref={ref}
          type={inputType}
          disabled={disabled}
          className={cn(
            'w-full bg-app-surface border rounded-xl px-4 py-2.5 text-sm',
            'text-slate-100 placeholder:text-slate-500',
            'transition-all duration-200 outline-none',
            'focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error
              ? 'border-rose-500/50 focus:ring-rose-500/30'
              : 'border-app-border hover:border-slate-600',
            icon      && 'pl-10',
            iconRight && 'pr-10',
            isPassword && 'pr-10',
            className
          )}
          {...props}
        />

        {/* Password toggle */}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {showPassword
              ? <EyeOff className="w-4 h-4" />
              : <Eye    className="w-4 h-4" />
            }
          </button>
        )}

        {/* Right icon */}
        {iconRight && !isPassword && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4">
            {iconRight}
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="text-xs text-rose-400 flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}

      {/* Hint */}
      {hint && !error && (
        <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;