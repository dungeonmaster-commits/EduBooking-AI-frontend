import { motion } from 'framer-motion';
import { cn }     from '../../utils/cn';

const Card = ({
  children,
  className,
  hover    = false,
  glow     = false,
  padding  = 'md',
  onClick,
  animate  = true,
  ...props
}) => {
  const paddings = {
    none: '',
    sm:   'p-4',
    md:   'p-6',
    lg:   'p-8',
  };

  const Component = animate ? motion.div : 'div';
  const animateProps = animate ? {
    initial:    { opacity: 0, y: 10 },
    animate:    { opacity: 1, y: 0  },
    transition: { duration: 0.3 },
    ...(hover && {
      whileHover: { y: -2, transition: { duration: 0.2 } },
    }),
  } : {};

  return (
    <Component
      onClick={onClick}
      className={cn(
        'glass-card rounded-2xl',
        paddings[padding],
        hover && 'cursor-pointer glow-border transition-shadow duration-300 hover:shadow-card-hover',
        glow  && 'animate-glow',
        onClick && 'cursor-pointer',
        className
      )}
      {...animateProps}
      {...props}
    >
      {children}
    </Component>
  );
};

// Sub-components
Card.Header = ({ children, className, ...props }) => (
  <div className={cn('mb-4', className)} {...props}>
    {children}
  </div>
);

Card.Title = ({ children, className, ...props }) => (
  <h3 className={cn('text-lg font-semibold text-slate-100', className)} {...props}>
    {children}
  </h3>
);

Card.Description = ({ children, className, ...props }) => (
  <p className={cn('text-sm text-slate-400 mt-1', className)} {...props}>
    {children}
  </p>
);

Card.Footer = ({ children, className, ...props }) => (
  <div className={cn('mt-4 pt-4 border-t border-app-border', className)} {...props}>
    {children}
  </div>
);

export default Card;