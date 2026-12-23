DROP POLICY IF EXISTS public_read ON public.media_library;
REVOKE SELECT ON public.media_library FROM anon;
DROP POLICY IF EXISTS public_read ON public.site_settings;
CREATE POLICY public_read ON public.site_settings FOR SELECT TO anon USING (id = 'main');