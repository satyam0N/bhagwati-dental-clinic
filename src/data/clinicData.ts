export type TreatmentCategory = 'all' | 'restorative' | 'orthodontics' | 'preventive';

export interface TreatmentItem {
  id: string;
  number: string;
  title: string;
  category: Exclude<TreatmentCategory, 'all'>;
  categoryLabel: string;
  visitNote: string;
  comfortNote: string;
  summary: string;
  highlights: string[];
  featured?: boolean;
  image?: string;
  imageAlt?: string;
}

export interface CareStandard {
  number: string;
  title: string;
  description: string;
}

export interface AppointmentSlot {
  id: string;
  label: string;
  window: string;
}

export const CLINIC_INFO = {
  name: 'Bhagwati Dental Clinic',
  shortLocation: 'Haridwar, Uttarakhand',
  regionLine: 'Haridwar, Uttarakhand',
  plusCode: '7JXWW4MM+FJFJ',
  coordinates: {
    lat: 29.9336813,
    lng: 78.1340759,
  },
  googleMapsUrl:
    'https://www.google.com/maps/place/Bhagwati+dental+clinic+-+Best+Dental+Clinic+in+Haridwar+%7C+Best+Dentist+in+Haridwar/@29.9336813,78.1340759,703m/data=!3m2!1e3!4b1!4m6!3m5!1s0x390946fde534a3d1:0xe40599b0adf1096f!8m2!3d29.9336813!4d78.1340759!16s%2Fg%2F1q6jhk46k',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=29.9336813,78.1340759&destination_place_id=',
} as const;

// Images live in src/assets and are served/copied as static files, so build
// the URL from BASE_URL to keep working under a GitHub Pages sub-path.
const clinicImage = (file: string) =>
  `${import.meta.env?.BASE_URL ?? '/'}src/assets/images/${file}`;

export const CLINIC_IMAGES = {
  heroSuite: clinicImage('hero_dental_suite_1796725233183.jpg'),
  receptionLounge: clinicImage('clinic_reception_lounge_1796725234439.jpg'),
  digitalDiagnostics: clinicImage('treatment_digital_diagnostics_1796725235551.jpg'),
  smileConsultation: clinicImage('treatment_smile_consultation_1796725241671.jpg'),
} as const;

export const TREATMENT_CATEGORIES: { id: TreatmentCategory; label: string }[] = [
  { id: 'all', label: 'All Treatments' },
  { id: 'restorative', label: 'Restorative' },
  { id: 'orthodontics', label: 'Orthodontics' },
  { id: 'preventive', label: 'Preventive & Cosmetic' },
];

