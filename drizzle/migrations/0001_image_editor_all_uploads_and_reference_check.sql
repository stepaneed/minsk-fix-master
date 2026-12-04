ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS original_url text, ADD COLUMN IF NOT EXISTS edit_params jsonb, ADD COLUMN IF NOT EXISTS alt text;
ALTER TABLE public.media ADD COLUMN IF NOT EXISTS original_url text, ADD COLUMN IF NOT EXISTS edit_params jsonb, ADD COLUMN IF NOT EXISTS alt text, ADD COLUMN IF NOT EXISTS image_url text;
CREATE OR REPLACE FUNCTION public.image_editor_url_in_use(image_url_to_check text) RETURNS boolean LANGUAGE plpgsql STABLE SECURITY INVOKER SET search_path = public AS $$
BEGIN
 IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN RAISE EXCEPTION 'Administrator required'; END IF;
 RETURN EXISTS (
 SELECT 1 FROM public.service_types WHERE image_url_to_check IN (icon_url, cover_url, original_url, icon_original_url)
 UNION ALL SELECT 1 FROM public.extra_services WHERE image_url_to_check IN (icon_url, cover_url, original_url, icon_original_url)
 UNION ALL SELECT 1 FROM public.brands WHERE image_url_to_check IN (logo_url, original_url)
 UNION ALL SELECT 1 FROM public.discounts WHERE image_url_to_check IN (image_url, original_url)
 UNION ALL SELECT 1 FROM public.promotions WHERE image_url_to_check IN (image_url, original_url)
 UNION ALL SELECT 1 FROM public.articles WHERE image_url_to_check IN (image_url, original_url)
 UNION ALL SELECT 1 FROM public.product_images WHERE image_url_to_check IN (url, original_url)
 UNION ALL SELECT 1 FROM public.media WHERE image_url_to_check IN (image_url, original_url)
 );
END $$;
REVOKE ALL ON FUNCTION public.image_editor_url_in_use(text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.image_editor_url_in_use(text) TO authenticated;