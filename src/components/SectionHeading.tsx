import type { ReactNode } from 'react';

export default function SectionHeading({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-12 max-w-2xl md:mb-16">
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 id={id} className="text-4xl leading-[1.1] sm:text-5xl">
        {title}
      </h2>
      {children ? <div className="mt-5 text-base leading-relaxed text-cocoa sm:text-lg">{children}</div> : null}
    </div>
  );
}
