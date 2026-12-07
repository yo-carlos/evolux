'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { bookingsApi, BookingItem, BookingStatus } from '@/lib/api';

const STATUS_MAP: Record<BookingStatus, { label: string; badge: string }> = {
  PENDING: {
    label: 'Pendente',
    badge: 'bg-amber-950 text-amber-300 border-amber-800/60',
  },
  CONFIRMED: {
    label: 'Confirmado',
    badge: 'bg-emerald-950 text-emerald-300 border-emerald-800/60',
  },
  CANCELLED: {
    label: 'Cancelado',
    badge: 'bg-red-950 text-red-300 border-red-800/60',
  },
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadBookings() {
    setLoading(true);
    setError(null);
    try {
      const data = await bookingsApi.list();
      setBookings(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar reservas.',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleStatusChange(id: string, status: BookingStatus) {
    setUpdatingId(id);
    setError(null);
    try {
      await bookingsApi.updateStatus(id, status);
      setBookings((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item)),
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao atualizar estado.',
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-xl font-bold text-white">
              EVOLUX
            </Link>
            <nav className="flex items-center gap-2 text-xs">
              <Link
                href="/admin/services"
                className="rounded px-2.5 py-1 text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                Serviços
              </Link>
              <Link
                href="/admin/leads"
                className="rounded px-2.5 py-1 text-slate-400 hover:bg-slate-900 hover:text-white"
              >
                Leads
              </Link>
              <Link
                href="/admin/bookings"
                className="rounded bg-slate-800 px-2.5 py-1 font-medium text-white"
              >
                Reservas ({bookings.length})
              </Link>
            </nav>
          </div>
          <Link href="/agendar" className="text-sm text-blue-400 hover:underline">
            Abrir página /agendar
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Reservas &amp; Agendamentos
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Confirme ou cancele sessões agendadas pelos clientes.
            </p>
          </div>
          <button
            type="button"
            onClick={loadBookings}
            className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
          >
            Atualizar lista
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-800/60 bg-red-950/40 p-4 text-xs text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-slate-400">A carregar reservas...</p>
        ) : bookings.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
            Ainda não existem reservas registadas.
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const info = STATUS_MAP[booking.status] ?? STATUS_MAP.PENDING;
              return (
                <article
                  key={booking.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-white">
                          {booking.clientName}
                        </h2>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs ${info.badge}`}
                        >
                          {info.label}
                        </span>
                        <span className="rounded bg-blue-950/70 px-2.5 py-0.5 text-xs font-medium text-blue-300">
                          {booking.bookingDate} • {booking.startTime}–
                          {booking.endTime}
                        </span>
                        {booking.serviceSlug && (
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                            /{booking.serviceSlug}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span>{booking.clientEmail}</span>
                        {booking.clientPhone && <span>• {booking.clientPhone}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-xs text-slate-400">Estado:</label>
                      <select
                        disabled={updatingId === booking.id}
                        value={booking.status}
                        onChange={(e) =>
                          handleStatusChange(
                            booking.id,
                            e.target.value as BookingStatus,
                          )
                        }
                        className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="PENDING">Pendente</option>
                        <option value="CONFIRMED">Confirmado</option>
                        <option value="CANCELLED">Cancelado</option>
                      </select>
                    </div>
                  </div>

                  {booking.notes && (
                    <p className="mt-3 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-300">
                      {booking.notes}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
