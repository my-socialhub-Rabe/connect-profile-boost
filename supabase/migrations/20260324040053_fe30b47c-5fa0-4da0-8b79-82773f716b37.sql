
-- Fix permissive INSERT policy on message_translations
DROP POLICY "Insert translations" ON public.message_translations;
CREATE POLICY "Insert translations" ON public.message_translations FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.messages m
    JOIN public.conversation_participants cp ON cp.conversation_id = m.conversation_id
    WHERE m.id = message_id AND cp.user_id = auth.uid()
  ));
