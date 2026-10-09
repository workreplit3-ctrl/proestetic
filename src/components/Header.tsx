import { site } from '../config/site';
import MobileMenu from './MobileMenu';

const navItems = [
  { id: 'about', label: 'О студии', section: 'about' as const },
  { id: 'services', label: 'Услуги и цены', section: 'services' as const },
  { id: 'advantages', label: 'Преимущества', section: 'advantages' as const },
  { id: 'gallery', label: 'Галерея', section: 'gallery' as const },
  { id: 'reviews', label: 'Отзывы', section: 'reviews' as const },
  { id: 'contacts', label: 'Контакты', section: 'contacts' as const },
];

export default function Header() {
  const items = navItems.filter((item) => item.section === null || site.sections[item.section]);

  return (
    <header className="sticky top-0 z-40 border-b border-sand/70 bg-cream/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-4 px-5 sm:px-8 md:h-20">
        <a href="#top" className="group flex flex-col leading-none" aria-label="Proestetic — в начало страницы">
          <span className="font-serif text-2xl font-semibold tracking-wide text-espresso transition group-hover:text-cocoa">
            Proestetic
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.24em] text-taupe">Массаж лица и тела</span>
        </a>

        <nav aria-label="Основная навигация" className="hidden items-center gap-6 text-sm text-cocoa lg:flex">
          {items
            .map((item) => (
              <a key={item.id} href={`#${item.id}`} className="transition hover:text-espresso">
                {item.label}
              </a>
            ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href={site.contacts.telegramBookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary hidden !px-5 !py-2.5 sm:inline-flex"
          >
            Записаться в Telegram
          </a>

          <MobileMenu items={items.map((item) => ({ id: item.id, label: item.label }))} />
        </div>
      </div>
    </header>
  );
}
