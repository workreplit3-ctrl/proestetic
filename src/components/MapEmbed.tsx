'use client';

import { useState } from 'react';
import { MapPinIcon } from './icons';

/**
 * Карта загружается только по нажатию: это быстрее на мобильном интернете
 * и не передаёт данные сервису карт без действия пользователя.
 */
export default function MapEmbed({
  lat,
  lon,
  title,
}: {
  lat: number;
  lon: number;
  title: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const bbox = `${lon - 0.006},${lat - 0.003},${lon + 0.006},${lat + 0.003}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-sand bg-milk">
      <div className="relative min-h-[280px] flex-1">
        {loaded ? (
          <iframe
            src={src}
            title={title}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_40%,#F4EEE4,#E9DCC8)] p-6 text-center transition hover:bg-sand/70"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cocoa text-cream shadow-soft transition group-hover:scale-105">
              <MapPinIcon className="h-6 w-6" />
            </span>
            <span className="font-serif text-2xl text-espresso">Показать на карте</span>
            <span className="text-sm text-cocoa">Холодильная улица, 142</span>
          </button>
        )}
      </div>
    </div>
  );
}
