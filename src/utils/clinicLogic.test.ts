import test from 'node:test';
import assert from 'node:assert/strict';
import { TREATMENTS } from '../data/clinicData';
import {
  filterTreatments,
  formatClinicTitle,
  generateBookingReference,
  getDefaultAppointmentDate,
  getTodayHoursLabel,
  isQuotaError,
  normalizeIndianPhone,
  parseWeeklySchedule,
  selectClinicReviews,
  validateAppointmentForm,
} from './clinicLogic';

test('filterTreatments returns all treatments for "all" and filters accurately by category', () => {
  const all = filterTreatments(TREATMENTS, 'all');
  assert.equal(all.length, TREATMENTS.length);

  const ortho = filterTreatments(TREATMENTS, 'orthodontics');
  assert.ok(ortho.length > 0);
  assert.ok(ortho.every((item) => item.category === 'orthodontics'));

  const preventive = filterTreatments(TREATMENTS, 'preventive');
  assert.ok(preventive.length > 0);
  assert.ok(preventive.every((item) => item.category === 'preventive'));
});

test('normalizeIndianPhone formats 10-digit, 0-prefixed, and +91 numbers cleanly', () => {
  assert.equal(normalizeIndianPhone('9410130724'), '+91 94101 30724');
  assert.equal(normalizeIndianPhone('+91-94101-30724'), '+91 94101 30724');
  assert.equal(normalizeIndianPhone('09410130724'), '+91 94101 30724');
});

test('validateAppointmentForm rejects missing required fields and past dates', () => {
  const invalid = validateAppointmentForm(
    {
      patientName: 'A',
      phone: '1234',
      treatment: '',
      preferredDate: '2026-12-01',
      preferredSlot: '',
      notes: '',
    },
    '2026-12-08'
  );

  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.patientName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.treatment);
  assert.ok(invalid.errors.preferredDate);
  assert.ok(invalid.errors.preferredSlot);
});

test('validateAppointmentForm accepts valid patient details and normalizes phone', () => {
  const valid = validateAppointmentForm(
    {
      patientName: 'Rohan Sharma',
      phone: '9876543210',
      treatment: 'Painless Root Canal Therapy',
      preferredDate: '2026-12-10',
      preferredSlot: 'Morning (10:00 AM – 1:00 PM)',
      notes: 'Mild sensitivity on upper molar.',
    },
    '2026-12-08'
  );

  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
  assert.equal(valid.normalizedPhone, '+91 98765 43210');
});

test('generateBookingReference formats predictable clinic references', () => {
  assert.equal(generateBookingReference('2026-12-10', 1), 'SDC-261210-001');
  assert.equal(generateBookingReference('2026-12-10', 24), 'SDC-261210-024');
});

test('getDefaultAppointmentDate rolls to next day after 7 PM local time', () => {
  const morning = new Date(2026, 11, 8, 11, 30, 0);
  const lateEvening = new Date(2026, 11, 8, 20, 15, 0);
  assert.equal(getDefaultAppointmentDate(morning), '2026-12-08');
  assert.equal(getDefaultAppointmentDate(lateEvening), '2026-12-09');
});

test('parseWeeklySchedule and getTodayHoursLabel highlight today accurately', () => {
  const sampleHours = [
    'Monday: 10:00 AM – 8:00 PM',
    'Tuesday: 10:00 AM – 8:00 PM',
    'Wednesday: 10:00 AM – 8:00 PM',
    'Sunday: Closed',
  ];

  // Tuesday = day index 2
  const parsed = parseWeeklySchedule(sampleHours, 2);
  assert.equal(parsed.length, 4);
  assert.equal(parsed[1].day, 'Tuesday');
  assert.equal(parsed[1].isToday, true);
  assert.equal(parsed[0].isToday, false);
  assert.equal(getTodayHoursLabel(sampleHours, 2), '10:00 AM – 8:00 PM');
  assert.equal(getTodayHoursLabel(sampleHours, 0), 'Closed');
  assert.equal(getTodayHoursLabel(undefined, 2), null);
});

test('isQuotaError detects Maps Platform quota failures without false positives', () => {
  assert.equal(isQuotaError(new Error('RESOURCE_EXHAUSTED: Quota exceeded')), true);
  assert.equal(isQuotaError('OVER_QUERY_LIMIT'), true);
  assert.equal(isQuotaError({ status: 429 }), true);
  assert.equal(isQuotaError(new Error('Network timeout')), false);
  assert.equal(isQuotaError(null), false);
});

test('selectClinicReviews prioritizes 4+ star reviews in highlighted mode and preserves all in all mode', () => {
  const sample = [
    { authorName: 'A', authorUri: null, rating: 1, relativePublishTimeDescription: '1m ago', text: 'Bad' },
    { authorName: 'B', authorUri: null, rating: 5, relativePublishTimeDescription: '2m ago', text: 'Great' },
    { authorName: 'C', authorUri: null, rating: 4, relativePublishTimeDescription: '3m ago', text: 'Good' },
  ];

  const highlighted = selectClinicReviews(sample, 'highlighted');
  assert.equal(highlighted.length, 2);
  assert.equal(highlighted[0].authorName, 'B');
  assert.equal(highlighted[1].authorName, 'C');

  const all = selectClinicReviews(sample, 'all');
  assert.equal(all.length, 3);
});

test('formatClinicTitle normalizes the long Google Maps clinic name cleanly', () => {
  assert.equal(formatClinicTitle('Bhagwati dental clinic'), 'Bhagwati Dental Clinic');
  assert.equal(
    formatClinicTitle(
      'Bhagwati dental clinic - Best Dental Clinic in Haridwar | Best Dentist in Haridwar'
    ),
    'Bhagwati Dental Clinic'
  );
  assert.equal(formatClinicTitle(null), 'Bhagwati Dental Clinic');
  assert.equal(formatClinicTitle('Bhagwati Dental Care'), 'Bhagwati Dental Care');
});

