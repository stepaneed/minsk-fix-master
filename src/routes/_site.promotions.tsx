import { createFileRoute, Link } from '@tanstack/react-router';
import { SecondCTA } from '@/components/site/SecondCTA';
import { PromoGrid } from '@/components/site/PromoGrid';

export const Route = createFileRoute('/_site/promotions')({
  head: () => ({
    meta: [
      { title: 'Акции на ремонт техники — МастерФикс' },
      { name: 'description', content: 'Актуальные акции на ремонт техники в Минске.' },
      { property: 'og:title', content: 'Акции на ремонт техники — МастерФикс' },
      { property: 'og:description', content: 'Актуальные акции на ремонт техники в Минске.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { property: 'og:url', content: '/promotions' },
    ],
    links: [{ rel: 'canonical', href: '/promotions' }],
  }),
  component: OffersPage,
});

function OffersPage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-16">
        <nav className="mb-4 text-xs text-muted-foreground" aria-label="Хлебные крошки">
          <Link to="/" className="hover:text-foreground">Главная</Link> · <span className="text-foreground">Акции</span>
        </nav>
        <h1 className="text-4xl font-semibold tracking-tight">Акции</h1>
        <PromoGrid view="promo" />
      </section>
      <SecondCTA />
    </>
  );
}
