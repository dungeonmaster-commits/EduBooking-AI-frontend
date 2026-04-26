import { cn } from '../../utils/cn';

const variants = {
  default:     'bg-slate-500/20 text-slate-300 border-slate-500/30',
  violet:      'bg-violet-500/20 text-violet-300 border-violet-500/30',
  cyan:        'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  success:     'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  warning:     'bg-amber-500/20 text-amber-300 border-amber-500/30',
  danger:      'bg-rose-500/20 text-rose-300 border-rose-500/30',
  // Booking statuses
  PENDING:     'bg-amber-500/20 text-amber-300 border-amber-500/30',
  CONFIRMED:   'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  CANCELLED:   'bg-rose-500/20 text-rose-300 border-rose-500/30',
  COMPLETED:   'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  // Progress statuses
  NOT_STARTED: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  IN_PROGRESS: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  DROPPED:     'bg-rose-500/20 text-rose-300 border-rose-500/30',
  // Payment statuses
  SUCCESS:     'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  FAILED:      'bg-rose-500/20 text-rose-300 border-rose-500/30',
  REFUNDED:    'bg-amber-500/20 text-amber-300 border-amber-500/30',
  // Roles
  ADMIN:       'bg-violet-500/20 text-violet-300 border-violet-500/30',
  INSTRUCTOR:  'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  STUDENT:     'bg-slate-500/20 text-slate-300 border-slate-500/30',
  // Add inside variants object in Badge.jsx
BEGINNER:     'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
INTERMEDIATE: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
ADVANCED:     'bg-rose-500/20 text-rose-300 border-rose-500/30',
};

const sizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
  lg: 'px-3 py-1.5 text-sm',
};

const Badge = ({
  children,
  variant   = 'default',
  size      = 'md',
  dot       = false,
  className,
  ...props
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium',
        'rounded-full border',
        variants[variant] || variants.default,
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
};

export default Badge;