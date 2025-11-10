import { useForm } from 'react-hook-form';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api, { toApiError } from '../lib/api';
import type { Table } from '../types/api';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { queryClient } from '../lib/queryClient';

type TableFormValues = {
  number: number;
  capacity: number;
  location: string;
};

export const TablesPage = () => {
  const {
    register,
    reset,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<TableFormValues>({
    defaultValues: {
      number: 1,
      capacity: 2,
      location: 'Salón',
    },
  });

  const tablesQuery = useQuery<Table[]>({
    queryKey: ['tables'],
    queryFn: async () => (await api.get<Table[]>('/tables')).data,
  });

  const createTable = useMutation({
    mutationFn: async (values: TableFormValues) => api.post('/tables', values),
    onSuccess: () => {
      toast.success('Mesa creada');
      queryClient.invalidateQueries({ queryKey: ['tables'] });
      reset();
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const updateTable = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<TableFormValues & { isActive: boolean }> }) =>
      api.patch(`/tables/${id}`, payload),
    onSuccess: () => {
      toast.success('Mesa actualizada');
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const deleteTable = useMutation({
    mutationFn: async (id: string) => api.delete(`/tables/${id}`),
    onSuccess: () => {
      toast.success('Mesa eliminada');
      queryClient.invalidateQueries({ queryKey: ['tables'] });
    },
    onError: (error) => toast.error(toApiError(error).message),
  });

  const onSubmit = handleSubmit(async (values) => {
    await createTable.mutateAsync(values);
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400">Mesas</p>
        <h2 className="text-3xl font-semibold">Gestiona la sala</h2>
      </div>
      <Card title="Agregar mesa">
        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="text-xs uppercase text-slate-500">Número</label>
            <Input type="number" min={1} {...register('number', { valueAsNumber: true })} />
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Capacidad</label>
            <Input type="number" min={1} {...register('capacity', { valueAsNumber: true })} />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs uppercase text-slate-500">Ubicación</label>
            <Input {...register('location')} />
          </div>
          <div className="md:col-span-4 flex justify-end">
            <Button type="submit" disabled={isSubmitting || createTable.isPending}>
              {createTable.isPending ? 'Guardando…' : 'Guardar'}
            </Button>
          </div>
        </form>
      </Card>
      <Card title="Listado">
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="py-2">Mesa</th>
                <th>Capacidad</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {tablesQuery.data?.map((table) => (
                <tr key={table.id} className="border-t border-slate-100 dark:border-slate-800">
                  <td className="py-3 font-semibold">#{table.number}</td>
                  <td>{table.capacity}</td>
                  <td>{table.location}</td>
                  <td>
                    <span className={`rounded-full px-2 py-1 text-xs ${table.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {table.isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td className="flex gap-2 py-3">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        updateTable.mutate({
                          id: table.id,
                          payload: { isActive: !table.isActive },
                        })
                      }
                    >
                      {table.isActive ? 'Desactivar' : 'Activar'}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => updateTable.mutate({ id: table.id, payload: { capacity: table.capacity + 1 } })}
                    >
                      +1 Pax
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => deleteTable.mutate(table.id)}>
                      Eliminar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
