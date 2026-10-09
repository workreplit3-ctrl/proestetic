import { site } from '../config/site';
import { ArrowRightIcon, StarIcon } from './icons';
import SectionHeading from './SectionHeading';

export default function Reviews() {
  const { reviews, contacts } = site;
  return (
    <section id="reviews" className="section" aria-labelledby="reviews-title">
      <div className="container-x grid gap-12 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-5">
          <SectionHeading id="reviews-title" eyebrow="Отзывы" title={reviews.title} />
          <div className="card p-7 sm:p-8">
            <div className="flex items-end gap-4">
              <p className="font-serif text-6xl text-espresso">{reviews.rating}</p>
              <div className="pb-2">
                <div className="flex gap-0.5 text-latte" aria-label="5 звёзд из 5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <StarIcon key={index} className="h-4 w-4" />
                  ))}
                </div>
                <p className="mt-1 text-sm text-taupe">по {reviews.ratingCount} оценкам на 2ГИС</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-7">
          <p className="text-lg text-cocoa">Что чаще всего отмечают клиенты:</p>
          <ul className="mt-6 space-y-4">
            {reviews.highlights.map((item) => (
              <li key={item} className="flex gap-4 border-b border-sand/80 pb-4 text-lg text-espresso">
                <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-taupe" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a
              href={contacts.twoGisReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full sm:w-auto"
            >
              Читать отзывы на 2ГИС
              <ArrowRightIcon />
            </a>
          </div>
          <p className="mt-6 text-sm text-taupe">Отзывы публикуются на 2ГИС. Здесь показана только сводка.</p>
        </div>
      </div>
    </section>
  );
}