export const TREATMENTS: TreatmentItem[] = [
  {
    id: 'root-canal-therapy',
    number: '01.',
    title: 'Painless Root Canal Therapy',
    category: 'restorative',
    categoryLabel: 'Restorative',
    visitNote: '1–2 Visits',
    comfortNote: 'Gentle local anesthesia',
    summary:
      'Preserving natural teeth with rotary endodontics and precise digital imaging to relieve deep toothache quickly and comfortably.',
    highlights: [
      'Digital apex location & low-dose X-ray verification',
      'Thorough infection removal and biocompatible sealing',
      'Custom tooth-colored zirconia or porcelain crown options',
    ],
    featured: true,
    image: CLINIC_IMAGES.digitalDiagnostics,
    imageAlt:
      'Sterile stainless dental instruments on a porcelain tray beside a digital dental scan display',
  },
  {
    id: 'implants-crowns',
    number: '02.',
    title: 'Dental Implants, Crowns & Bridges',
    category: 'restorative',
    categoryLabel: 'Restorative',
    visitNote: 'Staged care plan',
    comfortNote: 'Natural shade matching',
    summary:
      'Long-term replacement for missing or fractured teeth designed to restore natural chewing strength and seamless appearance.',
    highlights: [
      'Titanium implant placement & prosthetic planning',
      'Metal-free zirconia and ceramic crown restorations',
      'Precision bite alignment for everyday comfort',
    ],
  },
  {
    id: 'orthodontics-braces',
    number: '03.',
    title: 'Braces & Orthodontic Alignment',
    category: 'orthodontics',
    categoryLabel: 'Orthodontics',
    visitNote: 'Monthly check-ins',
    comfortNote: 'Teens & adults',
    summary:
      'Thoughtfully paced orthodontic treatment for crowding, spacing, and bite correction using ceramic, metal, or clear aligner systems.',
    highlights: [
      'Comprehensive facial and bite assessment before starting',
      'Metal, tooth-colored ceramic, and clear aligner options',
      'Retention guidance to protect long-term alignment',
    ],
    featured: true,
    image: CLINIC_IMAGES.smileConsultation,
    imageAlt:
      'Dentist explaining a dental model calmly to a smiling patient inside a sunlit treatment room',
  },
  {
    id: 'scaling-preventive',
    number: '04.',
    title: 'Ultrasonic Scaling & Gum Care',
    category: 'preventive',
    categoryLabel: 'Preventive & Cosmetic',
    visitNote: 'Single 30-min visit',
    comfortNote: 'Routine 6-month care',
    summary:
      'Gentle ultrasonic plaque and tartar removal paired with gum health evaluation to prevent bleeding gums, sensitivity, and decay.',
    highlights: [
      'Gentle ultrasonic cleaning with surface polishing',
      'Early cavity screening and gum pocket evaluation',
      'Personalized home brushing and sensitivity guidance',
    ],
  },
  {
    id: 'tooth-colored-fillings',
    number: '05.',
    title: 'Tooth-Colored Fillings & Smile Shaping',
    category: 'preventive',
    categoryLabel: 'Preventive & Cosmetic',
    visitNote: 'Single visit',
    comfortNote: 'Composite bonding',
    summary:
      'Conservative composite restorations that repair cavities, chipped edges, and small gaps while blending invisibly with surrounding enamel.',
    highlights: [
      'Mercury-free nano-hybrid composite resin',
      'Minimally invasive cavity preparation',
      'Natural enamel polish and shade blending',
    ],
  },
  {
    id: 'wisdom-tooth-extractions',
    number: '06.',
    title: 'Wisdom Tooth & Gentle Extractions',
    category: 'restorative',
    categoryLabel: 'Restorative',
    visitNote: 'Same-day relief',
    comfortNote: 'Guided post-op care',
    summary:
      'Careful removal of impacted wisdom teeth or non-restorable teeth with clear aftercare instructions for smooth, predictable healing.',
    highlights: [
      'Diagnostic X-ray evaluation prior to extraction',
      'Atraumatic technique to minimize swelling',
      'Written aftercare instructions and follow-up check',
    ],
  },
];

export const CARE_STANDARDS: CareStandard[] = [
  {
    number: '01.',
    title: 'Strict Instrument Sterilization',
    description:
      'Every reusable instrument goes through sealed autoclave sterilization cycles, paired with single-use disposables for each patient visit.',
  },
  {
    number: '02.',
    title: 'Clear Explanations First',
    description:
      'Before any procedure begins, we walk you through your examination findings, treatment options, timeline, and estimated fees in plain language.',
  },
  {
    number: '03.',
    title: 'Calm, Unhurried Appointments',
    description:
      'We schedule realistic consultation windows so anxious patients, children, and seniors never feel rushed in the chair.',
  },
  {
    number: '04.',
    title: 'Conservative, Tooth-Preserving Focus',
    description:
      'Our priority is protecting your natural tooth structure whenever possible through early preventive care and precise restorations.',
  },
];

export const APPOINTMENT_SLOTS: AppointmentSlot[] = [
  { id: 'morning', label: 'Morning', window: '10:00 AM – 1:00 PM' },
  { id: 'afternoon', label: 'Afternoon', window: '2:00 PM – 5:00 PM' },
  { id: 'evening', label: 'Evening', window: '5:30 PM – 8:00 PM' },
];
