import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { useQuery } from '@tanstack/react-query';
import { ReservationCalendar } from '../components/calendar/ReservationCalendar';
import api, { toApiError } from '../lib/api';
import type { Reservation, Table } from '../types/api';
import { ReservationStatus } from '../types/api';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import toast from 'react-hot-toast';

export const CalendarPage = () => {
  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [view, setView] = useState<'day' | 'week'>('day');
  const [tableId, setTableId] = useState<string>('');
  const [status, setStatus] = useState<'all' | ReservationStatus>('all');

  const tablesQuery = useQuery<Table[]>({
    queryKey: ['tables'],
    queryFn: async () => {
      const { data } = await api.get<Table[]>('/tables');
      return data;
    },
  });

  const reservationsQuery = useQuery<Reservation[]>({
    queryKey: ['reservations', 'calendar', date, view, tableId, status],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (view === 'day') {
        params.from = dayjs(date).startOf('day').toISOString();
        params.to = dayjs(date).endOf('day').toISOString();
      } else {
        params.from = dayjs(date).startOf('week').toISOString();
        params.to = dayjs(date).endOf('week').toISOString();
      }
      if (tableId) params.tableId = tableId;
      if (status !== 'all') params.status = status;
      try {
        const { data } = await api.get<Reservation[]>('/reservations', { params });
        return data;
      } catch (error) {
        toast.error(toApiError(error).message);
        return [];
      }
    },
  });

  const tableOptions = useMemo(() => tablesQuery.data ?? [], [tablesQuery.data]);
  const reservations = reservationsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400">Calendario</p>
        <h2 className="text-3xl font-semibold">Disponibilidad y reservas</h2>
      </div>
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-4">
        <div>
          <label className="text-xs font-semibold text-slate-500">Fecha base</label>
          <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Vista</label>
          <div className="flex gap-2">
            <Button type="button" variant={view === 'day' ? 'primary' : 'ghost'} onClick={() => setView('day')} className="w-full">
              Día
            </Button>
            <Button type="button" variant={view === 'week' ? 'primary' : 'ghost'} onClick={() => setView('week')} className="w-full">
              Semana
            </Button>
          </div>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Mesa</label>
          <Select value={tableId} onChange={(event) => setTableId(event.target.value)}>
            <option value="">Todas</option>
            {tableOptions.map((table) => (
              <option key={table.id} value={table.id}>
                Mesa {table.number} · {table.capacity} pax
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Estado</label>
          <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)}>
            <option value="all">Todos</option>
            {Object.values(ReservationStatus).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </Select>
        </div>
      </section>
      <ReservationCalendar tables={tableOptions} reservations={reservations} date={date} view={view} />
    </div>
  );
};
