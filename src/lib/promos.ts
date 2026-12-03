import site from '@/assets/promos/promo-site.png.asset.json';
import students from '@/assets/promos/promo-students.png.asset.json';
import family from '@/assets/promos/promo-large-family.webp.asset.json';
import pensioners from '@/assets/promos/promo-pensioners.webp.asset.json';
import repeat from '@/assets/promos/promo-repeat.webp.asset.json';
import serebryanka from '@/assets/promos/promo-serebryanka.webp.asset.json';
import visit from '@/assets/promos/promo-free-visit.png.asset.json';
import warranty from '@/assets/promos/promo-warranty.png.asset.json';
import all from '@/assets/promos/promo-all.png.asset.json';
import { extractOverlayFromEditParams, type OverlayParams } from '@/lib/image-editor/types';

export type Promo = {
  id: string;
  kind: 'discount' | 'promo';
  value: string;
  title: string;
  description: string;
  note: string;
  image: string | null;
  href: '/promotions' | null;
  showOnHome: boolean;
  overlay?: OverlayParams | null;
  alt?: string | null;
};

export const SEREBRYANKA_ID = '64508a1c-b803-4e2f-8fdc-d7e18b5ab05c';
export const promos: Promo[] = [
  { id: '22dc8ad2-c806-44f7-bd2c-e13801c66b08', kind: 'discount', value: '-5%', title: 'При оформлении заказа через сайт', description: 'Скидка при заказе ремонта онлайн', note: 'Через форму на сайте', image: site.url, href: null, showOnHome: true },
  { id: '28e4a156-d492-4b33-aa80-6139b9b16fef', kind: 'discount', value: '-10%', title: 'Студентам', description: 'Скидка для студентов при предъявлении студенческого', note: 'На любые виды ремонтных работ', image: students.url, href: null, showOnHome: true },
  { id: '2d9a5150-c369-4ce1-8c7f-0a4577eca74e', kind: 'discount', value: '-15%', title: 'Многодетным семьям', description: 'Скидка для многодетных семей при предъявлении удостоверения', note: 'На любые виды ремонтных работ', image: family.url, href: null, showOnHome: true },
  { id: 'f43f7364-2bcc-4495-b71a-c4ce56caf411', kind: 'discount', value: '-20%', title: 'Пенсионерам', description: 'Скидка для пенсионеров при предъявлении удостоверения', note: 'На любые виды ремонтных работ', image: pensioners.url, href: null, showOnHome: true },
  { id: '1cbd8a98-09f6-41d6-9b34-d1ed690624af', kind: 'discount', value: '-10%', title: 'Повторное обращение', description: 'Постоянным клиентам — скидка на следующий ремонт', note: 'В течение 1 года после последнего ремонта', image: repeat.url, href: null, showOnHome: false },
  { id: SEREBRYANKA_ID, kind: 'promo', value: '-10%', title: 'Скидка 10% в Серебрянке', description: 'При заказе ремонта в утреннее или вечернее время', note: 'Для заказов в Серебрянке со временем приезда с 9:00 до 11:00 и с 20:00 до 22:00 (скидка до 30 р.)', image: serebryanka.url, href: null, showOnHome: true },
  { id: '320bb7ca-4833-46a6-ae71-59b75c0c1ba5', kind: 'promo', value: 'Бесплатно', title: 'Бесплатный выезд', description: 'При заказе ремонта выезд бесплатный', note: 'При согласии на ремонт', image: visit.url, href: null, showOnHome: false },
  { id: '87836ccf-4b9b-464e-b4af-9c521593d511', kind: 'promo', value: '-10%', title: 'Скидка 10% на ремонт техники АТЛАНТ', description: 'На любые виды ремонтных работ для техники младше 5 лет', note: '', image: null, href: null, showOnHome: false },
  { id: '04c96d08-b705-41ff-a8d2-1759a593440f', kind: 'promo', value: 'Бесплатно', title: 'Бесплатная диагностика', description: 'При заказе ремонта диагностика бесплатно', note: 'При согласии на ремонт', image: null, href: null, showOnHome: false },
  { id: 'f17b356d-ac3f-4dd8-bde8-0d1cb2bee8e4', kind: 'promo', value: '12 месяцев', title: 'Гарантия 1 год', description: 'Расширенная гарантия на все работы и запчасти', note: 'На все виды работ, связанные с заменой агрегатов', image: warranty.url, href: null, showOnHome: false },
];

export const allPromosCard: Promo = { id: 'all-promos', kind: 'promo', value: '', title: 'Все скидки и акции', description: '', note: '', image: all.url, href: '/promotions', showOnHome: false };

export type PromoRecord = {
  id: string; title: string; benefit: string | null; description: string | null;
  conditions: string | null; image_url: string | null; is_active: boolean;
  is_featured: boolean; sort_order: number;
  edit_params?: unknown;
  alt?: string | null;
};

export function mergePromos(discounts: PromoRecord[], promotions: PromoRecord[]): Promo[] {
  const rows = [...discounts.map(row => ({ ...row, kind: 'discount' as const })), ...promotions.map(row => ({ ...row, kind: 'promo' as const }))];
  return rows.filter(row => row.is_active).map(row => {
    const original = promos.find(p => p.id === row.id);
    return { id: row.id, kind: row.kind, value: row.benefit ?? original?.value ?? '', title: row.title,
      description: row.description ?? original?.description ?? '', note: row.conditions ?? original?.note ?? '',
      image: row.image_url, href: original?.href ?? null, showOnHome: row.is_featured,
      overlay: extractOverlayFromEditParams(row.edit_params),
      alt: row.alt ?? null,
      order: row.sort_order, defaultOrder: original ? promos.indexOf(original) : promos.length };
  }).sort((a, b) => a.order - b.order || a.defaultOrder - b.defaultOrder);
}

export function selectPromos(items: Promo[], view: 'home' | Promo['kind']): Promo[] {
  if (view === 'home') return items.filter(item => item.showOnHome).slice(0, 5);
  return items.filter(item => item.kind === view);
}