import { NavLink, Outlet } from 'react-router-dom';
import { Moon, Sun, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useRealtime } from '../../hooks/useRealtime';

const navigation = [
  { label: 'Calendario', to: '/' },
  { label: 'Reservar', to: '/reservar' },
  { label: 'Dashboard', to: '/dashboard' },
  { label: 'Clientes', to: '/clientes' },
  { label: 'Mesas', to: '/mesas' },
];

export const AppLayout = () => {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('rr_dark_mode') === 'true');
  useRealtime();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('rr_dark_mode', String(darkMode));
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-400">Aurora Dining</p>
            <h1 className="text-2xl font-semibold">Panel de Reservas</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Toggle theme"
              onClick={() => setDarkMode((value) => !value)}
              className="rounded-full border border-slate-200 p-2 text-slate-600 transition hover:text-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:text-white"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="rounded-full border border-slate-200 px-3 py-1 text-sm font-medium dark:border-slate-700">
              {user?.email}
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1 rounded-full border border-transparent bg-brand-600 px-3 py-1 text-sm font-semibold text-white shadow hover:bg-brand-500"
            >
              <LogOut size={16} />
              Salir
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-4 px-6 pb-4">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'rounded-full px-4 py-2 text-sm font-medium transition',
                  isActive
                    ? 'bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
};
