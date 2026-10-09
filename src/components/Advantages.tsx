import { site } from '../config/site';
import SectionHeading from './SectionHeading';

export default function Advantages() {
  return (
    <section id="advantages" className="section" aria-labelledby="advantages-title">
      <div className="container-x">
        <SectionHeading id="advantages-title" eyebrow="Почему Proestetic" title="Что важно для клиентов" />

        <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {site.advantages.map((item, index) => (
            <li key={item.title} className="relative border-t border-latte/60 pt-7">
              <span className="font-serif text-sm tracking-[0.2em] text-taupe">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-2xl">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-cocoa">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
