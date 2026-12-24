'use client';

import {useEffect, useRef, useState, useSyncExternalStore} from 'react';
import Image from 'next/image';
import {Archive, Check, ChevronsLeft, Copy, House, Languages, LayoutGrid, PanelLeft, Send, UserRound} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {Link, usePathname, useRouter} from '@/i18n/routing';
import {FacebookIcon, InstagramIcon, TiktokIcon, YoutubeIcon, ZaloIcon} from './SocialIcons';

const CONTACTS = [
  {key: 'phone', label: '0812 914 786', value: '0812914786', fallback: 'tel:+84812914786', tooltip: 'copy_phone'},
  {key: 'email', label: 'lxhoi.2k@gmail.com', value: 'lxhoi.2k@gmail.com', fallback: 'mailto:lxhoi.2k@gmail.com', tooltip: 'copy_email'},
] as const;
type Contact = (typeof CONTACTS)[number];

const NAV_ITEMS = [
  {key: 'home', href: '/', Icon: House},
  {key: 'work', href: '/work', Icon: LayoutGrid},
  {key: 'archives', href: '/archives', Icon: Archive},
  {key: 'about', href: '/about', Icon: UserRound},
  {key: 'contact', href: '/contact', Icon: Send},
] as const;

const SOCIALS = [
  {label: 'Instagram', href: 'https://www.instagram.com/hoiest.design/', Icon: InstagramIcon},
  {label: 'Facebook', href: 'https://www.facebook.com/hoiest.design/', Icon: FacebookIcon},
  {label: 'Tiktok', href: 'https://www.tiktok.com/@hoiest.design', Icon: TiktokIcon},
  {label: 'Youtube', href: 'https://www.youtube.com/@hoiest', Icon: YoutubeIcon},
  {label: 'Zalo', href: 'https://zalo.me/0812914786', Icon: ZaloIcon},
];

const clockFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

const subscribeToClock = (onTick: () => void) => {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
};

function Clock() {
  // Empty on the server so the markup matches during hydration.
  const time = useSyncExternalStore(subscribeToClock, () => clockFormat.format(new Date()), () => '');
  return <span>{time && `${time} ICT`}</span>;
}

interface Props {
  collapsed: boolean;
  projectCount: number;
  onToggleCollapsed: () => void;
  onClose: () => void;
}

export default function Sidebar({collapsed, projectCount, onToggleCollapsed, onClose}: Props) {
  const t = useTranslations('sidebar');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [copied, setCopied] = useState<Contact['key'] | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  // Labels are clipped when collapsed, so surface them as tooltips.
  const tooltip = (label: string) => (collapsed ? label : undefined);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href === '/work' && pathname.startsWith('/project/')) return true;
    return pathname.startsWith(href);
  };

  const copyContact = async ({key, value, fallback}: Contact) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      window.location.assign(fallback);
      return;
    }
    setCopied(key);
    clearTimeout(copiedTimer.current);
    copiedTimer.current = setTimeout(() => setCopied(null), 1800);
  };

  const switchLanguage = () => {
    // Keep ?tab=… when switching on the work page.
    router.replace(`${pathname}${window.location.search}`, {locale: locale === 'vi' ? 'en' : 'vi'});
    onClose();
  };

  return (
    <aside className="sidebar" id="sidebar" data-lenis-prevent>
      <div className="sidebar__inner">
        <div>
          <Link href="/" className="sidebar__item sidebar__brand" onClick={onClose}>
            <span className="sidebar__icon">
              <Image src="/logo/logomark.svg" alt="" width={24} height={20} priority />
            </span>
            <Image src="/logo/logotype-dark.svg" alt="HOIEST" width={88} height={13} priority />
          </Link>
          <button
            type="button"
            className="sidebar__item sidebar__collapse"
            aria-expanded={!collapsed}
            title={tooltip(t('expand'))}
            onClick={onToggleCollapsed}
          >
            <span className="sidebar__icon"><ChevronsLeft /></span>
            {collapsed ? t('expand') : t('collapse')}
          </button>

          <nav className="sidebar__group" aria-label={t('nav_label')}>
            {NAV_ITEMS.map(({key, href, Icon}) => (
              <Link
                key={key}
                href={href}
                className="sidebar__item"
                aria-current={isActive(href) ? 'page' : undefined}
                title={tooltip(tNav(key))}
                onClick={onClose}
              >
                <span className="sidebar__icon"><Icon /></span>
                {tNav(key)}
                {key === 'work' && <span className="sidebar__badge">{projectCount}</span>}
              </Link>
            ))}
          </nav>
        </div>

        <div className="sidebar__bottom">
          <div className="sidebar__group sidebar__group--tight">
            {SOCIALS.map(({label, href, Icon}) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="sidebar__item"
                title={tooltip(label)}
              >
                <span className="sidebar__icon"><Icon /></span>
                {label}
              </a>
            ))}
          </div>

          <div className="sidebar__group sidebar__group--tight">
            <button
              type="button"
              className="sidebar__item"
              aria-label={t('switch_language')}
              title={tooltip(t('switch_language'))}
              onClick={switchLanguage}
            >
              <span className="sidebar__icon"><Languages /></span>
              {locale === 'vi' ? 'English' : 'Tiếng Việt'}
            </button>
            {CONTACTS.map((contact) => (
              <button
                key={contact.key}
                type="button"
                className="sidebar__item"
                title={tooltip(t(contact.tooltip))}
                onClick={() => copyContact(contact)}
              >
                <span className="sidebar__icon">{copied === contact.key ? <Check /> : <Copy />}</span>
                {contact.label}
              </button>
            ))}
            <div className="sidebar__status" data-copied={copied !== null}>
              <div>
                <Clock />
                <span className="sidebar__copied" role="status">{copied && t('copied')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button type="button" className="sidebar__close" aria-label={t('close_menu')} onClick={onClose}>
        <PanelLeft size={22} strokeWidth={1.6} />
      </button>
    </aside>
  );
}
