import { site } from '../config/site';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-sand bg-cream px-5 pb-28 pt-14 sm:px-8 md:pb-14">
      <div className="container-x grid gap-10 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl text-espresso">Proestetic</p>
          <p className="mt-2 text-sm text-taupe">{site.tagline} · {site.city}</p>
        </div>

        <div className="text-sm text-cocoa">
          <p className="text-taupe">Адрес</p>
          <p className="mt-2">{site.contacts.address}</p>
          <a href={`tel:${site.contacts.phoneHref}`} className="mt-2 inline-block hover:text-espresso">
            {site.contacts.phoneDisplay}
          </a>
        </div>

        <nav aria-label="Дополнительные ссылки" className="flex flex-col gap-3 text-sm text-cocoa">
          <a href="/privacy" className="hover:text-espresso">
            Политика конфиденциальности
          </a>
        </nav>
      </div>

      <div className="container-x mt-12 flex flex-col gap-2 border-t border-sand pt-6 text-xs text-taupe sm:flex-row sm:justify-between">
        <p>© {year} {site.name}. Все права защищены.</p>
        <p>Информация о процедурах носит ознакомительный характер и не заменяет консультацию специалиста.</p>
      </div>
    </footer>
  );
}
