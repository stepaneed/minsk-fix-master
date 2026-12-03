import { Link } from '@tanstack/react-router';
import { ArrowRight, Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { buildOverlayGradient } from '@/lib/image-editor/types';
import { SEREBRYANKA_ID, type Promo } from '@/lib/promos';
import { cn } from '@/lib/utils';

export function PromoCard({ promo, eager = false }: { promo: Promo; eager?: boolean }) {
  const isAll = promo.id === 'all-promos';
  const isTimed = promo.id === SEREBRYANKA_ID;
  const customOverlay = !isAll ? buildOverlayGradient(promo.overlay) : undefined;
  return (
    <article className={cn('promo-card group', isAll && 'promo-card-all', isTimed && 'promo-card-timed')}>
      {promo.image && <img src={promo.image} alt={promo.alt || `Фон предложения «${promo.title}»`} loading={eager ? 'eager' : 'lazy'} className="promo-image" />}
      <div className="promo-veil" style={customOverlay ? { background: customOverlay } : undefined} />
      <div className="promo-content">
        {!isAll && <span className="promo-label">{promo.kind === 'discount' ? 'СКИДКА' : 'АКЦИЯ'}</span>}
        {promo.value && <div className={cn('promo-value', promo.value.length > 5 && 'promo-value-long')}>{promo.value}</div>}
        <h3 className="promo-title">{promo.title}</h3>
        {promo.description && <p className="promo-description">{promo.description}</p>}
        {isAll && promo.href && <Button asChild variant="secondary" className="promo-all-button"><Link to={promo.href}>Перейти к акциям <ArrowRight aria-hidden="true" /></Link></Button>}
      </div>
      {!isTimed && promo.note && <p className="promo-note">{promo.note}</p>}
      {isTimed && <div className="promo-time"><Clock3 aria-hidden="true" className="size-4 shrink-0" /><div><span>с 9:00 до 11:00 и с 20:00 до 22:00</span><span className="promo-time-note">Для заказов в Серебрянке · скидка до 30 р.</span></div></div>}
      {!isAll && promo.href && <Link to={promo.href} className="promo-card-link" aria-label={promo.title} />}
    </article>
  );
}