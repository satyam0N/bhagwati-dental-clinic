import { ArrowUpRight, MapPin } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import type { ClinicLivePlace } from '../hooks/useClinicPlaceData';

interface FooterProps {
  place: ClinicLivePlace | null;
}

const FOOTER_LINKS = [
  { href: '#treatments', label: 'Treatments' },
  { href: '#clinic', label: 'Clinic standards' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#location', label: 'Location & hours' },
  { href: '#appointment', label: 'Book a visit' },
];

export function Footer({ place }: FooterProps) {
  const mapsHref = place?.googleMapsURI || CLINIC_INFO.googleMapsUrl;
  const phoneDisplay = place?.nationalPhoneNumber || place?.internationalPhoneNumber;
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-pine-deep text-porcelain/75">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_center,rgba(176,129,63,0.22),transparent_65%)] blur-2xl"
      />

      <div className="relative mx-auto w-full max-w-[1240px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a
              href="#top"
              className="inline-flex items-center gap-3 transition-opacity hover:opacity-80"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-brass/60 font-display text-base font-semibold text-brass">
                B
              </span>
              <span className="font-display text-2xl font-medium tracking-tight text-porcelain">
                Bhagwati
                <span className="ml-2 align-middle text-[10px] font-semibold uppercase tracking-[0.28em] text-porcelain/50">
                  Dental Clinic
                </span>
              </span>
            </a>

            <p className="mt-6 flex items-start gap-2.5 text-sm leading-relaxed text-porcelain/70">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
              <span>
                {place?.formattedAddress ||
                  `${CLINIC_INFO.regionLine} · Plus Code ${CLINIC_INFO.plusCode}`}
              </span>
            </p>

            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-5 inline-flex items-center gap-2 border-b border-brass/40 pb-1 text-sm font-semibold text-porcelain transition-colors hover:border-brass hover:text-brass"
            >
              <span>View clinic on Google Maps</span>
              <ArrowUpRight
                className="h-4 w-4 text-brass transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-porcelain/40">
              Explore
            </p>
            <nav aria-label="Footer navigation" className="mt-4 flex flex-col">
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-sm text-porcelain/70 transition-colors hover:text-porcelain"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="md:col-span-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-porcelain/40">
              Contact
            </p>
            {phoneDisplay ? (
              <a
                href={`tel:${phoneDisplay.replace(/[^+\d]/g, '')}`}
                className="mt-4 inline-flex min-h-11 items-center font-display text-xl tabular-nums text-porcelain transition-colors hover:text-brass"
              >
                {phoneDisplay}
              </a>
            ) : (
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center text-sm text-porcelain/70 underline decoration-brass/40 underline-offset-4 transition-colors hover:text-porcelain"
              >
                Phone &amp; chat via Google listing
              </a>
            )}
            <p className="mt-2 text-xs leading-relaxed text-porcelain/50">
              Walk-ins welcome · Same-week appointments
              <br />
              Please call ahead for surgical consultations.
            </p>
            <a href="#appointment" className="btn btn-primary mt-5 !border-brass/60">
              <span>Book a visit</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-porcelain/12 pt-7 text-[11px] leading-relaxed text-porcelain/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {CLINIC_INFO.name}. All rights reserved.
          </p>
          <p className="max-w-xl sm:text-right">
            Interactive map &amp; listing powered by Google Maps under the{' '}
            <a
              href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-porcelain/25 underline-offset-2 transition-colors hover:text-porcelain/80"
            >
              Google Maps Terms
            </a>{' '}
            and{' '}
            <a
              href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-porcelain/25 underline-offset-2 transition-colors hover:text-porcelain/80"
            >
              Privacy Policy
            </a>
            . Information on this site is not a substitute for professional diagnosis.
          </p>
        </div>
      </div>
    </footer>
  );
}
