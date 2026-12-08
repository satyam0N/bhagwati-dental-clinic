import type { TreatmentCategory, TreatmentItem } from '../data/clinicData';

export interface AppointmentFormValues {
  patientName: string;
  phone: string;
  treatment: string;
  preferredDate: string;
  preferredSlot: string;
  notes: string;
}

export interface AppointmentValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof AppointmentFormValues, string>>;
  normalizedPhone: string;
}

export interface SavedAppointment extends AppointmentFormValues {
  id: string;
  reference: string;
  createdAt: string;
}

export interface ParsedDayHours {
  day: string;
  hours: string;
  isToday: boolean;
}

export function filterTreatments(
  treatments: readonly TreatmentItem[],
  category: TreatmentCategory
): TreatmentItem[] {
  if (category === 'all') {
    return [...treatments];
  }
  return treatments.filter((item) => item.category === category);
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `+91 ${digits.slice(1, 6)} ${digits.slice(6)}`;
  }
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw.trim();
}

export function isValidPhoneNumber(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return /^[6-9]\d{9}$/.test(digits.slice(1));
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  return digits.length >= 10 && digits.length <= 15;
}

export function getDefaultAppointmentDate(now: Date = new Date()): string {
  const local = new Date(now.getTime());
  if (local.getHours() >= 19) {
    local.setDate(local.getDate() + 1);
  }
  const year = local.getFullYear();
  const month = String(local.getMonth() + 1).padStart(2, '0');
  const day = String(local.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validateAppointmentForm(
  values: AppointmentFormValues,
  todayIso: string
): AppointmentValidationResult {
  const errors: Partial<Record<keyof AppointmentFormValues, string>> = {};
  const trimmedName = values.patientName.trim();

  if (trimmedName.length < 2) {
    errors.patientName = 'Please enter the patient name (at least 2 characters).';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Please enter a mobile number so the clinic can confirm your slot.';
  } else if (!isValidPhoneNumber(values.phone)) {
    errors.phone = 'Enter a valid 10-digit mobile number (e.g., 98765 43210).';
  }

  if (!values.treatment.trim()) {
    errors.treatment = 'Please choose a treatment or consultation reason.';
  }

  if (!values.preferredDate.trim()) {
    errors.preferredDate = 'Please select a preferred visit date.';
  } else if (values.preferredDate < todayIso) {
    errors.preferredDate = 'Please select today or an upcoming date.';
  }

  if (!values.preferredSlot.trim()) {
    errors.preferredSlot = 'Please pick a preferred time window.';
  }

  if (values.notes.trim().length > 280) {
    errors.notes = 'Keep visit notes brief (under 280 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedPhone: normalizeIndianPhone(values.phone),
  };
}

export function generateBookingReference(dateIso: string, sequence: number): string {
  const compactDate = dateIso.replace(/-/g, '').slice(2);
  const seq = String(Math.max(1, sequence)).padStart(3, '0');
  return `SDC-${compactDate}-${seq}`;
}

const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function parseWeeklySchedule(
  weekdayDescriptions: readonly string[] | undefined,
  todayDayIndex: number = new Date().getDay()
): ParsedDayHours[] {
  if (!weekdayDescriptions || weekdayDescriptions.length === 0) {
    return [];
  }

  const todayName = WEEKDAY_NAMES[todayDayIndex] ?? '';

  return weekdayDescriptions.map((line) => {
    const separatorIdx = line.indexOf(':');
    if (separatorIdx === -1) {
      return {
        day: line.trim(),
        hours: 'See Google Maps',
        isToday: line.toLowerCase().includes(todayName.toLowerCase()),
      };
    }
    const day = line.slice(0, separatorIdx).trim();
    const hours = line.slice(separatorIdx + 1).trim();
    return {
      day,
      hours: hours || 'Hours vary',
      isToday: day.toLowerCase() === todayName.toLowerCase(),
    };
  });
}

export function getTodayHoursLabel(
  weekdayDescriptions: readonly string[] | undefined,
  todayDayIndex: number = new Date().getDay()
): string | null {
  const schedule = parseWeeklySchedule(weekdayDescriptions, todayDayIndex);
  const todayEntry = schedule.find((entry) => entry.isToday);
  return todayEntry ? todayEntry.hours : null;
}

export function isQuotaError(error: unknown): boolean {
  if (!error) return false;
  const text =
    typeof error === 'string'
      ? error
      : error instanceof Error
        ? `${error.name} ${error.message}`
        : JSON.stringify(error);
  const upper = text.toUpperCase();
  return (
    upper.includes('OVER_QUERY_LIMIT') ||
    upper.includes('RESOURCE_EXHAUSTED') ||
    upper.includes('OVERQUOTAMAPERROR') ||
    upper.includes('QUOTAEXCEEDEDERROR') ||
    upper.includes('429')
  );
}

export interface ReviewItem {
  authorName: string;
  authorUri: string | null;
  rating: number | null;
  relativePublishTimeDescription: string;
  text: string;
}

export type ReviewFilterMode = 'highlighted' | 'all';

export function selectClinicReviews(
  reviews: readonly ReviewItem[],
  mode: ReviewFilterMode
): ReviewItem[] {
  if (mode === 'all') {
    return [...reviews];
  }
  const highRated = reviews
    .filter((rev) => (rev.rating ?? 0) >= 4)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  return highRated.length > 0 ? highRated : [...reviews];
}

const CANONICAL_CLINIC_TITLE = 'Bhagwati Dental Clinic';

export function formatClinicTitle(displayName?: string | null): string {
  if (!displayName) return CANONICAL_CLINIC_TITLE;
  const normalized = displayName.trim();
  // The live Google Maps name is a long SEO string
  // ("Bhagwati dental clinic - Best Dental Clinic in Haridwar | ...");
  // show the clean clinic name instead.
  if (/^bhagwati\s+dental\s+clinic\b/i.test(normalized)) {
    return CANONICAL_CLINIC_TITLE;
  }
  return normalized;
}

