type StatCardProps = {
  label: string;
  value: string | number;
  helper?: string;
};

export const StatCard: React.FC<StatCardProps> = ({ label, value, helper }) => (
  <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{label}</p>
    <p className="mt-3 text-3xl font-semibold">{value}</p>
    {helper && <p className="mt-2 text-sm text-slate-500">{helper}</p>}
  </div>
);
