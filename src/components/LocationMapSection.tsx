import { useEffect, useState } from 'react';
import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
} from '@vis.gl/react-google-maps';
import { ArrowUpRight, Clock, LocateFixed, MapPin, Navigation, Phone } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';
import type { ClinicLivePlace } from '../hooks/useClinicPlaceData';
import { formatClinicTitle, parseWeeklySchedule } from '../utils/clinicLogic';
import { Reveal } from './Reveal';

interface LocationMapSectionProps {
  place: ClinicLivePlace | null;
  loading: boolean;
  hasApiKey: boolean;
}

function ClinicMapCanvas({
  place,
  mapTypeId,
  recenterSignal,
}: {
  place: ClinicLivePlace | null;
  mapTypeId: 'roadmap' | 'hybrid';
  recenterSignal: number;
}) {
  const map = useMap();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  const clinicCoords = place?.location || CLINIC_INFO.coordinates;
  const clinicLat = clinicCoords.lat;
  const clinicLng = clinicCoords.lng;
  const mapsHref = place?.googleMapsURI || CLINIC_INFO.googleMapsUrl;
  const clinicTitle = formatClinicTitle(place?.displayName);

  useEffect(() => {
    if (!map) return;
    map.panTo({ lat: clinicLat, lng: clinicLng });
    if (recenterSignal > 0) {
      map.setZoom(16);
    }
  }, [map, clinicLat, clinicLng, recenterSignal]);

  return (
    <GoogleMap
      defaultCenter={CLINIC_INFO.coordinates}
      defaultZoom={16}
      mapId="DEMO_MAP_ID"
      mapTypeId={mapTypeId}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      streetViewControl={false}
      mapTypeControl={false}
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      className="h-full w-full"
    >
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: clinicLat, lng: clinicLng }}
        title={clinicTitle}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin background="#0c4f48" borderColor="#073b36" glyphColor="#FFFFFF" />
      </AdvancedMarker>

      {infoOpen && marker ? (
        <InfoWindow
          anchor={marker}
          onCloseClick={() => setInfoOpen(false)}
          headerContent={
            <span className="font-display text-sm font-semibold text-[#14201f]">
              {clinicTitle}
            </span>
          }
        >
          <div className="max-w-[230px] space-y-2 pb-1 text-xs text-[#40514f]">
            <p className="leading-snug">
              {place?.formattedAddress || `${CLINIC_INFO.regionLine} (${CLINIC_INFO.plusCode})`}
            </p>
            {place?.rating ? (
              <p className="font-medium tabular-nums text-[#14201f]">
                {place.rating.toFixed(1)} / 5 on Google Maps
                {place.userRatingCount ? ` (${place.userRatingCount})` : ''}
              </p>
            ) : null}
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0c4f48] hover:underline"
            >
              <span>Open directions in Google Maps</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      ) : null}
    </GoogleMap>
  );
}

