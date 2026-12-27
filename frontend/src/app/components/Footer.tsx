'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n';

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="bg-slate-950 border-t border-slate-800 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="md:col-span-1">
            <Link href="/" className="text-xl font-bold text-amber-400 mb-3 block">Food Delivery</Link>
            <p className="text-slate-500 text-sm leading-relaxed">{t('footer.tagline')}</p>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 mb-4">{t('footer.discover')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/restaurants" className="text-slate-500 hover:text-amber-400 transition-colors">{t('footer.restaurants')}</Link></li>
              <li><Link href="/register-restaurant" className="text-slate-500 hover:text-amber-400 transition-colors">{t('footer.register_restaurant')}</Link></li>
              <li><Link href="/login" className="text-slate-500 hover:text-amber-400 transition-colors">{t('navbar.login')}</Link></li>
              <li><Link href="/register" className="text-slate-500 hover:text-amber-400 transition-colors">{t('navbar.register')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/impressum" className="text-slate-500 hover:text-amber-400 transition-colors">{t('footer.impressum')}</Link></li>
              <li><Link href="/datenschutz" className="text-slate-500 hover:text-amber-400 transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link href="#" className="text-slate-500 hover:text-amber-400 transition-colors">{t('footer.tos')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-200 mb-4">{t('footer.contact')}</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li>info@gianluigi-plantone.de</li>
              <li>Rauhe Hardt 1c</li>
              <li>58642 Iserlohn</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-600">{t('footer.copyright', { year: new Date().getFullYear() })}</p>
          <div className="flex gap-6 text-sm">
            <Link href="/impressum" className="text-slate-500 hover:text-amber-400 transition-colors">{t('footer.impressum')}</Link>
            <Link href="/datenschutz" className="text-slate-500 hover:text-amber-400 transition-colors">{t('footer.privacy')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
