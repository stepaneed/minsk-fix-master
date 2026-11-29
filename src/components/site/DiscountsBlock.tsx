import { PromoGrid } from './PromoGrid';
import { Reveal } from './Reveal';

export function DiscountsBlock() {
  return (
    <section className="bg-secondary py-16">
      <div className="mx-auto max-w-6xl px-4">
        <Reveal><h2 className="text-3xl font-semibold tracking-tight">Скидки и акции</h2></Reveal>
        <PromoGrid view="home" />
      </div>
    </section>
  );
}
