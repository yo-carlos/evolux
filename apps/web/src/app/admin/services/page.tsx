'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { servicesApi, ServiceItem } from '@/lib/api';

function toSlug(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default function ServicesAdminPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [shortDescription, setShortDescription] = useState('');
  const [iconName, setIconName] = useState('Code2');
  const [displayOrder, setDisplayOrder] = useState(1);

  async function loadServices() {
    setLoading(true);
    setError(null);
    try {
      const data = await servicesApi.list(false);
      setServices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao buscar serviços.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadServices();
  }, []);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugTouched) {
      setSlug(toSlug(value));
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    setError(null);

    try {
      await servicesApi.create({
        title: title.trim(),
        slug: (slug.trim() || toSlug(title)).trim(),
        shortDescription: shortDescription.trim(),
        iconName: iconName.trim() || undefined,
        displayOrder: Number(displayOrder) || 0,
        isActive: true,
      });

      setTitle('');
      setSlug('');
      setSlugTouched(false);
      setShortDescription('');
      setDisplayOrder(services.length + 1);
      setFeedback('Serviço criado com sucesso.');
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar serviço.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleActive(service: ServiceItem) {
    setFeedback(null);
    setError(null);
    try {
      await servicesApi.update(service.id, { isActive: !service.isActive });
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar status.');
    }
  }

  async function handleDelete(id: string) {
    setFeedback(null);
    setError(null);
    try {
      await servicesApi.remove(id);
      setFeedback('Serviço removido.');
      await loadServices();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir serviço.');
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
            <span className="rounded bg-slate-800 px-2.5 py-0.5 text-xs text-slate-300">
              CMS / Serviços
            </span>
          </div>
          <Link href="/" className="text-sm text-blue-400 hover:underline">
            Ver site público
          </Link>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-3">
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-slate-800 bg-slate-900/60 p-6 lg:col-span-1 h-fit"
        >
          <h1 className="text-lg font-bold text-white">Novo Serviço</h1>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Título
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Ex: Automação & Integração de APIs"
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Slug
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value);
              }}
              placeholder="automacao-integracao-apis"
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Descrição curta
            </label>
            <textarea
              required
              rows={3}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="Resumo objetivo do serviço exibido no site."
              className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Ícone
              </label>
              <input
                type="text"
                value={iconName}
                onChange={(e) => setIconName(e.target.value)}
                placeholder="Code2"
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300">
                Ordem
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          {feedback && (
            <p className="rounded bg-emerald-950/60 p-2.5 text-xs text-emerald-300">
              {feedback}
            </p>
          )}
          {error && (
            <p className="rounded bg-red-950/60 p-2.5 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
          >
            {submitting ? 'Salvando...' : 'Cadastrar Serviço'}
          </button>
        </form>

        <section className="space-y-4 lg:col-span-2">
          <h2 className="text-lg font-bold text-white">Serviços Cadastrados</h2>

          {loading ? (
            <p className="text-sm text-slate-400">Carregando...</p>
          ) : services.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-sm text-slate-400">
              Nenhum serviço encontrado.
            </div>
          ) : (
            <div className="space-y-3">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">
                        {service.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${
                          service.isActive
                            ? 'bg-emerald-950 text-emerald-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {service.isActive ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      {service.shortDescription}
                    </p>
                    <span className="mt-1 block text-[11px] text-slate-500">
                      /{service.slug} • ordem {service.displayOrder}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(service)}
                      className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                    >
                      {service.isActive ? 'Desativar' : 'Ativar'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(service.id)}
                      className="rounded-md border border-red-900/70 bg-red-950/40 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-900/50"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
