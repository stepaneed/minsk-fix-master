import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { mergePromos, type Promo } from './promos';

export function usePromos() {
  return useQuery({
    queryKey: ['promos'],
    queryFn: async (): Promise<Promo[]> => {
      const [discounts, promotions] = await Promise.all([
        supabase.from('discounts').select('*').order('sort_order'),
        supabase.from('promotions').select('*').order('sort_order'),
      ]);
      if (discounts.error) throw discounts.error;
      if (promotions.error) throw promotions.error;
      return mergePromos(discounts.data ?? [], promotions.data ?? []);
    },
  });
}