export function LocationMapSection({
  place,
  loading,
  hasApiKey,
}: LocationMapSectionProps) {
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [recenterSignal, setRecenterSignal] = useState(0);

  const schedule = parseWeeklySchedule(place?.weekdayDescriptions);
  const clinicTitle = formatClinicTitle(place?.displayName);
  const mapsHref = place?.googleMapsURI || CLINIC_INFO.googleMapsUrl;
  const directionsHref = place?.id
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        clinicTitle
      )}&destination_place_id=${encodeURIComponent(place.id)}`
    : CLINIC_INFO.directionsUrl;
  const phoneDisplay = place?.nationalPhoneNumber || place?.internationalPhoneNumber;
  const phoneHref = phoneDisplay ? `tel:${phoneDisplay.replace(/[^+\d]/g, '')}` : null;

  return (
    <section id="location" className="section border-t border-line bg-porcelain">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow">Location &amp; hours</p>
            <h2 className="display-lg headline-balance mt-5 text-ink">
              Find Bhagwati Dental Clinic{' '}
              <em className="display-em">in Haridwar.</em>
            </h2>
          </Reveal>
          <Reveal delay={80} className="lg:col-span-5">
            <p className="lede max-w-md lg:pb-2">
              Inspect nearby roads, switch to satellite view, or launch turn-by-turn directions
              straight to the clinic entrance.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-stretch">
          {/* Clinic details & weekly schedule */}
          <Reveal className="min-w-0 md:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[1.25rem] border border-line bg-white p-6 sm:p-8">
              <div className="space-y-6">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                    <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg leading-snug text-ink">{clinicTitle}</h3>
                    {loading ? (
                      <div className="mt-2 h-10 w-56 animate-pulse rounded bg-porcelain-deep" />
                    ) : (
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                        {place?.formattedAddress || CLINIC_INFO.regionLine}
                      </p>
                    )}
                    <p className="mt-2 text-[11px] uppercase tracking-[0.1em] tabular-nums text-muted">
                      Plus Code {CLINIC_INFO.plusCode}
                    </p>
                  </div>
                </div>

                {phoneDisplay && phoneHref ? (
                  <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <Phone className="h-4 w-4 shrink-0 text-brass" aria-hidden="true" />
                      <div className="min-w-0">
                        <p className="meta-label">Clinic phone</p>
                        <a
                          href={phoneHref}
                          className="text-sm font-semibold tabular-nums text-ink transition-colors hover:text-pine"
                        >
                          {phoneDisplay}
                        </a>
                      </div>
                    </div>
                    <a
                      href={phoneHref}
                      className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-pine-soft px-4 text-xs font-semibold text-pine transition-colors hover:bg-pine hover:text-white"
                    >
                      Call
                    </a>
                  </div>
                ) : null}

                {/* Opening hours */}
                <div className="border-t border-line pt-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-brass" aria-hidden="true" />
                      <h4 className="meta-label !text-ink">Clinic hours</h4>
                    </div>
                    {place?.isOpenNow !== null && place?.isOpenNow !== undefined ? (
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] ${
                          place.isOpenNow ? 'text-pine' : 'text-muted'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 rounded-full ${
                            place.isOpenNow ? 'bg-pine' : 'bg-muted'
                          }`}
                        />
                        {place.isOpenNow ? 'Open now' : 'Closed'}
                      </span>
                    ) : null}
                  </div>

                  {loading ? (
                    <div className="space-y-2.5">
                      {[0, 1, 2, 3].map((row) => (
                        <div key={row} className="h-4 w-full animate-pulse rounded bg-porcelain-deep" />
                      ))}
                    </div>
                  ) : schedule.length > 0 ? (
                    <dl className="space-y-0.5 text-sm tabular-nums">
                      {schedule.map((entry) => (
                        <div
                          key={entry.day}
                          className={`flex items-baseline justify-between gap-4 rounded-md px-2 py-1.5 ${
                            entry.isToday
                              ? 'bg-pine-soft/70 font-semibold text-ink'
                              : 'text-ink-soft'
                          }`}
                        >
                          <dt>{entry.day}</dt>
                          <dd className="text-right">{entry.hours}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <div className="space-y-3 text-sm leading-relaxed text-ink-soft">
                      <p>
                        Daily timings and holiday updates are published on our{' '}
                        <a
                          href={mapsHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-pine underline decoration-brass/50 underline-offset-4 hover:decoration-brass"
                        >
                          Google Maps listing
                        </a>
                        . Calling ahead is recommended for root canal or surgical consultations.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3 border-t border-line pt-5">
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary flex-1 !px-4"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost !px-4"
                >
                  <span>Listing</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>

          {/* Interactive map / static fallback */}
          <Reveal delay={80} className="min-w-0 md:col-span-7">
            <div className="flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-line bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
                <div
                  role="group"
                  aria-label="Map view style"
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-porcelain-soft p-1"
                >
                  <button
                    type="button"
                    onClick={() => setMapTypeId('roadmap')}
                    aria-pressed={mapTypeId === 'roadmap'}
                    className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                      mapTypeId === 'roadmap'
                        ? 'bg-white text-ink shadow-sm'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    Road map
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapTypeId('hybrid')}
                    aria-pressed={mapTypeId === 'hybrid'}
                    className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                      mapTypeId === 'hybrid'
                        ? 'bg-white text-ink shadow-sm'
                        : 'text-ink-soft hover:text-ink'
                    }`}
                  >
                    Satellite
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setRecenterSignal((prev) => prev + 1)}
                  className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-semibold text-ink-soft transition-colors hover:text-pine"
                >
                  <LocateFixed className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
                  <span>Recentre</span>
                </button>
              </div>

              <div
                className="relative h-[380px] w-full md:h-[440px] lg:h-full lg:min-h-[480px]"
                data-testid="clinic-google-map"
              >
                {hasApiKey ? (
                  <ClinicMapCanvas
                    place={place}
                    mapTypeId={mapTypeId}
                    recenterSignal={recenterSignal}
                  />
                ) : (
                  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-porcelain-soft p-8 text-center">
                    {/* Decorative map grid */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.55]"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, #e4dccf 1px, transparent 1px), linear-gradient(to bottom, #e4dccf 1px, transparent 1px)',
                        backgroundSize: '48px 48px',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(250,247,242,0.35),rgba(242,235,224,0.95)_65%)]"
                    />

                    <div className="relative flex flex-col items-center">
                      <span className="relative flex h-14 w-14 items-center justify-center">
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full bg-brass/15"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute inset-2 rounded-full bg-brass/25"
                        />
                        <MapPin className="relative h-6 w-6 text-pine" aria-hidden="true" />
                      </span>

                      <h3 className="mt-5 font-display text-xl leading-snug text-ink sm:text-2xl">
                        {CLINIC_INFO.name}
                      </h3>
                      <p className="mt-2 max-w-xs text-sm leading-relaxed text-ink-soft">
                        {CLINIC_INFO.regionLine}
                      </p>
                      <p className="mt-2 text-[11px] uppercase tracking-[0.14em] tabular-nums text-muted">
                        {CLINIC_INFO.plusCode} · {CLINIC_INFO.coordinates.lat.toFixed(4)},{' '}
                        {CLINIC_INFO.coordinates.lng.toFixed(4)}
                      </p>

                      <a
                        href={mapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary mt-6 !px-5"
                      >
                        <span>Open interactive map</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-muted">
                        Full Google Map loads on maps.google.com — no tracking scripts run on
                        this page.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
