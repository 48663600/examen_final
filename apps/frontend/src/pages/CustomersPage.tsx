import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import toast from 'react-hot-toast';
import api, { toApiError } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import type { Customer, CustomerHistory, LoyaltyReport, Reservation } from '../types/api';

export const CustomersPage = () => {
  const [query, setQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const customersQuery = useQuery<Customer[]>({
    queryKey: ['customers', 'list', query],
    queryFn: async () => (await api.get<Customer[]>('/customers', { params: { query } })).data,
  });

  const historyQuery = useQuery<Reservation[]>({
    queryKey: ['customers', selectedCustomer?.id, 'history'],
    queryFn: async () => {
      if (!selectedCustomer) return [];
      try {
        const { data } = await api.get<CustomerHistory>(`/customers/${selectedCustomer.id}/history`);
        return data.reservations;
      } catch (error) {
        toast.error(toApiError(error).message);
        return [];
      }
    },
    enabled: Boolean(selectedCustomer),
  });

  const loyaltyQuery = useQuery<LoyaltyReport>({
    queryKey: ['reports', 'loyalty', selectedCustomer?.id],
    queryFn: async () => {
      if (!selectedCustomer) return undefined;
      return (await api.get<LoyaltyReport>(`/reports/loyalty/${selectedCustomer.id}`)).data;
    },
    enabled: Boolean(selectedCustomer),
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-widest text-slate-400">Clientes</p>
        <h2 className="text-3xl font-semibold">Historial y fidelidad</h2>
      </div>
      <section className="grid gap-6 lg:grid-cols-3">
        <Card title="Buscar clientes">
          <Input placeholder="Nombre o correo" value={query} onChange={(event) => setQuery(event.target.value)} />
          <div className="mt-4 max-h-96 space-y-2 overflow-auto">
            {customersQuery.data?.map((customer) => (
              <button
                type="button"
                key={customer.id}
                onClick={() => setSelectedCustomer(customer)}
                className="w-full rounded-xl border border-slate-100 p-3 text-left transition hover:border-brand-300 dark:border-slate-800 dark:hover:border-brand-500"
              >
                <p className="font-semibold">{customer.fullName}</p>
                <p className="text-xs text-slate-500">{customer.email}</p>
                <p className="text-xs text-slate-500">{customer.points} pts</p>
              </button>
            ))}
          </div>
        </Card>
        <Card title="Historial" className="lg:col-span-2">
          {!selectedCustomer && <p className="text-sm text-slate-500">Selecciona un cliente para ver su historial.</p>}
          {selectedCustomer && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                <p className="text-sm uppercase tracking-wide text-slate-400">Cliente seleccionado</p>
                <p className="text-2xl font-semibold">{selectedCustomer.fullName}</p>
                <p className="text-sm text-slate-500">{selectedCustomer.email}</p>
                <p className="text-sm text-slate-500">{selectedCustomer.phone}</p>
                <p className="mt-2 text-sm font-semibold text-brand-600">
                  {loyaltyQuery.data?.totalPoints ?? selectedCustomer.points} puntos acumulados
                </p>
              </div>
              <div className="space-y-3">
                {historyQuery.data?.map((reservation) => (
                  <article key={reservation.id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold">
                          {dayjs(reservation.startsAt).format('DD MMM YYYY')} · {dayjs(reservation.startsAt).format('HH:mm')}
                        </p>
                        <p className="text-xs text-slate-500">
                          Mesa {reservation.table.number} · {reservation.partySize} personas
                        </p>
                      </div>
                      <Badge
                        color={
                          reservation.status === 'CONFIRMED'
                            ? 'success'
                            : reservation.status === 'CANCELLED'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {reservation.status}
                      </Badge>
                    </div>
                    {reservation.notes && <p className="mt-2 text-sm text-slate-500">{reservation.notes}</p>}
                  </article>
                ))}
                {(historyQuery.data?.length ?? 0) === 0 && <p className="text-sm text-slate-500">Sin reservas registradas.</p>}
              </div>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
};
