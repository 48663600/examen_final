import clsx from 'clsx';

type CardProps = {
  title?: string;
  children: React.ReactNode;
  className?: string;
  actions?: React.ReactNode;
};

export const Card: React.FC<CardProps> = ({ title, children, className, actions }) => (
  <section className={clsx('rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900', className)}>
    {title && (
      <header className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
        {actions}
      </header>
    )}
    <div>{children}</div>
  </section>
);
