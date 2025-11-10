import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import type { Reservation, OccupancyDay, OccupancyWeek, Table } from '../types/api';
import { ReservationStatus } from '../types/api';
import api, { toApiError } from '../lib/api';
import { StatCard } from '../components/dashboard/StatCard';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import toast from 'react-hot-toast';

export const DashboardPage = () => {
  const today = dayjs().format('YYYY-MM-DD');
  const weekStart = dayjs().startOf('week').format('YYYY-MM-DD');

  const tablesQuery = useQuery<Table[]>({
    queryKey: ['tables'],
    queryFn: async () => (await api.get<Table[]>('/tables')).data,
  });

  const dayReportQuery = useQuery<OccupancyDay>({
    queryKey: ['reports', 'day', today],
    queryFn: async () => (await api.get<OccupancyDay>('/reports/occupancy/day', { params: { date: today } })).data,
  });

  const weekReportQuery = useQuery<OccupancyWeek>({
    queryKey: ['reports', 'week', weekStart],
    queryFn: async () =>
      (await api.get<OccupancyWeek>('/reports/occupancy/week', { params: { start: weekStart } })).data,
  });

  const todayReservationsQuery = useQuery<Reservation[]>({
    queryKey: ['reservations', 'today'],
    queryFn: async () => {
      try {
        return (await api.get<Reservation[]>('/reservations/today')).data;
      } catch (error) {
        toast.error(toApiError(error).message);
        return [];
      }
    },
  });

  const activeTables = tablesQuery.data?.filter((table) => table.isActive).length ?? 0;
  const occupied = todayReservationsQuery.data?.filter((reservation) => reservation.status === ReservationStatus.CONFIRMED).length ?? 0;
  const freeTables = Math.max(activeTables - occupied, 0);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400">Dashboard</p>
        <h2 className="text-3xl font-semibold">Salpicadero en tiempo real</h2>
      </div>
      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Mesas activas" value={activeTables} helper="Disponibles para asignar" />
        <StatCard label="Reservas confirmadas hoy" value={occupied} helper="Eventos en estado confirmado" />
        <StatCard
          label="Ocupación hoy"
          value={`${dayReportQuery.data?.occupancyPercent ?? 0}%`}
          helper={`${dayReportQuery.data?.reservedCount ?? 0} de ${dayReportQuery.data?.totalTables ?? 0} mesas`}
        />
        <StatCard label="Mesas libres" value={freeTables} helper="Listas para walk-ins" />
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        <Card title="Reservas del día">
          <div className="space-y-3">
            {todayReservationsQuery.data?.map((reservation) => (
              <article key={reservation.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                <div>
                  <p className="font-semibold">{reservation.customer.fullName}</p>
                  <p className="text-xs text-slate-500">
                    Mesa {reservation.table.number} · {dayjs(reservation.startsAt).format('HH:mm')} -{' '}
                    {dayjs(reservation.endsAt).format('HH:mm')}
                  </p>
                </div>
                <Badge
                  color={
                    reservation.status === ReservationStatus.CONFIRMED
                      ? 'success'
                      : reservation.status === ReservationStatus.CANCELLED
                      ? 'danger'
                      : 'warning'
                  }
                >
                  {reservation.status}
                </Badge>
              </article>
            ))}
            {(todayReservationsQuery.data?.length ?? 0) === 0 && <p className="text-sm text-slate-500">Sin reservas registradas.</p>}
          </div>
        </Card>
        <Card title="Ocupación por hora" className="lg:col-span-2">
          <div className="space-y-2">
            {dayReportQuery.data?.byHour.map((bucket) => (
              <div key={bucket.hour}>
                <div className="flex items-center justify-between text-xs">
                  <span>{bucket.hour}:00</span>
                  <span>{bucket.count} reservas</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-2 rounded-full bg-brand-500"
                    style={{
                      width: `${Math.min((bucket.count / (tablesQuery.data?.length ?? 1)) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
            {(dayReportQuery.data?.byHour.length ?? 0) === 0 && <p className="text-sm text-slate-500">Sin datos suficientes.</p>}
          </div>
        </Card>
      </section>
      <Card title="Resumen semanal">
        <div className="grid gap-4 md:grid-cols-7">
          {weekReportQuery.data?.days.map((day) => (
            <div key={day.date} className="rounded-xl border border-slate-100 p-3 text-center dark:border-slate-800">
              <p className="text-xs uppercase tracking-wide text-slate-400">{dayjs(day.date).format('dd')}</p>
              <p className="text-lg font-semibold">{day.occupancyPercent}%</p>
              <p className="text-xs text-slate-500">{day.reservedCount} reservas</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-slate-500">
          Ocupación semanal: <span className="font-semibold">{weekReportQuery.data?.weeklyOccupancyPercent ?? 0}%</span>
        </p>
      </Card>
    </div>
  );
};
