import Link from 'next/link';
import { LeadForm } from '@/components/LeadForm';
import { servicesApi, ServiceItem } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let services: ServiceItem[] = [];
  let loadError: string | null = null;

  try {
    services = await servicesApi.list(true);
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : 'Não foi possível carregar os serviços.';
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-bold tracking-tight text-white">
            EVOLUX
          </Link>
          <nav className="flex items-center gap-6 text-sm text-slate-300">
            <a href="#servicos" className="hover:text-white">
              Serviços
            </a>
            <Link href="/agendar" className="hover:text-white">
              Agendar
            </Link>
            <a href="#contato" className="hover:text-white">
              Contacto
            </a>
            <Link
              href="/admin/services"
              className="rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-500"
            >
              Painel CMS
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-400">
          Tecnologia &amp; Engenharia de Software
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Sistemas sob medida, APIs escaláveis e automação para o seu negócio.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-slate-400">
          Arquitetura moderna, código limpo e entrega contínua para transformar
          operações complexas em produtos digitais confiáveis.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/agendar"
            className="rounded-md bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Agendar sessão
          </Link>
          <a
            href="#servicos"
            className="rounded-md bg-white px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-slate-200"
          >
            Explorar serviços
          </a>
          <a
            href="#contato"
            className="rounded-md border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-900"
          >
            Falar com a Evolux
          </a>
        </div>
      </section>

      <section id="servicos" className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Nossos Serviços</h2>
            <p className="mt-1 text-sm text-slate-400">
              Dados carregados diretamente da API NestJS + PostgreSQL.
            </p>
          </div>
          <span className="text-sm text-slate-400">
            {services.length}{' '}
            {services.length === 1 ? 'serviço ativo' : 'serviços ativos'}
          </span>
        </div>

        {loadError ? (
          <div className="rounded-lg border border-red-800/60 bg-red-950/40 p-6 text-sm text-red-200">
            {loadError}
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-8 text-center text-slate-400">
            Nenhum serviço ativo cadastrado ainda. Aceda ao{' '}
            <Link href="/admin/services" className="text-blue-400 underline">
              Painel CMS
            </Link>{' '}
            para adicionar o primeiro.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-6"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-blue-400">
                    <span>{service.iconName || 'Serviço'}</span>
                    <span>#{service.displayOrder}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {service.shortDescription}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4 text-xs text-slate-500">
                  <span>/{service.slug}</span>
                  <Link
                    href={`/agendar?service=${encodeURIComponent(service.slug)}`}
                    className="font-medium text-blue-400 hover:underline"
                  >
                    Agendar →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="contato" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Contacto &amp; Orçamento
            </p>
            <h2 className="text-2xl font-bold text-white">
              Vamos tirar o seu projeto do papel
            </h2>
            <p className="text-sm leading-relaxed text-slate-400">
              Preencha os dados ao lado e selecione o serviço de interesse. As
              mensagens são gravadas diretamente na API da Evolux.
            </p>
          </div>

          <div className="lg:col-span-2">
            <LeadForm services={services} />
          </div>
        </div>
      </section>
    </main>
  );
}
