import { motion }   from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn }       from '../../utils/cn';

const StatCard = ({
  title,
  value,
  icon,
  trend,        // { value: 12, label: 'vs last month' }
  trendUp,      // true = green, false = red
  color  = 'violet',
  delay  = 0,
  className,
}) => {
  const colors = {
    violet:  { icon: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
    cyan:    { icon: 'text-cyan-400',   bg: 'bg-cyan-500/10',   border: 'border-cyan-500/20'   },
    emerald: { icon: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
    amber:   { icon: 'text-amber-400',  bg: 'bg-amber-500/10',  border: 'border-amber-500/20'  },
    rose:    { icon: 'text-rose-400',   bg: 'bg-rose-500/10',   border: 'border-rose-500/20'   },
  };

  const c = colors[color] || colors.violet;

  return (
    <motion.div
      initial={{   opacity: 0, y: 20 }}
      animate={{   opacity: 1, y: 0  }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className={cn(
        'glass-card rounded-2xl p-6 glow-border',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-slate-400 font-medium">{title}</p>
          <motion.p
            initial={{   opacity: 0 }}
            animate={{   opacity: 1 }}
            transition={{ delay: delay + 0.2 }}
            className="text-3xl font-bold text-slate-100 mt-2"
          >
            {value}
          </motion.p>

          {/* Trend */}
          {trend && (
            <div className={cn(
              'flex items-center gap-1 mt-2 text-xs font-medium',
              trendUp ? 'text-emerald-400' : 'text-rose-400'
            )}>
              {trendUp
                ? <TrendingUp   className="w-3 h-3" />
                : <TrendingDown className="w-3 h-3" />
              }
              <span>{trend.value}% {trend.label}</span>
            </div>
          )}
        </div>

        {/* Icon */}
        {icon && (
          <div className={cn(
            'p-3 rounded-xl border',
            c.bg, c.border
          )}>
            <div className={cn('w-5 h-5', c.icon)}>
              {icon}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StatCard;