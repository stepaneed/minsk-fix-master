import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mergePromos, promos, selectPromos, SEREBRYANKA_ID } from './promos';

describe('promo selection', () => {
  test('home includes exactly the five requested offers', () => {
    assert.deepEqual(selectPromos(promos, 'home').map(p => p.id), [
      '22dc8ad2-c806-44f7-bd2c-e13801c66b08', '28e4a156-d492-4b33-aa80-6139b9b16fef',
      '2d9a5150-c369-4ce1-8c7f-0a4577eca74e', 'f43f7364-2bcc-4495-b71a-c4ce56caf411', SEREBRYANKA_ID,
    ]);
  });
  test('discounts contain five discount offers', () => {
    const items = selectPromos(promos, 'discount');
    assert.equal(items.length, 5);
    assert.equal(items.every(p => p.kind === 'discount'), true);
  });
  test('promotions contain five promo offers', () => {
    const items = selectPromos(promos, 'promo');
    assert.equal(items.length, 5);
    assert.equal(items.every(p => p.kind === 'promo'), true);
  });
  test('admin controls images, active state and featured state', () => {
    const first = promos[0];
    if (!first) throw new Error('Missing first offer');
    const row = { id: first.id, title: first.title, benefit: '-5%', description: null, conditions: null, image_url: '/api/public/media/test-image', is_active: true, is_featured: false, sort_order: 0 };
    assert.equal(mergePromos([row], [])[0]?.image, '/api/public/media/test-image');
    assert.equal(selectPromos(mergePromos([row], []), 'home').length, 0);
    assert.equal(mergePromos([{ ...row, is_active: false }], []).length, 0);
  });
});