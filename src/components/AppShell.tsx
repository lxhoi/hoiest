'use client';

import {useEffect, useState} from 'react';
import Image from 'next/image';
import {Mail, PanelLeft} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/routing';
import {SIDEBAR_COOKIE} from '@/lib/sidebar';
import Sidebar from './Sidebar';

interface Props {
  children: React.ReactNode;
  defaultCollapsed: boolean;
  projectCount: number;
}

export default function AppShell({children, defaultCollapsed, projectCount}: Props) {
  const t = useTranslations('sidebar');
  const tNav = useTranslations('nav');
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [open, setOpen] = useState(false);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `${SIDEBAR_COOKIE}=${next ? '1' : '0'}; path=/; max-age=31536000; samesite=lax`;
  };

  useEffect(() => {
    if (!open) return;

    const close = () => setOpen(false);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const desktop = window.matchMedia('(min-width: 1024px)');

    window.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', close);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', close);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div className="shell" data-collapsed={collapsed} data-open={open}>
      <Sidebar
        collapsed={collapsed}
        projectCount={projectCount}
        onToggleCollapsed={toggleCollapsed}
        onClose={() => setOpen(false)}
      />
      <button
        type="button"
        className="shell__backdrop"
        aria-label={t('close_menu')}
        tabIndex={-1}
        onClick={() => setOpen(false)}
      />

      <div className="topbar">
        <button
          type="button"
          className="topbar__button"
          aria-label={t('open_menu')}
          aria-expanded={open}
          aria-controls="sidebar"
          onClick={() => setOpen(true)}
        >
          <PanelLeft size={22} strokeWidth={1.6} />
        </button>
        <Link href="/" className="topbar__brand">
          <Image src="/logo/logomark.svg" alt="" width={24} height={20} />
          <Image src="/logo/logotype-dark.svg" alt="HOIEST" width={88} height={13} />
        </Link>
        <Link href="/contact" className="topbar__button" aria-label={tNav('contact')}>
          <Mail size={22} strokeWidth={1.6} />
        </Link>
      </div>

      <div className="shell__content" inert={open}>
        {children}
      </div>
    </div>
  );
}
