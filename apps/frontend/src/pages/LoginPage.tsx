import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export const LoginPage = () => {
  const { login } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: 'admin@demo.com',
      password: 'admin123',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    await login(values.email, values.password);
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 to-white dark:from-slate-900 dark:to-black">
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs uppercase tracking-[0.3em] text-brand-500">Aurora Dining</p>
        <h2 className="mt-2 text-3xl font-semibold">Inicia sesión</h2>
        <p className="mt-1 text-sm text-slate-500">Administra las reservas y reportes del restaurante.</p>
        <div className="mt-6 space-y-4">
          <div>
            <label className="text-sm font-medium">Correo</label>
            <Input type="email" autoComplete="email" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>
          <div>
            <label className="text-sm font-medium">Contraseña</label>
            <Input type="password" autoComplete="current-password" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? 'Entrando…' : 'Entrar'}
          </Button>
          <p className="text-center text-xs text-slate-400">Demo admin: admin@demo.com / admin123</p>
        </div>
      </form>
    </div>
  );
};
