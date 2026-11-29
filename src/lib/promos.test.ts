import { describe, expect, test } from 'bun:test';
import { mergePromos, promos, selectPromos, SEREBRYANKA_ID } from './promos';

describe('promo selection', () => {
  test('home includes exactly the five requested offers', () => {
    expect(selectPromos(promos, 'home').map(p => p.id)).toEqual([
      '22dc8ad2-c806-44f7-bd2c-e13801c66b08', '28e4a156-d492-4b33-aa80-6139b9b16fef',
      '2d9a5150-c369-4ce1-8c7f-0a4577eca74e', 'f43f7364-2bcc-4495-b71a-c4ce56caf411', SEREBRYANKA_ID,
    ]);
  });
  test('discounts contain five discount offers', () => {
    const items = selectPromos(promos, 'discount');
    expect(items).toHaveLength(5);
    expect(items.every(p => p.kind === 'discount')).toBe(true);
  });
  test('promotions contain five promo offers', () => {
    const items = selectPromos(promos, 'promo');
    expect(items).toHaveLength(5);
    expect(items.every(p => p.kind === 'promo')).toBe(true);
  });
  test('admin controls images, active state and featured state', () => {
    const first = promos[0];
    if (!first) throw new Error('Missing first offer');
    const row = { id: first.id, title: first.title, benefit: '-5%', description: null, conditions: null, image_url: '/api/public/media/test-image', is_active: true, is_featured: false, sort_order: 0 };
    expect(mergePromos([row], [])[0]?.image).toBe('/api/public/media/test-image');
    expect(selectPromos(mergePromos([row], []), 'home')).toHaveLength(0);
    expect(mergePromos([{ ...row, is_active: false }], [])).toHaveLength(0);
  });
});