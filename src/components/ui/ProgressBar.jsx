import { motion } from 'framer-motion';
import { cn }     from '../../utils/cn';

const variants = {
  violet:  'from-violet-600 to-violet-400',
  cyan:    'from-cyan-600 to-cyan-400',
  success: 'from-emerald-600 to-emerald-400',
  warning: 'from-amber-600 to-amber-400',
  danger:  'from-rose-600 to-rose-400',
};

const ProgressBar = ({
  value     = 0,
  max       = 100,
  variant   = 'violet',
  size      = 'md',
  showLabel = false,
  label,
  animated  = true,
  className,
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const heights = { sm: 'h-1', md: 'h-2', lg: 'h-3', xl: 'h-4' };

  return (
    <div className={cn('w-full', className)}>
      {/* Label row */}
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-xs text-slate-400">{label}</span>}
          {showLabel && (
            <span className="text-xs font-medium text-slate-300">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}

      {/* Track */}
      <div className={cn(
        'w-full bg-app-surface rounded-full overflow-hidden',
        heights[size]
      )}>
        {/* Fill */}
        <motion.div
          className={cn(
            'h-full rounded-full bg-gradient-to-r',
            variants[variant]
          )}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{
            duration:   animated ? 1 : 0,
            ease:       'easeOut',
            delay:      0.2,
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;