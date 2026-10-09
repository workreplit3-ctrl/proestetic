'use client';

import { useRef, useState } from 'react';
import { site } from '../config/site';
import { ChevronIcon, CloseIcon } from './icons';
import SectionHeading from './SectionHeading';

/**
 * Галерея с открытием фото на весь экран.
 * Используется нативный <dialog>: закрытие по Esc, стрелки на клавиатуре и по клику на фон.
 */
export default function Gallery() {
  const { items, title } = site.gallery;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);

  const open = (index: number) => {
    setActive(index);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const next = () => setActive((index) => (index + 1) % items.length);
  const prev = () => setActive((index) => (index - 1 + items.length) % items.length);

  return (
    <section id="gallery" className="section bg-milk/50" aria-labelledby="gallery-title">
      <div className="container-x">
        <SectionHeading id="gallery-title" eyebrow="Галерея" title={title}>
          <p>Нажмите на фото, чтобы посмотреть его крупнее.</p>
        </SectionHeading>

        <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
          {items.map((item, index) => (
            <li key={item.src} className={index === 0 ? 'col-span-2 md:row-span-2' : ''}>
              <button
                type="button"
                onClick={() => open(index)}
                aria-label={`Открыть фото: ${item.alt}`}
                className="group relative block h-full w-full overflow-hidden rounded-3xl bg-sand"
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  width={1400}
                  height={764}
                  loading="lazy"
                  decoding="async"
                  className={`w-full object-cover transition duration-700 group-hover:scale-[1.04] ${
                    index === 0 ? 'aspect-[16/10] md:aspect-auto md:h-full' : 'aspect-[4/5] sm:aspect-[4/3] md:aspect-[4/5]'
                  }`}
                />
                <span className="pointer-events-none absolute inset-0 bg-espresso/0 transition duration-500 group-hover:bg-espresso/10" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Просмотр фото"
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') next();
          if (event.key === 'ArrowLeft') prev();
        }}
        className="m-auto w-[min(96vw,1100px)] max-w-none rounded-3xl bg-cream p-3 shadow-soft backdrop:bg-espresso/80 sm:p-5"
      >
        <div className="relative">
          <img
            src={items[active].src}
            alt={items[active].alt}
            className="max-h-[78svh] w-full rounded-2xl object-contain"
          />
          <div className="mt-4 flex items-center justify-between gap-3">
            <button type="button" onClick={prev} className="btn-secondary !px-4 !py-2.5" aria-label="Предыдущее фото">
              <ChevronIcon direction="left" />
            </button>
            <span className="text-sm text-taupe">
              {active + 1} / {items.length}
            </span>
            <button type="button" onClick={next} className="btn-secondary !px-4 !py-2.5" aria-label="Следующее фото">
              <ChevronIcon direction="right" />
            </button>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Закрыть просмотр"
            className="absolute -right-2 -top-2 flex h-11 w-11 items-center justify-center rounded-full bg-espresso text-cream shadow-soft transition hover:bg-cocoa sm:-right-3 sm:-top-3"
          >
            <CloseIcon />
          </button>
        </div>
      </dialog>
    </section>
  );
}
