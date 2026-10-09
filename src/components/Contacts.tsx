import { site } from '../config/site';
import MapEmbed from './MapEmbed';
import { ClockIcon, MapPinIcon, PhoneIcon, TelegramIcon } from './icons';
import SectionHeading from './SectionHeading';

export default function Contacts() {
  const { contacts } = site;

  const links = [
    { href: contacts.telegramChannelUrl, label: contacts.telegramChannelLabel, icon: TelegramIcon },
    { href: contacts.telegramBookingUrl, label: `Запись в Telegram: ${contacts.telegramBookingLabel}`, icon: TelegramIcon },
    { href: contacts.vkUrl, label: 'ВКонтакте', icon: null },
    { href: contacts.maxUrl, label: 'Канал в Max', icon: null },
  ];

  return (
    <section id="contacts" className="section bg-milk/50" aria-labelledby="contacts-title">
      <div className="container-x">
        <SectionHeading id="contacts-title" eyebrow="Контакты" title="Как нас найти" />

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="space-y-8">
            <div className="flex gap-4">
              <MapPinIcon className="mt-1 h-6 w-6 shrink-0 text-taupe" />
              <div>
                <p className="text-sm text-taupe">Адрес</p>
                <p className="mt-1 text-xl text-espresso">{contacts.address}</p>
                <p className="mt-1 text-sm text-cocoa">
                  {contacts.district}, {contacts.postalCode}. Рядом есть парковка.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <PhoneIcon className="mt-1 h-6 w-6 shrink-0 text-taupe" />
              <div>
                <p className="text-sm text-taupe">Телефон</p>
                <a
                  href={`tel:${contacts.phoneHref}`}
                  className="mt-1 inline-block text-xl text-espresso underline decoration-latte underline-offset-4 transition hover:decoration-taupe"
                >
                  {contacts.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="flex gap-4">
              <ClockIcon className="mt-1 h-6 w-6 shrink-0 text-taupe" />
              <div>
                <p className="text-sm text-taupe">График работы</p>
                <ul className="mt-1 space-y-1 text-lg text-espresso">
                  {contacts.schedule.map((row) => (
                    <li key={row.days} className="flex justify-between gap-6">
                      <span>{row.days}</span>
                      <span className={row.opens ? 'font-medium' : 'text-taupe'}>{row.hours}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <p className="mb-4 text-sm text-taupe">Мы в мессенджерах и соцсетях</p>
              <ul className="flex flex-col gap-3">
                {links.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between rounded-2xl border border-sand bg-cream px-5 py-3.5 text-cocoa transition hover:border-taupe hover:text-espresso"
                    >
                      <span>{link.label}</span>
                      <span aria-hidden="true" className="text-taupe">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="min-h-[360px] lg:min-h-full">
            <MapEmbed
              lat={contacts.coords.lat}
              lon={contacts.coords.lon}
              title="Карта: Proestetic, Холодильная улица, 142, Тюмень"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
