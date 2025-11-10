import { ButtonHTMLAttributes, forwardRef } from 'react';
import clsx from 'clsx';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost';
};

const base = 'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = 'primary', ...props }, ref) => {
  const variants: Record<ButtonProps['variant'], string> = {
    primary: 'bg-brand-600 text-white hover:bg-brand-500 focus-visible:outline-brand-500',
    secondary: 'bg-slate-800 text-white hover:bg-slate-700 focus-visible:outline-slate-700',
    ghost: 'bg-transparent text-brand-600 hover:bg-brand-50 focus-visible:outline-brand-500',
  };

  return <button ref={ref} className={clsx(base, variants[variant], className)} {...props} />;
});

Button.displayName = 'Button';
