import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api, { toApiError } from '../../lib/api';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Select } from '../ui/Select';
import type { AvailabilityResponse, Customer, Table } from '../../types/api';
import { queryClient } from '../../lib/queryClient';

const schema = z
  .object({
    mode: z.enum(['existing', 'new']),
    customerId: z.string().optional(),
    fullName: z.string().min(3).optional(),
    email: z.string().email().optional(),
    phone: z.string().min(8).optional(),
    partySize: z.number().int().min(1),
    date: z.string(),
    start: z.string(),
    end: z.string(),
    tableId: z.string().uuid(),
    notes: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.mode === 'existing') {
        return Boolean(data.customerId);
      }
      return Boolean(data.fullName && data.email && data.phone);
    },
    { message: 'Datos de cliente incompletos', path: ['mode'] },
  );

type FormValues = z.infer<typeof schema>;

export const ReservationForm = () => {
  const [customerSearch, setCustomerSearch] = useState('');
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      mode: 'existing',
      date: dayjs().format('YYYY-MM-DD'),
      start: '12:00',
      end: '13:00',
      partySize: 2,
    },
  });

  const mode = watch('mode');
  const date = watch('date');
  const start = watch('start');
  const end = watch('end');
  const partySize = watch('partySize');

  const customersQuery = useQuery<Customer[]>({
    queryKey: ['customers', customerSearch],
    queryFn: async () => {
      const { data } = await api.get<Customer[]>('/customers', { params: { query: customerSearch } });
      return data;
    },
    enabled: customerSearch.length > 2,
  });

  const availabilityQuery = useQuery<AvailabilityResponse>({
    queryKey: ['availability', date, start, end, partySize],
    queryFn: async () => {
      const params = {
        date,
        from: start,
        to: end,
        partySize,
      };
      const { data } = await api.get<AvailabilityResponse>('/availability', { params });
      return data;
    },
    enabled: Boolean(date && start && end && partySize),
  });

  const tables: Table[] = useMemo(
    () => availabilityQuery.data?.tables ?? availabilityQuery.data?.availableTables ?? [],
    [availabilityQuery.data],
  );

  const createReservation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload: Record<string, unknown> = {
        tableId: values.tableId,
        startsAt: dayjs(`${values.date} ${values.start}`).toISOString(),
        endsAt: dayjs(`${values.date} ${values.end}`).toISOString(),
        partySize: values.partySize,
        notes: values.notes,
        status: 'CONFIRMED',
      };
      if (values.mode === 'existing') {
        payload.customerId = values.customerId;
      } else {
        payload.newCustomer = {
          fullName: values.fullName,
          email: values.email,
          phone: values.phone,
        };
      }
      const { data } = await api.post('/reservations', payload);
      return data;
    },
    onSuccess: () => {
      toast.success('Reserva creada y confirmada');
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      reset();
    },
    onError: (error) => {
      toast.error(toApiError(error).message);
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createReservation.mutateAsync(values);
    } catch {
      // handled via onError; swallow to avoid bubbling into react-hook-form
    }
  });

  useEffect(() => {
    if (mode === 'new') {
      setValue('customerId', '');
    }
  }, [mode, setValue]);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" {...register('customerId')} />
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400">Nueva reserva</p>
        <h2 className="text-3xl font-semibold">Datos del cliente</h2>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="radio" value="existing" {...register('mode')} /> Cliente existente
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="radio" value="new" {...register('mode')} /> Nuevo cliente
          </label>
          {errors.mode && <p className="text-xs text-red-600">{errors.mode.message}</p>}
        </div>
        {mode === 'existing' ? (
          <div className="mt-4 space-y-3">
            <Input placeholder="Buscar por nombre o correo" value={customerSearch} onChange={(event) => setCustomerSearch(event.target.value)} />
            {customerSearch.length > 2 && (
              <div className="max-h-48 overflow-auto rounded-xl border border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-800/50">
                {customersQuery.isFetching && <p className="text-xs text-slate-500">Buscando…</p>}
                {customersQuery.data?.map((customer) => (
                  <button
                    type="button"
                    key={customer.id}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-white dark:hover:bg-slate-900"
                    onClick={() => {
                      setValue('customerId', customer.id);
                      setCustomerSearch(customer.fullName);
                    }}
                  >
                    <p className="font-semibold">{customer.fullName}</p>
                    <p className="text-xs text-slate-500">{customer.email}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-xs uppercase text-slate-500">Nombre completo</label>
              <Input {...register('fullName')} />
              {errors.fullName && <p className="text-xs text-red-600">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="text-xs uppercase text-slate-500">Correo</label>
              <Input type="email" {...register('email')} />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="text-xs uppercase text-slate-500">Teléfono</label>
              <Input type="tel" {...register('phone')} />
              {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">Detalles de la reserva</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div>
            <label className="text-xs uppercase text-slate-500">Fecha</label>
            <Input type="date" {...register('date')} />
            {errors.date && <p className="text-xs text-red-600">{errors.date.message}</p>}
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Inicio</label>
            <Input type="time" step={900} {...register('start')} />
            {errors.start && <p className="text-xs text-red-600">{errors.start.message}</p>}
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Fin</label>
            <Input type="time" step={900} {...register('end')} />
            {errors.end && <p className="text-xs text-red-600">{errors.end.message}</p>}
          </div>
          <div>
            <label className="text-xs uppercase text-slate-500">Personas</label>
            <Input type="number" min={1} {...register('partySize', { valueAsNumber: true })} />
            {errors.partySize && <p className="text-xs text-red-600">{errors.partySize.message}</p>}
          </div>
          <div className="md:col-span-2">
            <label className="text-xs uppercase text-slate-500">Mesa disponible</label>
            <Select {...register('tableId')}>
              <option value="">Selecciona</option>
              {tables.map((table) => (
                <option key={table.id} value={table.id}>
                  Mesa {table.number} · {table.capacity} pax · {table.location}
                </option>
              ))}
            </Select>
            {tables.length === 0 && (
              <p className="text-xs text-amber-600">No hay mesas disponibles para los filtros seleccionados.</p>
            )}
            {availabilityQuery.isFetching && <p className="text-xs text-slate-500">Verificando disponibilidad…</p>}
            {availabilityQuery.data?.suggestedStart && (
              <p className="text-xs text-green-600">
                Sugerido: {dayjs(availabilityQuery.data.suggestedStart).format('HH:mm')} (Mesa{' '}
                {availabilityQuery.data?.suggestedSlot?.table.number ?? ''})
              </p>
            )}
            {errors.tableId && <p className="text-xs text-red-600">{errors.tableId.message}</p>}
          </div>
          <div className="md:col-span-3">
            <label className="text-xs uppercase text-slate-500">Notas</label>
            <Textarea rows={3} {...register('notes')} />
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={isSubmitting || createReservation.isPending}>
            {createReservation.isPending ? 'Guardando…' : 'Confirmar reserva'}
          </Button>
        </div>
      </div>
    </form>
  );
};
