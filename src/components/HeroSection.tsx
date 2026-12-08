import { ArrowRight, Clock, ExternalLink, Phone, Star } from 'lucide-react';
import { CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';
import type { ClinicLivePlace } from '../hooks/useClinicPlaceData';
import { getTodayHoursLabel } from '../utils/clinicLogic';
import { Reveal } from './Reveal';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  place: ClinicLivePlace | null;
  loading: boolean;
  onBookClick: () => void;
}

const RIBBON_ITEMS = [
  'Painless root canal therapy',
  'Zirconia crowns & bridges',
  'Clear aligner orthodontics',
  'Ultrasonic scaling',
  'Paediatric dentistry',
  'Digital diagnostics',
];

export function HeroSection({ place, loading, onBookClick }: HeroSectionProps) {
  const todayHours = getTodayHoursLabel(place?.weekdayDescriptions);
  const mapsHref = place?.googleMapsURI || CLINIC_INFO.googleMapsUrl;
  const phoneDisplay = place?.nationalPhoneNumber || place?.internationalPhoneNumber;
  const phoneHref = phoneDisplay ? `tel:${phoneDisplay.replace(/[^+\d]/g, '')}` : null;

  return (
    <section id="top" className="relative overflow-hidden">
      {/* Ambient warmth behind the hero */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle_at_center,rgba(176,129,63,0.16),transparent_65%)] blur-2xl" />
        <div className="absolute -left-40 top-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(12,79,72,0.12),transparent_65%)] blur-2xl" />
      </div>

      <div className="shell pt-10 sm:pt-12 lg:pt-16">
        <div className="grid items-center gap-10 md:grid-cols-12 lg:gap-14">
          <div className="min-w-0 md:col-span-6">
            <Reveal>
              <p className="eyebrow">{CLINIC_INFO.shortLocation}</p>
              <p className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                Restorative · Preventive · Orthodontics
              </p>

              <h1 className="display-xl headline-balance mt-5 text-ink">
                Gentle, precise dental care for{' '}
                <em className="display-em">lasting comfort.</em>
              </h1>

              <p className="lede mt-6 max-w-lg">
                At {CLINIC_INFO.name}, every visit begins with a calm examination and clear
                guidance. From painless root canal therapy and crowns to family preventive care,
                we preserve your natural smile in a spotless clinical setting.
              </p>
            </Reveal>

            <Reveal delay={120}>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <button type="button" onClick={onBookClick} className="btn btn-primary w-full sm:w-auto">
                  <span>Book an Appointment</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a href="#location" className="btn btn-ghost w-full sm:w-auto">
                  <span>View Map &amp; Hours</span>
                </a>
              </div>

              <dl className="mt-9 grid max-w-lg grid-cols-3 gap-x-4 gap-y-3 border-t border-line pt-6 sm:gap-x-6">
                <div>
                  <dt className="meta-label !tracking-[0.1em]">Care</dt>
                  <dd className="mt-1.5 font-display text-base text-ink sm:text-lg">Unhurried</dd>
                </div>
                <div>
                  <dt className="meta-label !tracking-[0.1em]">Sterilisation</dt>
                  <dd className="mt-1.5 font-display text-base text-ink sm:text-lg">Single-use</dd>
                </div>
                <div>
                  <dt className="meta-label !tracking-[0.1em]">Availability</dt>
                  <dd className="mt-1.5 font-display text-base text-ink sm:text-lg">Same week</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <div className="min-w-0 md:col-span-6">
            <Reveal delay={80} className="relative">
              <div
                aria-hidden="true"
                className="arch-ring pointer-events-none absolute -inset-3 hidden sm:block"
              />
              <div className="arch-frame relative border border-line-strong/70 bg-porcelain-deep shadow-[0_40px_80px_-50px_rgba(20,32,31,0.6)]">
                <ResilientImage
                  src={CLINIC_IMAGES.heroSuite}
                  alt="Sunlit modern dental treatment suite at Bhagwati Dental Clinic with an ergonomic teal dental chair"
                  caption="Modern Dental Treatment Suite"
                  aspectClassName="aspect-[4/5] max-h-[440px] sm:max-h-[560px]"
                  className="!bg-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/40 via-transparent to-transparent"
                />
                {/* Kept clear of the arch's top curve so it is never clipped. */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-porcelain/95 px-3 py-1.5 text-[11px] font-semibold text-pine shadow-sm backdrop-blur">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pine opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-pine" />
                    </span>
                    {place?.isOpenNow === true
                      ? 'Open now'
                      : place?.isOpenNow === false
                        ? 'Closed now'
                        : 'Accepting visits'}
                  </span>
                  <span className="hidden rounded-full bg-porcelain/95 px-3 py-1.5 text-[11px] font-semibold text-ink-soft shadow-sm backdrop-blur sm:inline-flex">
                    {CLINIC_INFO.shortLocation}
                  </span>
                </div>
              </div>

              {/* Floating clinic card */}
              <div className="mt-4 max-w-full rounded-2xl border border-line bg-white/95 p-4 shadow-[0_24px_50px_-34px_rgba(20,32,31,0.55)] backdrop-blur sm:absolute sm:-bottom-6 sm:-left-2 sm:mt-0 sm:w-[318px] sm:max-w-[calc(100%-1rem)] lg:-left-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="meta-label">Google rating</p>
                    {loading ? (
                      <div className="mt-2 h-6 w-24 animate-pulse rounded bg-porcelain-deep" />
                    ) : place?.rating ? (
                      <p className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                        <span className="font-display text-2xl font-medium text-ink">
                          {place.rating.toFixed(1)}
                        </span>
                        <Star
                          className="h-3.5 w-3.5 self-center fill-brass text-brass"
                          aria-hidden="true"
                        />
                        {place.userRatingCount ? (
                          <span className="text-xs text-muted">({place.userRatingCount})</span>
                        ) : null}
                      </p>
                    ) : (
                      <a
                        href={mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-quiet mt-1.5 text-sm"
                      >
                        See on Maps
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <div className="h-10 w-px shrink-0 bg-line" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="meta-label">Today</p>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-brass" aria-hidden="true" />
                      <span className="truncate tabular-nums">
                        {todayHours || 'By appointment'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Clinic snapshot strip — 2×2 on phones so it stays scannable. */}
        <Reveal delay={80}>
          <div
            aria-label="Live clinic details from Google Maps"
            className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:mt-16 lg:grid-cols-4"
          >
            <div className="bg-porcelain p-4 sm:p-6">
              <p className="meta-label !text-[9.5px] !tracking-[0.12em]">Clinic address</p>
              {loading ? (
                <div className="mt-2 h-5 w-full animate-pulse rounded bg-porcelain-deep" />
              ) : (
                <p className="mt-2 text-[13px] font-semibold leading-snug text-ink sm:text-sm">
                  {place?.formattedAddress ||
                    `${CLINIC_INFO.regionLine} (${CLINIC_INFO.plusCode})`}
                </p>
              )}
            </div>

            <div className="bg-porcelain p-4 sm:p-6">
              <p className="meta-label !text-[9.5px] !tracking-[0.12em]">Today&apos;s hours</p>
              {loading ? (
                <div className="mt-2 h-5 w-full animate-pulse rounded bg-porcelain-deep" />
              ) : todayHours ? (
                <p className="mt-2 text-[13px] font-semibold tabular-nums text-ink sm:text-sm">
                  {todayHours}
                </p>
              ) : (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet mt-2 text-[13px] sm:text-sm"
                >
                  Check live hours
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="bg-porcelain p-4 sm:p-6">
              <p className="meta-label !text-[9.5px] !tracking-[0.12em]">Google rating</p>
              {loading ? (
                <div className="mt-2 h-5 w-full animate-pulse rounded bg-porcelain-deep" />
              ) : place?.rating ? (
                <p className="mt-2 flex items-baseline gap-1.5 text-[13px] font-semibold tabular-nums text-ink sm:text-sm">
                  {place.rating.toFixed(1)}
                  <Star className="h-3.5 w-3.5 fill-brass text-brass" aria-hidden="true" />
                  <span className="text-[11px] font-normal text-muted sm:text-xs">
                    {place.userRatingCount ? `${place.userRatingCount} reviews` : 'on Google'}
                  </span>
                </p>
              ) : (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet mt-2 text-[13px] sm:text-sm"
                >
                  See live rating
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="bg-porcelain p-4 sm:p-6">
              <p className="meta-label !text-[9.5px] !tracking-[0.12em]">Direct contact</p>
              {loading ? (
                <div className="mt-2 h-5 w-full animate-pulse rounded bg-porcelain-deep" />
              ) : phoneHref && phoneDisplay ? (
                <a
                  href={phoneHref}
                  className="mt-2 inline-flex items-center gap-2 text-[13px] font-semibold tabular-nums text-pine transition-colors hover:text-pine-deep sm:text-sm"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{phoneDisplay}</span>
                </a>
              ) : (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-quiet mt-2 text-[13px] sm:text-sm"
                >
                  Listing &amp; directions
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>

      {/* Services ribbon — static wrapped list on phones, marquee from tablet up. */}
      <div className="mt-12 border-y border-line bg-porcelain-soft py-4 lg:mt-16">
        <ul aria-hidden="true" className="shell grid grid-cols-2 gap-x-5 gap-y-2.5 md:hidden">
          {RIBBON_ITEMS.map((item) => (
            <li key={item} className="flex items-center gap-2 text-[13px] text-ink-soft">
              <span className="h-1 w-1 shrink-0 rounded-full bg-brass" />
              <span className="font-display italic leading-snug">{item}</span>
            </li>
          ))}
        </ul>

        <div className="hidden overflow-hidden md:block" aria-hidden="true">
          <div className="marquee">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {RIBBON_ITEMS.map((item) => (
                  <span
                    key={`${copy}-${item}`}
                    className="flex items-center gap-6 whitespace-nowrap px-6 text-sm text-ink-soft"
                  >
                    <span className="font-display text-base italic">{item}</span>
                    <span className="h-1 w-1 rounded-full bg-brass" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <p className="sr-only">
          Services include {RIBBON_ITEMS.join(', ')}.
        </p>
      </div>
    </section>
  );
}
