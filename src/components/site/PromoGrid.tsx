import { usePromos } from '@/lib/usePromos';
import { allPromosCard, selectPromos, type Promo } from '@/lib/promos';
import { Skeleton } from '@/components/ui/skeleton';
import { PromoCard } from './PromoCard';

export function PromoGrid({ view }: { view: 'home' | Promo['kind'] }) {
  const { data, isPending, isError } = usePromos();
  if (isPending) return <div className="promo-grid">{Array.from({ length: view === 'home' ? 6 : 5 }, (_, i) => <Skeleton key={i} className="aspect-[8/7] rounded-[24px]" />)}</div>;
  if (isError) return <p className="text-muted-foreground mt-8">Не удалось загрузить предложения. Попробуйте обновить страницу.</p>;
  const items = selectPromos(data ?? [], view);
  if (!items.length) return <p className="text-muted-foreground mt-8">Активных предложений пока нет. Загляните позже.</p>;
  return <div className="promo-grid">{items.map((promo, i) => <PromoCard key={promo.id} promo={promo} eager={i < 3} />)}{view === 'home' && <PromoCard promo={allPromosCard} />}</div>;
}