'use client';

import { useI18n } from '@/lib/i18n';

export default function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();

  return (
    <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg p-1">
      <button
        onClick={() => setLocale('de')}
        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
          locale === 'de'
            ? 'bg-amber-500 text-slate-950'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        DE
      </button>
      <button
        onClick={() => setLocale('it')}
        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
          locale === 'it'
            ? 'bg-amber-500 text-slate-950'
            : 'text-slate-400 hover:text-slate-200'
        }`}
      >
        IT
      </button>
    </div>
  );
}
