import { useCallback, useEffect, useRef, useState } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { AppointmentSection } from './components/AppointmentSection';
import { ClinicStandardsSection } from './components/ClinicStandardsSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LocationMapSection } from './components/LocationMapSection';
import { Navbar } from './components/Navbar';
import { ReviewsSection } from './components/ReviewsSection';
import { TreatmentsSection } from './components/TreatmentsSection';
import { useClinicPlaceData } from './hooks/useClinicPlaceData';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function ClinicWebsiteContent({ hasApiKey }: { hasApiKey: boolean }) {
  const { place, loading, error, retry } = useClinicPlaceData(hasApiKey);
  const [selectedTreatment, setSelectedTreatment] = useState<string>(
    'General Dental Consultation'
  );
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const scrollToAppointment = useCallback(() => {
    const el = document.getElementById('appointment');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  }, []);

  const handleSelectTreatment = useCallback(
    (treatmentTitle: string) => {
      setSelectedTreatment(treatmentTitle);
      scrollToAppointment();
    },
    [scrollToAppointment]
  );

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-porcelain text-ink">
      <Navbar onBookClick={scrollToAppointment} />

      <main className="w-full max-w-full flex-1 overflow-x-clip">
        <HeroSection
          place={place}
          loading={loading}
          onBookClick={scrollToAppointment}
        />

        <TreatmentsSection
          selectedTreatment={selectedTreatment}
          onSelectTreatment={handleSelectTreatment}
        />

        <ClinicStandardsSection />

        <ReviewsSection
          place={place}
          loading={loading}
          error={error}
          onRetry={retry}
        />

        <LocationMapSection
          place={place}
          loading={loading}
          hasApiKey={hasApiKey}
        />

        <AppointmentSection
          selectedTreatment={selectedTreatment}
          onTreatmentChange={setSelectedTreatment}
          place={place}
          nameInputRef={nameInputRef}
        />
      </main>

      <Footer place={place} />
    </div>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
    };
  }, []);

  const hasApiKey = Boolean(GOOGLE_MAPS_API_KEY && GOOGLE_MAPS_API_KEY.trim().length > 0);

  return (
    <>
      {quotaExceeded ? (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      ) : null}

      {hasApiKey ? (
        <APIProvider
          apiKey={GOOGLE_MAPS_API_KEY!}
          language="en"
          region="IN"
        >
          <ClinicWebsiteContent hasApiKey={true} />
        </APIProvider>
      ) : (
        <ClinicWebsiteContent hasApiKey={false} />
      )}
    </>
  );
}
