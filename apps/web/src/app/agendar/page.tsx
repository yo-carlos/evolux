'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AvailabilitySlot,
  bookingsApi,
  servicesApi,
  ServiceItem,
} from '@/lib/api';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AgendarPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [bookingDate, setBookingDate] = useState<string>(getTodayIso);
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(true);

  const [selectedTime, setSelectedTime] = useState<string>('');
  const [serviceSlug, setServiceSlug] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    servicesApi
      .list(true)
      .then((list) => {
        setServices(list);
        const params = new URLSearchParams(window.location.search);
        const preselected = params.get('service');
        if (preselected && list.some((s) => s.slug === preselected)) {
          setServiceSlug(preselected);
        }
      })
      .catch(() => {});
  }, []);

  async function fetchAvailability(dateStr: string) {
    if (!dateStr) return;
    setLoadingSlots(true);
    setErrorMsg(null);
    try {
      const data = await bookingsApi.availability(dateStr);
      setSlots(data.slots);
      setSelectedTime((prev) => {
        const stillFree = data.slots.find(
          (s) => s.startTime === prev && s.available,
        );
        if (stillFree) return prev;
        const firstFree = data.slots.find((s) => s.available);
        return firstFree ? firstFree.startTime : '';
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os horários disponíveis.',
      );
    } finally {
      setLoadingSlots(false);
    }
  }

  useEffect(() => {
    fetchAvailability(bookingDate);
  }, [bookingDate]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedTime) {
      setErrorMsg('Escolha um horário disponível antes de confirmar.');
      return;
    }

    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const created = await bookingsApi.create({
        clientName: clientName.trim(),
        clientEmail: clientEmail.trim(),
        clientPhone: clientPhone.trim() || undefined,
        serviceSlug: serviceSlug || undefined,
        bookingDate,
        startTime: selectedTime,
        notes: notes.trim() || undefined,
      });

      setClientName('');
      setClientEmail('');
      setClientPhone('');
      setNotes('');
      setSuccessMsg(
        `Reserva registada para ${created.bookingDate} das ${created.startTime} às ${created.endTime} (estado: Pendente).`,
      );
      await fetchAvailability(bookingDate);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível concluir a reserva.',
      );
      await fetchAvailability(bookingDate);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-bold tracking-tight text-white">
            EVOLUX
          </Link>
          <nav className="flex items-center gap-6 text-sm text-slate-300">
            <Link href="/" className="hover:text-white">
              Início
            </Link>
            <Link href="/admin/bookings" className="hover:text-white">
              Gerir Reservas
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
          Agendamento Online
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">
          Marcar sessão ou diagnóstico técnico
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Escolha o dia, veja os horários livres em tempo real e reserve a sua janela.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-8 lg:grid-cols-2"
        >
          <div className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Data da sessão *
              </label>
              <input
                type="date"
                required
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="mt-1.5 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-slate-300">
                Horários disponíveis ({bookingDate}) *
              </span>

              {loadingSlots ? (
                <p className="mt-3 text-xs text-slate-400">
                  A consultar disponibilidade...
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {slots.map((slot) => {
                    const isSelected = selectedTime === slot.startTime;
                    return (
                      <button
                        key={slot.startTime}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedTime(slot.startTime)}
                        className={`rounded-lg border px-3 py-2.5 text-left text-xs transition ${
                          !slot.available
                            ? 'cursor-not-allowed border-slate-800 bg-slate-950/50 text-slate-600 line-through'
                            : isSelected
                              ? 'border-blue-500 bg-blue-600 text-white font-semibold'
                              : 'border-slate-700 bg-slate-950 text-slate-200 hover:border-blue-500/60'
                        }`}
                      >
                        <div>
                          {slot.startTime} – {slot.endTime}
                        </div>
                        <div className="mt-0.5 text-[11px] opacity-80">
                          {slot.available ? 'Livre' : 'Ocupado'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Serviço
              </label>
              <select
                value={serviceSlug}
                onChange={(e) => setServiceSlug(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="">Consulta geral / outro</option>
                {services.map((s) => (
                  <option key={s.id} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">
                  Nome completo *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="O seu nome"
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300">
                  E-mail *
                </label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="voce@empresa.com"
                  className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Telefone / WhatsApp
              </label>
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+238 991 23 45"
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">
                Notas / contexto da reunião
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: discussão de arquitetura, integração de APIs..."
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>

            {successMsg && (
              <p className="rounded-md bg-emerald-950/60 p-3 text-xs text-emerald-300">
                {successMsg}
              </p>
            )}
            {errorMsg && (
              <p className="rounded-md bg-red-950/60 p-3 text-xs text-red-300">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !selectedTime}
              className="w-full rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {submitting
                ? 'A confirmar reserva...'
                : selectedTime
                  ? `Confirmar reserva às ${selectedTime}`
                  : 'Sem horários livres nesta data'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
