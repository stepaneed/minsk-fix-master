import { createFileRoute, Link } from '@tanstack/react-router';
import { SecondCTA } from '@/components/site/SecondCTA';
import { PromoGrid } from '@/components/site/PromoGrid';

export const Route = createFileRoute('/_site/discounts')({
  head: () => ({
    meta: [
      { title: 'Скидки на ремонт техники — МастерФикс' },
      { name: 'description', content: 'Актуальные скидки на ремонт бытовой техники в Минске.' },
      { property: 'og:title', content: 'Скидки на ремонт техники — МастерФикс' },
      { property: 'og:description', content: 'Актуальные скидки на ремонт бытовой техники в Минске.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { property: 'og:url', content: '/discounts' },
    ],
    links: [{ rel: 'canonical', href: '/discounts' }],
  }),
  component: OffersPage,
});

function OffersPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <nav className="mb-4 text-xs text-muted-foreground" aria-label="Хлебные крошки">
          <Link to="/" className="hover:text-foreground">Главная</Link> · <span className="text-foreground">Скидки</span>
        </nav>
        <h1 className="text-4xl font-semibold tracking-tight">Скидки</h1>
        <PromoGrid view="discount" />
      </section>
      <SecondCTA />
    </>
  );
}
