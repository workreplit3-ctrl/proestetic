import About from '../components/About';
import Advantages from '../components/Advantages';
import Contacts from '../components/Contacts';
import Footer from '../components/Footer';
import Gallery from '../components/Gallery';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Reviews from '../components/Reviews';
import Services from '../components/Services';
import { site } from '../config/site';

/** Структурированные данные schema.org для локального бизнеса (помогают Яндексу и Google). */
function buildJsonLd() {
  const { contacts } = site;
  return {
    '@context': 'https://schema.org',
    '@type': 'HealthAndBeautyBusiness',
    '@id': `${site.url}/#business`,
    name: site.name,
    description: site.seo.description,
    url: site.url,
    telephone: contacts.phoneHref,
    image: `${site.url}/images/og.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Холодильная улица, 142',
      addressLocality: site.city,
      addressRegion: 'Тюменская область',
      postalCode: contacts.postalCode,
      addressCountry: 'RU',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: contacts.coords.lat,
      longitude: contacts.coords.lon,
    },
    openingHoursSpecification: contacts.schedule
      .filter((row) => row.opens && row.closes)
      .map((row) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: row.dayOfWeek,
        opens: row.opens,
        closes: row.closes,
      })),
    areaServed: { '@type': 'City', name: site.city },
    sameAs: [
      contacts.telegramChannelUrl,
      contacts.vkUrl,
      contacts.maxUrl,
      contacts.twoGisCardUrl,
    ],
    availableService: site.services
      .filter((service) => service.visible)
      .map((service) => ({
        '@type': 'Service',
        name: service.title,
        description: service.description,
      })),
  };
}

export default function HomePage() {
  const { sections } = site;
  const jsonLd = buildJsonLd();

  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        {sections.about ? <About /> : null}
        {sections.services ? <Services /> : null}
        {sections.advantages ? <Advantages /> : null}
        {sections.gallery ? <Gallery /> : null}
        {sections.reviews ? <Reviews /> : null}
        {sections.contacts ? <Contacts /> : null}
      </main>
      <Footer />
      <script
        type="application/ld+json"
        // Данные берутся только из site.ts; экранируем «<», чтобы исключить разрыв тега.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  );
}
