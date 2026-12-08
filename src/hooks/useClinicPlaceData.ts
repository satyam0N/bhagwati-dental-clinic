/// <reference types="google.maps" />
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { CLINIC_INFO } from '../data/clinicData';
import { isQuotaError } from '../utils/clinicLogic';

export interface LiveGoogleReview {
  authorName: string;
  authorUri: string | null;
  rating: number | null;
  relativePublishTimeDescription: string;
  text: string;
}

export interface ClinicLivePlace {
  id: string;
  displayName: string;
  formattedAddress: string | null;
  nationalPhoneNumber: string | null;
  internationalPhoneNumber: string | null;
  rating: number | null;
  userRatingCount: number | null;
  weekdayDescriptions: string[];
  isOpenNow: boolean | null;
  googleMapsURI: string;
  location: { lat: number; lng: number };
  reviews: LiveGoogleReview[];
  businessStatus: string | null;
}

interface UseClinicPlaceResult {
  place: ClinicLivePlace | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}

function toLatLngLiteral(
  loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): { lat: number; lng: number } {
  if (!loc) return CLINIC_INFO.coordinates;
  if (typeof (loc as google.maps.LatLng).lat === 'function') {
    const latLng = loc as google.maps.LatLng;
    return { lat: latLng.lat(), lng: latLng.lng() };
  }
  const literal = loc as google.maps.LatLngLiteral;
  return { lat: literal.lat, lng: literal.lng };
}

export function useClinicPlaceData(hasApiKey: boolean): UseClinicPlaceResult {
  const placesLibrary = useMapsLibrary('places');
  const [place, setPlace] = useState<ClinicLivePlace | null>(null);
  const [loading, setLoading] = useState<boolean>(hasApiKey);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState<number>(0);

  const lastFetchedAttemptRef = useRef<number>(-1);
  const inFlightRef = useRef<{ attempt: number; promise: Promise<ClinicLivePlace | null> } | null>(
    null
  );

  const retry = useCallback(() => {
    setError(null);
    setAttempt((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!hasApiKey) {
      setLoading(false);
      return;
    }
    if (!placesLibrary) {
      return;
    }
    if (lastFetchedAttemptRef.current === attempt) {
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const fetchClinic = async (): Promise<ClinicLivePlace | null> => {
      const { Place } = placesLibrary;

      const { places } = await Place.searchByText({
        textQuery: 'Bhagwati dental clinic Haridwar',
        fields: [
          'id',
          'displayName',
          'formattedAddress',
          'location',
          'rating',
          'userRatingCount',
          'regularOpeningHours',
          'nationalPhoneNumber',
          'internationalPhoneNumber',
          'googleMapsURI',
          'businessStatus',
        ],
        locationBias: {
          center: CLINIC_INFO.coordinates,
          radius: 800,
        },
        maxResultCount: 1,
        language: 'en',
        region: 'IN',
      });

      const matched = places?.[0];
      if (!matched) {
        return null;
      }

      let reviews: LiveGoogleReview[] = [];
      try {
        await matched.fetchFields({ fields: ['reviews'] });
        if (Array.isArray(matched.reviews)) {
          reviews = matched.reviews
            .filter(
              (rev: google.maps.places.Review) =>
                Boolean(rev?.text?.trim() || rev?.rating)
            )
            .slice(0, 5)
            .map((rev: google.maps.places.Review) => ({
              authorName: rev.authorAttribution?.displayName || 'Google Reviewer',
              authorUri: rev.authorAttribution?.uri || null,
              rating: typeof rev.rating === 'number' ? rev.rating : null,
              relativePublishTimeDescription: rev.relativePublishTimeDescription || '',
              text: rev.text || '',
            }));
        }
      } catch (revErr) {
        if (isQuotaError(revErr)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }

      let isOpenNow: boolean | null = null;
      try {
        if (typeof matched.isOpen === 'function') {
          const openStatus = await matched.isOpen();
          isOpenNow = typeof openStatus === 'boolean' ? openStatus : null;
        }
      } catch {
        isOpenNow = null;
      }

      return {
        id: matched.id,
        displayName: matched.displayName || CLINIC_INFO.name,
        formattedAddress: matched.formattedAddress || null,
        nationalPhoneNumber: matched.nationalPhoneNumber || null,
        internationalPhoneNumber: matched.internationalPhoneNumber || null,
        rating: typeof matched.rating === 'number' ? matched.rating : null,
        userRatingCount:
          typeof matched.userRatingCount === 'number' ? matched.userRatingCount : null,
        weekdayDescriptions: matched.regularOpeningHours?.weekdayDescriptions ?? [],
        isOpenNow,
        googleMapsURI: matched.googleMapsURI || CLINIC_INFO.googleMapsUrl,
        location: toLatLngLiteral(matched.location),
        reviews,
        businessStatus: matched.businessStatus || null,
      };
    };

    const activePromise =
      inFlightRef.current && inFlightRef.current.attempt === attempt
        ? inFlightRef.current.promise
        : (() => {
            const p = fetchClinic();
            inFlightRef.current = { attempt, promise: p };
            return p;
          })();

    activePromise
      .then((result) => {
        if (cancelled) return;
        lastFetchedAttemptRef.current = attempt;
        setPlace(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastFetchedAttemptRef.current = attempt;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setError('Live Google Maps listing details could not be loaded right now.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasApiKey, placesLibrary, attempt]);

  return { place, loading, error, retry };
}
