import clsx from 'clsx';

type BadgeProps = {
  children: React.ReactNode;
  color?: 'default' | 'success' | 'warning' | 'danger';
};

const variants = {
  default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-100',
  success: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-200',
  warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-100',
  danger: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200',
};

export const Badge: React.FC<BadgeProps> = ({ children, color = 'default' }) => (
  <span className={clsx('rounded-full px-2.5 py-0.5 text-xs font-semibold', variants[color])}>{children}</span>
);
