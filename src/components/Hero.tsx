import { site } from '../config/site';
import { StarIcon, TelegramIcon } from './icons';

export default function Hero() {
  const { hero, contacts } = site;

  return (
    <section id="top" className="relative isolate flex min-h-[88svh] items-end overflow-hidden md:items-center">
      <img
        src={hero.image}
        alt={hero.imageAlt}
        width={1376}
        height={768}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[60%_center]"
      />
      {/* Затемнение-подложка: текст читается и на телефоне, и на компьютере */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-cream via-cream/90 to-cream/30 md:bg-gradient-to-r md:from-cream md:via-cream/80 md:to-transparent"
      />

      <div className="container-x w-full px-5 pb-14 pt-32 sm:px-8 md:py-32">
        <div className="max-w-xl animate-fade-up">
          <p className="eyebrow">{hero.eyebrow}</p>
          <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl md:text-[4.25rem]">{hero.title}</h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-cocoa sm:text-lg">{hero.text}</p>

          <ul className="mt-7 flex flex-wrap gap-2.5" aria-label="Ключевые преимущества">
            {hero.bullets.map((bullet) => (
              <li
                key={bullet}
                className="inline-flex items-center gap-2 rounded-full border border-sand bg-cream/80 px-4 py-2 text-sm text-cocoa backdrop-blur"
              >
                {/рейтинг/i.test(bullet) ? <StarIcon className="h-3.5 w-3.5 text-latte" /> : null}
                {bullet}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={contacts.telegramBookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full sm:w-auto"
            >
              <TelegramIcon className="h-4 w-4" />
              Записаться в Telegram
            </a>
            <a href={`tel:${contacts.phoneHref}`} className="btn-secondary w-full sm:w-auto">
              Позвонить: {contacts.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
