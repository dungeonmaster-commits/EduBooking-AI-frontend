import { clsx }        from 'clsx';
import { twMerge }     from 'tailwind-merge';

// Combines clsx + tailwind-merge
// Prevents conflicting Tailwind classes
export const cn = (...inputs) => twMerge(clsx(inputs));