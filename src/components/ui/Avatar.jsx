import { cn } from '../../utils/cn';

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
  '2xl': 'w-20 h-20 text-2xl',
};

const Avatar = ({
  src,
  alt,
  name,
  size      = 'md',
  className,
  ...props
}) => {
  // Generate initials from name
  const initials = name
    ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // Generate consistent color from name
  const colors = [
    'from-violet-600 to-violet-400',
    'from-cyan-600 to-cyan-400',
    'from-emerald-600 to-emerald-400',
    'from-amber-600 to-amber-400',
    'from-rose-600 to-rose-400',
    'from-blue-600 to-blue-400',
  ];
  const colorIndex = name
    ? name.charCodeAt(0) % colors.length
    : 0;

  return (
    <div
      className={cn(
        'relative rounded-full shrink-0 overflow-hidden',
        sizes[size],
        className
      )}
      {...props}
    >
      {src ? (
        <img
          src={src}
          alt={alt || name}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className={cn(
          'w-full h-full flex items-center justify-center',
          'bg-gradient-to-br font-semibold text-white',
          colors[colorIndex]
        )}>
          {initials}
        </div>
      )}
    </div>
  );
};

export default Avatar;