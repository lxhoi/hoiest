'use client';

import {useEffect, useRef} from 'react';
import {useTranslations} from 'next-intl';
import {usePathname} from 'next/navigation';

const PRESSABLE = "a, button, summary, label, [role='button']";
const TYPABLE = 'input, textarea, select';
const PROJECT = '.project-card__cover';
/** Space the label needs beside the pointer before it moves to the other side. */
const LABEL_ROOM = 180;

/** True when the point is on the words themselves, not on the empty space of their box. */
const onWords = (target: Element, x: number, y: number) =>
  [...target.childNodes].some((node) => {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return false;
    const range = document.createRange();
    range.selectNodeContents(node);
    // The extra 4px covers the gap between lines, so the pointer does not flicker there.
    return [...range.getClientRects()].some(
      (r) => x >= r.left - 2 && x <= r.right + 2 && y >= r.top - 4 && y <= r.bottom + 4
    );
  });

/** Round pointer for mouse users, and an upright bar over plain text. Touch screens and form fields keep the system one. */
export default function Cursor() {
  const t = useTranslations('work');
  const path = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const refresh = useRef<() => void>(undefined);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const root = document.documentElement;
    let at: {x: number; y: number} | undefined;

    const show = (target: Element | null, x: number, y: number) => {
      const pressable = !!target?.closest(PRESSABLE);
      el.toggleAttribute('data-on', !target?.closest(TYPABLE));
      el.toggleAttribute('data-over', pressable);
      el.toggleAttribute('data-text', !!target && !pressable && onWords(target, x, y));
      el.toggleAttribute('data-project', !!target?.closest(PROJECT));
    };
    const hide = () => {
      at = undefined;
      el.removeAttribute('data-on');
      delete root.dataset.cursor;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return hide();
      at = {x: e.clientX, y: e.clientY};
      el.style.setProperty('--x', `${at.x}px`);
      el.style.setProperty('--y', `${at.y}px`);
      el.toggleAttribute('data-flip', at.x > window.innerWidth - LABEL_ROOM);
      root.dataset.cursor = 'round';
      show(e.target instanceof Element ? e.target : null, at.x, at.y);
    };
    // The page can change under a still pointer, by scrolling or opening a link.
    refresh.current = () => at && show(document.elementFromPoint(at.x, at.y), at.x, at.y);
    const onScroll = () => refresh.current?.();

    window.addEventListener('pointermove', move, {passive: true});
    window.addEventListener('scroll', onScroll, {passive: true});
    root.addEventListener('pointerleave', hide);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', onScroll);
      root.removeEventListener('pointerleave', hide);
      hide();
    };
  }, []);

  useEffect(() => refresh.current?.(), [path]);

  return (
    <div ref={box} className="cursor" aria-hidden="true">
      <span className="cursor__dot" />
      <span className="cursor__label">{t('view_project')}</span>
    </div>
  );
}
