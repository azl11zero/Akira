import Link from 'next/link';

export type FeaturedTile = {
  id: string;
  label: string;
  href: string;
  imageSrc?: string | null;   // ONLY set when the admin uploaded an image for this tile
  imageSrcSet?: string;
  alt?: string;
  mode?: 'cutout' | 'cover';
};

type Props = {
  title: string;
  viewAll?: { label: string; href: string } | null;
  tiles: FeaturedTile[];
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const ArrowLong = () => (
  <svg viewBox="0 0 26 10" aria-hidden="true"><path d="M0 5h24M20 1l4 4-4 4" /></svg>
);

/** Server component. Tiles with no image render as the plain colored parallelogram. */
export function FeaturedPosts({ title, viewAll, tiles }: Props) {
  if (tiles.length === 0) return null;
  return (
    <section className="featured" id="featured" aria-labelledby="featured-title">
      <h2 id="featured-title" className="featured__title">{title}</h2>
      {viewAll && (
        <Link className="featured__all" href={viewAll.href}>
          {viewAll.label}
          <ArrowLong />
        </Link>
      )}
      <ul className="featured__strip">
        {tiles.map((t) => (
          <li key={t.id}>
            <Link href={t.href} className={`tile${t.imageSrc ? ' tile--image' : ''}`}>
              <span className="tile__shape" aria-hidden="true" />
              {t.imageSrc && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className={`tile__img tile__img--${t.mode ?? 'cutout'}`}
                  src={t.imageSrc}
                  srcSet={t.imageSrcSet}
                  sizes="(max-width: 1100px) 72vw, 22vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              )}
              <span className="tile__row">
                <span className="tile__label">{t.label}</span>
                <span className="tile__go" aria-hidden="true"><Arrow /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
