'use client';

import { useRef } from 'react';
import { ArrowRightIcon } from './icons';

/**
 * Выпадающее меню для телефона. Закрывается само после выбора раздела,
 * чтобы не перекрывать страницу после перехода.
 */
export default function MobileMenu({ items }: { items: { id: string; label: string }[] }) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  const close = () => {
    detailsRef.current?.removeAttribute('open');
  };

  return (
    <details ref={detailsRef} className="group relative lg:hidden">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full border border-sand bg-milk px-4 py-2.5 text-sm font-medium text-cocoa transition hover:bg-sand/60 [&::-webkit-details-marker]:hidden">
        Меню
        <span aria-hidden="true" className="inline-block transition group-open:rotate-180">
          ▾
        </span>
      </summary>
      <nav
        aria-label="Меню для телефона"
        className="absolute right-0 top-full mt-3 flex w-64 flex-col gap-1 rounded-3xl border border-sand bg-cream p-3 shadow-soft"
      >
        {items.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            onClick={close}
            className="flex items-center justify-between rounded-2xl px-4 py-3 text-base text-cocoa transition hover:bg-milk"
          >
            {item.label}
            <ArrowRightIcon className="h-4 w-4 text-taupe" />
          </a>
        ))}
      </nav>
    </details>
  );
}
