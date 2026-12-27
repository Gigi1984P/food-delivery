'use client';

import { useI18n } from '@/lib/i18n';

export default function LanguageSwitcher() {
  const { locale } = useI18n();

  return (
    <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-lg p-1">
      <span className="px-3 py-1 rounded-md text-sm font-medium bg-amber-500 text-slate-950">
        IT
      </span>
    </div>
  );
}
