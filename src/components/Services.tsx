import { site } from '../config/site';
import SectionHeading from './SectionHeading';

export default function Services() {
  const services = site.services.filter((service) => service.visible);

  return (
    <section id="services" className="section bg-milk/50" aria-labelledby="services-title">
      <div className="container-x">
        <SectionHeading id="services-title" eyebrow="Услуги и цены" title="Процедуры студии">
          <p>
            Для записи напишите в Telegram или позвоните. Стоимость и длительность уточняйте по телефону или в
            Telegram: актуальные цены зависят от выбранного формата.
          </p>
        </SectionHeading>

        <div className="grid gap-6 sm:grid-cols-2 lg:gap-8">
          {services.map((service) => (
            <article key={service.id} className="card group flex flex-col overflow-hidden">
              <div className="aspect-[16/10] overflow-hidden bg-sand">
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  width={900}
                  height={491}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <h3 className="text-3xl">{service.title}</h3>
                <p className="mt-3 flex-1 leading-relaxed text-cocoa">{service.description}</p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-sand pt-5 text-sm">
                  <div>
                    <dt className="text-taupe">Длительность</dt>
                    <dd className="mt-1 font-medium text-espresso">{service.duration ?? 'Уточняйте'}</dd>
                  </div>
                  <div>
                    <dt className="text-taupe">Стоимость</dt>
                    <dd className="mt-1 font-medium text-espresso">{service.price ?? 'Уточняйте'}</dd>
                  </div>
                </dl>

                <a
                  href={site.contacts.telegramBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-7 w-full sm:w-auto"
                >
                  Записаться в Telegram
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
