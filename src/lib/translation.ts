import { supabase } from '@/integrations/supabase/client';

const LANGUAGE_NAMES: Record<string, string> = {
  fr: 'Français', en: 'English', es: 'Español', de: 'Deutsch', pt: 'Português',
  it: 'Italiano', ar: 'العربية', zh: '中文', ja: '日本語', ko: '한국어',
  ru: 'Русский', hi: 'हिन्दी', nl: 'Nederlands', pl: 'Polski', tr: 'Türkçe',
  sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', el: 'Ελληνικά',
};

const LANGUAGE_FLAGS: Record<string, string> = {
  fr: '🇫🇷', en: '🇬🇧', es: '🇪🇸', de: '🇩🇪', pt: '🇵🇹',
  it: '🇮🇹', ar: '🇸🇦', zh: '🇨🇳', ja: '🇯🇵', ko: '🇰🇷',
  ru: '🇷🇺', hi: '🇮🇳', nl: '🇳🇱', pl: '🇵🇱', tr: '🇹🇷',
  sv: '🇸🇪', da: '🇩🇰', no: '🇳🇴', fi: '🇫🇮', el: '🇬🇷',
};

export function getLanguageName(code: string): string {
  return LANGUAGE_NAMES[code] || code;
}

export function getLanguageFlag(code: string): string {
  return LANGUAGE_FLAGS[code] || '🌐';
}

export const SUPPORTED_LANGUAGES = Object.entries(LANGUAGE_NAMES).map(([code, name]) => ({
  code, name, flag: LANGUAGE_FLAGS[code] || '🌐',
}));

export async function translateMessage(text: string, targetLanguage: string): Promise<{
  detected_language: string;
  translated_text: string;
}> {
  const { data, error } = await supabase.functions.invoke('translate', {
    body: { text, targetLanguage },
  });

  if (error) throw error;
  return data;
}
