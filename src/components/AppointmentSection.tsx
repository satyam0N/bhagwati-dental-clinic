import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import { CalendarCheck2, CheckCircle2, Phone, Trash2 } from 'lucide-react';
import { APPOINTMENT_SLOTS, CLINIC_INFO, TREATMENTS } from '../data/clinicData';
import type { ClinicLivePlace } from '../hooks/useClinicPlaceData';
import {
  generateBookingReference,
  getDefaultAppointmentDate,
  validateAppointmentForm,
  type AppointmentFormValues,
  type SavedAppointment,
} from '../utils/clinicLogic';
import { Reveal } from './Reveal';

const STORAGE_KEY = 'satya_dental_clinic_appointments_v1';

const FIELD_CLASS =
  'w-full rounded-lg border border-line-strong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/15';
const LABEL_CLASS = 'mb-1.5 block text-[13px] font-semibold text-ink';
const ERROR_CLASS = 'mt-1.5 text-xs font-medium text-[#b42318]';

interface AppointmentSectionProps {
  selectedTreatment: string;
  onTreatmentChange: (treatment: string) => void;
  place: ClinicLivePlace | null;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

function loadSavedAppointments(): SavedAppointment[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function AppointmentSection({
  selectedTreatment,
  onTreatmentChange,
  place,
  nameInputRef,
}: AppointmentSectionProps) {
  const todayIso = getDefaultAppointmentDate();
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState(todayIso);
  const [preferredSlot, setPreferredSlot] = useState(
    `${APPOINTMENT_SLOTS[0].label} (${APPOINTMENT_SLOTS[0].window})`
  );
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentFormValues, string>>>({});
  const [appointments, setAppointments] = useState<SavedAppointment[]>(() =>
    loadSavedAppointments()
  );
  const [latestConfirmation, setLatestConfirmation] = useState<SavedAppointment | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // Ignore storage write failure in restricted contexts
    }
  }, [appointments]);

  const phoneDisplay = place?.nationalPhoneNumber || place?.internationalPhoneNumber;
  const phoneHref = phoneDisplay ? `tel:${phoneDisplay.replace(/[^+\d]/g, '')}` : null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formValues: AppointmentFormValues = {
      patientName,
      phone,
      treatment: selectedTreatment,
      preferredDate,
      preferredSlot,
      notes,
    };

    const result = validateAppointmentForm(formValues, todayIso);
    if (!result.valid) {
      setErrors(result.errors);
      setLatestConfirmation(null);
      return;
    }

    const newAppointment: SavedAppointment = {
      id: `${Date.now()}`,
      reference: generateBookingReference(preferredDate, appointments.length + 1),
      patientName: patientName.trim(),
      phone: result.normalizedPhone,
      treatment: selectedTreatment,
      preferredDate,
      preferredSlot,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    setAppointments((prev) => [newAppointment, ...prev]);
    setLatestConfirmation(newAppointment);
    setErrors({});
    setPatientName('');
    setPhone('');
    setNotes('');
  };

  const handleRemoveRequest = (id: string) => {
    setAppointments((prev) => prev.filter((item) => item.id !== id));
    if (latestConfirmation?.id === id) {
      setLatestConfirmation(null);
    }
  };

  return (
    <section id="appointment" className="section border-t border-line bg-porcelain-soft">
      <div className="shell">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* Booking form */}
          <div className="min-w-0 md:col-span-7">
            <Reveal>
              <p className="eyebrow">Schedule your visit</p>
              <h2 className="display-lg headline-balance mt-5 text-ink">
                Request an appointment at{' '}
                <em className="display-em">{CLINIC_INFO.name}.</em>
              </h2>
              <p className="lede mt-4 max-w-xl">
                Choose a preferred treatment and time window. Our front desk confirms your exact
                chair time by phone.
              </p>
            </Reveal>

            {latestConfirmation ? (
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-[1.25rem] border border-pine/25 bg-pine-soft/70 p-5 text-ink"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-pine"
                    aria-hidden="true"
                  />
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold">
                      Visit request saved — reference{' '}
                      <span className="tabular-nums">{latestConfirmation.reference}</span>
                    </p>
                    <p className="text-ink-soft">
                      {latestConfirmation.patientName} · {latestConfirmation.treatment} ·{' '}
                      <span className="tabular-nums">{latestConfirmation.preferredDate}</span> ·{' '}
                      {latestConfirmation.preferredSlot}
                    </p>
                    <p className="text-xs text-muted">
                      We will confirm availability on {latestConfirmation.phone}.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-7 space-y-5 rounded-[1.25rem] border border-line bg-white p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="patient-name" className={LABEL_CLASS}>
                    Patient full name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="patient-name"
                    name="patientName"
                    type="text"
                    autoComplete="name"
                    required
                    value={patientName}
                    onChange={(e) => {
                      setPatientName(e.target.value);
                      if (errors.patientName) {
                        setErrors((prev) => ({ ...prev, patientName: undefined }));
                      }
                    }}
                    placeholder="e.g. Aarav Verma"
                    aria-invalid={Boolean(errors.patientName)}
                    aria-describedby={errors.patientName ? 'patient-name-error' : undefined}
                    className={FIELD_CLASS}
                  />
                  {errors.patientName ? (
                    <p id="patient-name-error" className={ERROR_CLASS}>
                      {errors.patientName}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="patient-phone" className={LABEL_CLASS}>
                    Mobile number
                  </label>
                  <input
                    id="patient-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) {
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }
                    }}
                    placeholder="e.g. 98765 43210"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'patient-phone-error' : undefined}
                    className={`${FIELD_CLASS} tabular-nums`}
                  />
                  {errors.phone ? (
                    <p id="patient-phone-error" className={ERROR_CLASS}>
                      {errors.phone}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="treatment-select" className={LABEL_CLASS}>
                    Treatment or consultation
                  </label>
                  <select
                    id="treatment-select"
                    name="treatment"
                    value={selectedTreatment}
                    onChange={(e) => {
                      onTreatmentChange(e.target.value);
                      if (errors.treatment) {
                        setErrors((prev) => ({ ...prev, treatment: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.treatment)}
                    className={FIELD_CLASS}
                  >
                    <option value="General Dental Consultation">General Dental Consultation</option>
                    {TREATMENTS.map((item) => (
                      <option key={item.id} value={item.title}>
                        {item.title}
                      </option>
                    ))}
                  </select>
                  {errors.treatment ? (
                    <p className={ERROR_CLASS}>{errors.treatment}</p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="preferred-date" className={LABEL_CLASS}>
                    Preferred date
                  </label>
                  <input
                    id="preferred-date"
                    name="preferredDate"
                    type="date"
                    min={todayIso}
                    value={preferredDate}
                    onChange={(e) => {
                      setPreferredDate(e.target.value);
                      if (errors.preferredDate) {
                        setErrors((prev) => ({ ...prev, preferredDate: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(errors.preferredDate)}
                    aria-describedby={errors.preferredDate ? 'preferred-date-error' : undefined}
                    className={`${FIELD_CLASS} tabular-nums`}
                  />
                  {errors.preferredDate ? (
                    <p id="preferred-date-error" className={ERROR_CLASS}>
                      {errors.preferredDate}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Preferred time window */}
              <fieldset>
                <legend className={`${LABEL_CLASS} mb-2`}>Preferred time window</legend>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {APPOINTMENT_SLOTS.map((slot) => {
                    const value = `${slot.label} (${slot.window})`;
                    const selected = preferredSlot === value;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setPreferredSlot(value)}
                        aria-pressed={selected}
                        className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine sm:py-3 ${
                          selected
                            ? 'border-pine bg-pine-soft/60 ring-1 ring-pine'
                            : 'border-line bg-white text-ink-soft hover:border-line-strong hover:bg-porcelain'
                        }`}
                      >
                        <span className="block text-sm font-semibold text-ink">{slot.label}</span>
                        <span className="mt-0.5 block text-xs tabular-nums text-muted">
                          {slot.window}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="visit-notes" className={LABEL_CLASS}>
                  Brief visit note{' '}
                  <span className="font-normal text-muted">(optional)</span>
                </label>
                <textarea
                  id="visit-notes"
                  name="notes"
                  rows={3}
                  maxLength={280}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. first-time checkup or tooth sensitivity. Please avoid sharing sensitive medical records online."
                  className={FIELD_CLASS}
                />
                {errors.notes ? <p className={ERROR_CLASS}>{errors.notes}</p> : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <button type="submit" className="btn btn-primary shrink-0">
                  <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
                  <span>Confirm visit request</span>
                </button>

                {phoneHref && phoneDisplay ? (
                  <a
                    href={phoneHref}
                    className="inline-flex items-center gap-2 text-sm font-medium tabular-nums text-ink-soft transition-colors hover:text-pine"
                  >
                    <Phone className="h-4 w-4 text-brass" aria-hidden="true" />
                    <span>Or call {phoneDisplay}</span>
                  </a>
                ) : null}
              </div>
            </form>
          </div>

          {/* Saved visit requests */}
          <aside className="min-w-0 md:col-span-5 md:pt-16 lg:pt-20">
            <Reveal delay={80}>
              <div className="rounded-[1.25rem] border border-line bg-white p-6 sm:p-7 md:sticky md:top-28">
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
                  <h3 className="font-display text-xl leading-snug text-ink">
                    Your visit requests
                  </h3>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] tabular-nums text-muted">
                    {appointments.length}
                  </span>
                </div>

                {appointments.length === 0 ? (
                  <div className="py-8 text-sm leading-relaxed text-ink-soft">
                    <p>
                      Submitted requests appear here with a reference number so you can review or
                      cancel them before your visit.
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      Requests are stored locally on this device only — nothing is uploaded.
                      Please call the clinic directly for urgent same-day toothache relief.
                    </p>
                  </div>
                ) : (
                  <ul className="mt-4 divide-y divide-line" data-testid="saved-appointments-list">
                    {appointments.map((item) => (
                      <li key={item.id} className="py-4 first:pt-1 last:pb-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] tabular-nums text-brass">
                              Ref {item.reference}
                            </p>
                            <p className="text-sm font-semibold text-ink">{item.patientName}</p>
                            <p className="text-sm text-ink-soft">{item.treatment}</p>
                            <p className="text-xs tabular-nums text-muted">
                              {item.preferredDate} · {item.preferredSlot}
                            </p>
                            <p className="text-xs tabular-nums text-muted">{item.phone}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveRequest(item.id)}
                            aria-label={`Cancel request ${item.reference} for ${item.patientName}`}
                            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-transparent text-muted transition-colors hover:border-line hover:bg-porcelain hover:text-[#b42318]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}
