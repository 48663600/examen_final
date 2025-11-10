import dayjs from 'dayjs';
import clsx from 'clsx';
import type { Reservation, Table } from '../../types/api';
import { ReservationStatus } from '../../types/api';

type Props = {
  tables: Table[];
  reservations: Reservation[];
  date: string;
  view: 'day' | 'week';
};

const hours = Array.from({ length: 12 }, (_, index) => 10 + index); // 10:00 - 21:00

const statusClasses: Record<ReservationStatus, string> = {
  [ReservationStatus.PENDING]: 'bg-yellow-200 text-yellow-900',
  [ReservationStatus.CONFIRMED]: 'bg-green-200 text-green-900',
  [ReservationStatus.CANCELLED]: 'bg-red-200 text-red-900',
  [ReservationStatus.SEATED]: 'bg-blue-200 text-blue-900',
  [ReservationStatus.NO_SHOW]: 'bg-slate-200 text-slate-900',
};

export const ReservationCalendar: React.FC<Props> = ({ tables, reservations, date, view }) => {
  if (!tables.length) {
    return <p className="text-sm text-slate-500">No hay mesas registradas.</p>;
  }

  if (view === 'week') {
    const start = dayjs(date).startOf('week');
    const days = Array.from({ length: 7 }, (_, idx) => start.add(idx, 'day'));
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        {days.map((day) => {
          const dayReservations = reservations.filter((reservation) => dayjs(reservation.startsAt).isSame(day, 'day'));
          return (
            <div key={day.toISOString()} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wide text-slate-400">{day.format('dddd')}</p>
                <span className="text-sm font-semibold">{day.format('DD MMM')}</span>
              </div>
              <div className="mt-3 space-y-2">
                {dayReservations.length === 0 && <p className="text-sm text-slate-400">Sin reservas</p>}
                {dayReservations.map((reservation) => (
                  <article
                    key={reservation.id}
                    className={clsx(
                      'rounded-xl border border-slate-100 p-3 text-sm dark:border-slate-700',
                      statusClasses[reservation.status],
                      'border-none bg-opacity-90',
                    )}
                  >
                    <p className="font-semibold">
                      Mesa {reservation.table.number} · {dayjs(reservation.startsAt).format('HH:mm')}
                    </p>
                    <p className="text-xs">{reservation.customer.fullName}</p>
                    <p className="text-xs">{reservation.partySize} personas</p>
                  </article>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const rows = tables.map((table) => ({
    table,
    reservations: reservations.filter(
      (reservation) => reservation.table.id === table.id && dayjs(reservation.startsAt).isSame(date, 'day'),
    ),
  }));

  return (
    <div className="overflow-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <table className="min-w-full border-collapse">
        <thead>
          <tr>
            <th className="sticky left-0 z-10 bg-white px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 dark:bg-slate-900">
              Mesa
            </th>
            {hours.map((hour) => (
              <th key={hour} className="whitespace-nowrap border-l border-slate-100 px-4 py-3 text-xs font-semibold text-slate-400 dark:border-slate-800">
                {hour}:00
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ table, reservations: tableReservations }) => (
            <tr key={table.id} className="border-t border-slate-100 dark:border-slate-800">
              <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-4 py-3 font-semibold dark:bg-slate-900">
                Mesa {table.number}
                <p className="text-xs text-slate-400">{table.capacity} personas</p>
              </td>
              {hours.map((hour) => (
                <td key={`${table.id}-${hour}`} className="relative h-16 border-l border-slate-100 dark:border-slate-800">
                  {tableReservations
                    .filter((reservation) => {
                      const startHour = dayjs(reservation.startsAt).hour();
                      return startHour === hour;
                    })
                    .map((reservation) => (
                      <div
                        key={reservation.id}
                        className={clsx(
                          'absolute inset-1 rounded-xl px-2 py-1 text-xs font-semibold shadow-sm',
                          statusClasses[reservation.status],
                        )}
                      >
                        <p>{reservation.customer.fullName}</p>
                        <p>
                          {dayjs(reservation.startsAt).format('HH:mm')} - {dayjs(reservation.endsAt).format('HH:mm')}
                        </p>
                      </div>
                    ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
