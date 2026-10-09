import { site } from '../config/site';
import SectionHeading from './SectionHeading';

export default function About() {
  const { about } = site;
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container-x grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-5">
          <SectionHeading id="about-title" eyebrow="О нас" title={about.title} />
        </div>

        <div className="space-y-6 text-lg leading-relaxed text-cocoa md:col-span-7 md:pt-2">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph} className="whitespace-pre-line">{paragraph}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
