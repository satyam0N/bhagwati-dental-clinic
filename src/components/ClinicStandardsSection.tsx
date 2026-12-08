import { CARE_STANDARDS, CLINIC_IMAGES, CLINIC_INFO } from '../data/clinicData';
import { Reveal } from './Reveal';
import { ResilientImage } from './ResilientImage';

export function ClinicStandardsSection() {
  return (
    <section id="clinic" className="section border-t border-line bg-porcelain">
      <div className="shell">
        <div className="grid gap-12 md:grid-cols-12 md:gap-10 lg:gap-16">
          {/* Left editorial visual — sticky on wide screens */}
          <div className="min-w-0 md:col-span-5">
            <Reveal className="md:sticky md:top-28">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="arch-ring pointer-events-none absolute -inset-3 hidden sm:block"
                />
                <ResilientImage
                  src={CLINIC_IMAGES.receptionLounge}
                  alt="Calm, daylight-filled reception lounge at Bhagwati Dental Clinic"
                  caption="Calm Patient Reception Area"
                  aspectClassName="aspect-[4/5] max-h-[560px] sm:aspect-[4/3] md:aspect-[4/5]"
                  className="arch-frame border border-line-strong/70"
                />

                <figure className="mt-5 border-l border-brass/60 pl-4">
                  <blockquote className="font-display text-lg italic leading-snug text-ink">
                    “A clinic should feel quieter the moment you walk in.”
                  </blockquote>
                  <figcaption className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                    {CLINIC_INFO.shortLocation}
                  </figcaption>
                </figure>
              </div>
            </Reveal>
          </div>

          {/* Right philosophy & standards */}
          <div className="min-w-0 md:col-span-7">
            <Reveal>
              <p className="eyebrow">Inside the clinic</p>
              <h2 className="display-lg headline-balance mt-5 text-ink">
                Thoughtful clinical standards,{' '}
                <em className="display-em">without the hospital rush.</em>
              </h2>
              <p className="lede mt-5 max-w-xl">
                Dental visits work best when you know exactly what is happening at every step.
                We pair modern diagnostic imaging and strict sterilisation with patient,
                respectful chairside communication.
              </p>
            </Reveal>

            <div className="mt-10 divide-y divide-line border-t border-line">
              {CARE_STANDARDS.map((item, index) => (
                <Reveal key={item.number} delay={index * 60}>
                  <div className="group grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 py-6 sm:gap-x-7">
                    <span
                      aria-hidden="true"
                      className="font-display text-xl font-light italic leading-none text-brass tabular-nums sm:text-2xl"
                    >
                      {item.number.replace('.', '')}
                    </span>
                    <div>
                      <h3 className="font-display text-lg leading-snug text-ink sm:text-xl">
                        {item.title}
                      </h3>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
