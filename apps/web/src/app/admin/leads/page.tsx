'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { leadsApi, LeadItem, LeadStatus } from '@/lib/api';

const STATUS_LABELS: Record<LeadStatus, { label: string; badge: string }> = {
  NEW: { label: 'Novo', badge: 'bg-blue-950 text-blue-300 border-blue-800/60' },
  CONTACTED: {
    label: 'Contactado',
    badge: 'bg-amber-950 text-amber-300 border-amber-800/60',
  },
  QUALIFIED: {
    label: 'Qualificado',
    badge: 'bg-emerald-950 text-emerald-300 border-emerald-800/60',
  },
  ARCHIVED: {
    label: 'Arquivado',
    badge: 'bg-slate-800 text-slate-400 border-slate-700',
  },
};

export default function LeadsAdminPage() {
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadLeads() {
    setLoading(true);
    setError(null);
    try {
      const data = await leadsApi.list();
      setLeads(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar leads.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function handleStatusChange(id: string, status: LeadStatus) {
    setUpdatingId(id);
    setError(null);
    try {
      await leadsApi.updateStatus(id, status);
      setLeads((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar status.');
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
                className="rounded bg-slate-800 px-2.5 py-1 font-medium text-white"
              >
                Leads ({leads.length})
              </Link>
            </nav>
          </div>
          <Link href="/" className="text-sm text-blue-400 hover:underline">
            Ver site público
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-6 px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Leads Recebidos</h1>
            <p className="mt-1 text-sm text-slate-400">
              Pedidos de orçamento e contacto enviados pelo site institucional.
            </p>
          </div>
          <button
            type="button"
            onClick={loadLeads}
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
          <p className="text-sm text-slate-400">A carregar leads...</p>
        ) : leads.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
            Ainda não existem leads registados.
          </div>
        ) : (
          <div className="space-y-4">
            {leads.map((lead) => {
              const statusInfo = STATUS_LABELS[lead.status] ?? STATUS_LABELS.NEW;

              return (
                <article
                  key={lead.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-white">{lead.name}</h2>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs ${statusInfo.badge}`}
                        >
                          {statusInfo.label}
                        </span>
                        {lead.serviceSlug && (
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs text-blue-300">
                            /{lead.serviceSlug}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span>{lead.email}</span>
                        {lead.phone && <span>• {lead.phone}</span>}
                        {lead.company && <span>• {lead.company}</span>}
                        <span>
                          • {new Date(lead.createdAt).toLocaleString('pt-PT')}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-xs text-slate-400">Estado:</label>
                      <select
                        disabled={updatingId === lead.id}
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(
                            lead.id,
                            e.target.value as LeadStatus,
                          )
                        }
                        className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                      >
                        <option value="NEW">Novo</option>
                        <option value="CONTACTED">Contactado</option>
                        <option value="QUALIFIED">Qualificado</option>
                        <option value="ARCHIVED">Arquivado</option>
                      </select>
                    </div>
                  </div>

                  <p className="mt-4 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3.5 text-sm leading-relaxed text-slate-300">
                    {lead.message}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
