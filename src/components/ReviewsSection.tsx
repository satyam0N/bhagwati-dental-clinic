import { useState } from 'react';
import { ExternalLink, RefreshCw, Star } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import type { ClinicLivePlace } from '../hooks/useClinicPlaceData';
import { selectClinicReviews, type ReviewFilterMode } from '../utils/clinicLogic';
import { Reveal } from './Reveal';

interface ReviewsSectionProps {
  place: ClinicLivePlace | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const MAX_PREVIEW_CHARS = 220;

function StarRow({ rating, size = 'base' }: { rating: number; size?: 'base' | 'sm' }) {
  const filledCount = Math.round(rating);
  const dimension = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`Rated ${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${dimension} ${
            star <= filledCount ? 'fill-brass text-brass' : 'text-line-strong'
          }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function ReviewsSection({
  place,
  loading,
  error,
  onRetry,
}: ReviewsSectionProps) {
  const [filterMode, setFilterMode] = useState<ReviewFilterMode>('highlighted');
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const mapsHref = place?.googleMapsURI || CLINIC_INFO.googleMapsUrl;
  const allReviews = place?.reviews ?? [];
  const visibleReviews = selectClinicReviews(allReviews, filterMode);
  const hasMixedRatings =
    allReviews.some((r) => (r.rating ?? 0) >= 4) &&
    allReviews.some((r) => (r.rating ?? 0) < 4);

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section id="reviews" className="section border-t border-line bg-porcelain-soft">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="min-w-0 lg:col-span-7">
            <p className="eyebrow">Patient feedback</p>
            <h2 className="display-lg headline-balance mt-5 max-w-2xl text-ink">
              What Haridwar patients share{' '}
              <em className="display-em">after their visit.</em>
            </h2>
          </Reveal>

          <Reveal delay={80} className="min-w-0 lg:col-span-5 lg:pb-2">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:justify-end">
              {place?.rating ? (
                <div className="flex items-baseline gap-3 tabular-nums">
                  <span className="font-display text-4xl font-light text-ink">
                    {place.rating.toFixed(1)}
                  </span>
                  <div>
                    <StarRow rating={place.rating} size="sm" />
                    <p className="mt-1 text-xs text-muted">
                      {place.userRatingCount
                        ? `${place.userRatingCount} Google reviews`
                        : 'Google Maps rating'}
                    </p>
                  </div>
                </div>
              ) : null}

              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b border-brass/50 text-sm font-semibold text-ink transition-colors hover:border-brass hover:text-pine"
              >
                <span>All reviews on Google</span>
                <ExternalLink
                  className="h-3.5 w-3.5 text-brass transition-transform group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </Reveal>
        </div>

        {/* Review filter toggle when the live Google feed has mixed ratings */}
        {!loading && hasMixedRatings ? (
          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <div
              role="tablist"
              aria-label="Filter Google reviews"
              className="inline-flex items-center gap-1 rounded-full border border-line bg-white p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filterMode === 'highlighted'}
                onClick={() => setFilterMode('highlighted')}
                className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors sm:text-[13px] ${
                  filterMode === 'highlighted'
                    ? 'bg-pine text-white'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                Highlighted
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filterMode === 'all'}
                onClick={() => setFilterMode('all')}
                className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors sm:text-[13px] ${
                  filterMode === 'all'
                    ? 'bg-pine text-white'
                    : 'text-ink-soft hover:text-ink'
                }`}
              >
                All recent
              </button>
            </div>
            <p className="text-xs text-muted">Verified reviews retrieved live from Google Maps.</p>
          </div>
        ) : null}

        {/* Loading state */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3" aria-busy="true">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="space-y-4 rounded-[1.25rem] border border-line bg-white p-7"
              >
                <div className="h-3.5 w-24 rounded bg-porcelain-deep" />
                <div className="space-y-2.5">
                  <div className="h-3 w-full rounded bg-porcelain-deep" />
                  <div className="h-3 w-11/12 rounded bg-porcelain-deep" />
                  <div className="h-3 w-3/4 rounded bg-porcelain-deep" />
                </div>
                <div className="h-3 w-32 rounded bg-porcelain-deep" />
              </div>
            ))}
          </div>
        ) : visibleReviews.length > 0 ? (
          <>
            <div
              className={`mt-10 grid grid-cols-1 gap-5 ${
                visibleReviews.length === 1
                  ? 'max-w-2xl md:grid-cols-1'
                  : visibleReviews.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {visibleReviews.slice(0, 3).map((review, index) => {
                const key = `${review.authorName}-${index}`;
                const isLong = review.text.length > MAX_PREVIEW_CHARS;
                const isExpanded = Boolean(expandedKeys[key]);
                const displayedText =
                  isLong && !isExpanded
                    ? `${review.text.slice(0, MAX_PREVIEW_CHARS).trimEnd()}…`
                    : review.text;

                return (
                  <Reveal key={key} delay={index * 70}>
                    <article className="flex h-full flex-col justify-between rounded-[1.25rem] border border-line bg-white p-7">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          {review.rating ? <StarRow rating={review.rating} size="sm" /> : null}
                          {review.relativePublishTimeDescription ? (
                            <span className="text-[11px] uppercase tracking-[0.12em] text-muted">
                              {review.relativePublishTimeDescription}
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-5 font-display text-[17px] leading-relaxed text-ink">
                          {displayedText
                            ? `“${displayedText}”`
                            : 'Verified star rating submitted on Google Maps.'}
                        </p>

                        {isLong ? (
                          <button
                            type="button"
                            onClick={() => toggleExpand(key)}
                            className="mt-2 inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.12em] text-pine transition-colors hover:text-pine-deep"
                          >
                            {isExpanded ? 'Show less' : 'Read full review'}
                          </button>
                        ) : null}
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4 text-xs">
                        {review.authorUri ? (
                          <a
                            href={review.authorUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-ink transition-colors hover:text-pine"
                          >
                            {review.authorName}
                          </a>
                        ) : (
                          <span className="font-semibold text-ink">{review.authorName}</span>
                        )}
                        <span className="uppercase tracking-[0.12em] text-muted">Google</span>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
            {!hasMixedRatings ? (
              <p className="mt-6 text-xs text-muted">
                Patient reviews and ratings are retrieved live from Google Maps Places.
              </p>
            ) : null}
          </>
        ) : (
          <Reveal>
            <div className="mt-10 overflow-hidden rounded-[1.5rem] border border-line bg-white">
              <div className="grid gap-0 md:grid-cols-12">
                <div className="relative min-w-0 border-b border-line bg-porcelain p-8 sm:p-10 md:col-span-7 md:border-b-0 md:border-r">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-6 top-2 select-none font-display text-[110px] leading-none text-brass/15"
                  >
                    ”
                  </span>
                  <p className="eyebrow eyebrow--bare relative">Verified on Google</p>
                  <h3 className="relative mt-4 font-display text-2xl leading-snug text-ink sm:text-[28px]">
                    Read every verified review for{' '}
                    <em className="display-em">{CLINIC_INFO.name}</em>
                  </h3>
                  <p className="relative mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
                    {error
                      ? 'The live Google feed could not be reached in this session — the full listing is still one tap away.'
                      : 'Browse patient experiences, clinic photos and star ratings directly on our official Google Maps listing.'}
                  </p>
                </div>

                <div className="flex min-w-0 flex-col justify-center gap-3 p-8 sm:p-10 md:col-span-5">
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary w-full"
                  >
                    <span>Open Google Reviews</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                  {error ? (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="btn btn-ghost w-full"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Retry live feed</span>
                    </button>
                  ) : null}
                  <p className="mt-1 text-center text-[11px] leading-relaxed text-muted">
                    Ratings are collected by Google, never edited by the clinic.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
