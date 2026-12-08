import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  TREATMENT_CATEGORIES,
  TREATMENTS,
  type TreatmentCategory,
} from '../data/clinicData';
import { filterTreatments } from '../utils/clinicLogic';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface TreatmentsSectionProps {
  selectedTreatment: string;
  onSelectTreatment: (treatmentTitle: string) => void;
}

interface DragState {
  startX: number;
  startScrollLeft: number;
  moved: boolean;
}

/**
 * Treatments shown as a horizontal scroll-snap slider.
 * Native touch scrolling + snapping on tablets/phones, pointer dragging with a
 * mouse, arrow controls, keyboard support, and a scroll progress indicator.
 */
export function TreatmentsSection({
  selectedTreatment,
  onSelectTreatment,
}: TreatmentsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<TreatmentCategory>('all');
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  const visibleTreatments = filterTreatments(TREATMENTS, activeCategory);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollPrev(el.scrollLeft > 4);
    setCanScrollNext(el.scrollLeft < maxScroll - 4);
    setProgress(maxScroll > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maxScroll)) : 0);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateScrollState]);

  // Reset to the start of the track whenever the filter changes.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollLeft = 0;
    const frame = window.requestAnimationFrame(updateScrollState);
    return () => window.cancelAnimationFrame(frame);
  }, [activeCategory, updateScrollState]);

  const scrollByCard = useCallback((direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const firstSlide = el.querySelector<HTMLElement>('[data-slide]');
    const cardWidth = firstSlide?.offsetWidth ?? Math.round(el.clientWidth * 0.85);
    const gap = Number.parseFloat(window.getComputedStyle(el).columnGap) || 24;
    el.scrollBy({ left: direction * (cardWidth + gap), behavior: 'smooth' });
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = scrollRef.current;
    if (!el) return;
    suppressClickRef.current = false;
    dragRef.current = {
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setDragging(true);
    el.setPointerCapture(event.pointerId);
    el.style.scrollSnapType = 'none';
    el.style.scrollBehavior = 'auto';
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    const drag = dragRef.current;
    if (!el || !drag) return;
    const deltaX = event.clientX - drag.startX;
    if (Math.abs(deltaX) > 4) drag.moved = true;
    el.scrollLeft = drag.startScrollLeft - deltaX;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    const drag = dragRef.current;
    if (!el || !drag) return;
    if (el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
    el.style.scrollSnapType = '';
    el.style.scrollBehavior = '';
    setDragging(false);
    if (drag.moved) {
      suppressClickRef.current = true;
      // The click that follows this pointerup is suppressed, then the guard
      // clears so the next genuine click is not swallowed.
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
    dragRef.current = null;
  };

  // A drag that ends over a card must not also trigger "Select for Appointment".
  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByCard(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollByCard(-1);
    }
  };

  return (
    <section id="treatments" className="section border-t border-line bg-porcelain-soft">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow">Clinical services</p>
            <h2 className="display-lg headline-balance mt-5 max-w-2xl text-ink">
              Comprehensive care for every stage of{' '}
              <em className="display-em">oral health.</em>
            </h2>
          </Reveal>

          <Reveal delay={80} className="lg:col-span-5">
            <p className="lede max-w-md lg:pb-2">
              Swipe or scroll through treatments, then pick one to pre-fill your visit request
              with the front desk.
            </p>
          </Reveal>
        </div>

        {/* Category filter: wrapped chips on phones, underlined tabs from tablet up. */}
        <div
          role="tablist"
          aria-label="Filter dental treatments by category"
          className="mt-8 grid grid-cols-2 gap-2 sm:mt-9 sm:flex sm:gap-6 sm:border-b sm:border-line sm:pb-0.5"
        >
          {TREATMENT_CATEGORIES.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className={`relative inline-flex min-h-11 items-center justify-center gap-1 rounded-full border px-2 py-2 text-center text-[11px] font-semibold uppercase leading-[1.2] tracking-[0.08em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine sm:justify-start sm:whitespace-nowrap sm:rounded-none sm:border-0 sm:px-0 sm:py-0 sm:pb-3 sm:text-left sm:text-[13px] sm:tracking-[0.14em] sm:focus-visible:outline-offset-4 ${
                  active
                    ? 'border-pine bg-pine text-white sm:bg-transparent sm:text-ink'
                    : 'border-line bg-white text-ink-soft hover:border-line-strong sm:border-transparent sm:bg-transparent sm:text-muted sm:hover:text-ink-soft'
                }`}
              >
                {tab.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-px hidden h-px bg-brass transition-transform duration-300 sm:block ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Horizontal scroll-snap slider */}
        <div
          ref={scrollRef}
          role="group"
          aria-label="Dental treatment slider"
          tabIndex={0}
          onScroll={updateScrollState}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={handleClickCapture}
          onKeyDown={handleKeyDown}
          className={`no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain px-5 pb-2 sm:mx-0 sm:gap-6 sm:px-0 sm:scroll-pl-0 scroll-pl-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine ${
            dragging ? 'cursor-grabbing select-none' : 'cursor-grab'
          }`}
        >
          {visibleTreatments.map((item, index) => {
            const isMarquee = Boolean(item.featured && item.image);
            const isChosen = selectedTreatment === item.title;

            return (
              <article
                key={item.id}
                data-slide
                className={`group relative flex w-[86vw] max-w-[520px] shrink-0 snap-start flex-col overflow-hidden rounded-[1.25rem] border bg-white transition-[border-color,box-shadow,transform] duration-300 sm:w-[520px] sm:max-w-none md:w-[600px] lg:w-[640px] ${
                  isMarquee ? 'md:grid md:grid-cols-12' : ''
                } ${
                  isChosen
                    ? 'border-pine/45 shadow-[0_26px_60px_-40px_rgba(12,79,72,0.7)]'
                    : 'border-line hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[0_26px_60px_-44px_rgba(20,32,31,0.55)]'
                }`}
              >
                {isMarquee && item.image ? (
                  <div className="relative md:col-span-5">
                    <ResilientImage
                      src={item.image}
                      alt={item.imageAlt || item.title}
                      caption={item.title}
                      aspectClassName="aspect-[16/10] md:aspect-auto md:h-full"
                      className="h-full"
                      hoverZoom
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 to-transparent md:bg-gradient-to-r"
                    />
                  </div>
                ) : null}

                <div className="flex flex-1 flex-col justify-between p-5 sm:col-span-7 sm:p-8 md:col-span-7">
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        aria-hidden="true"
                        className="font-display text-2xl font-light italic leading-none text-brass/70 tabular-nums sm:text-3xl"
                      >
                        {item.number}
                      </span>
                      <span className="meta-label">
                        {String(index + 1).padStart(2, '0')} /{' '}
                        {String(visibleTreatments.length).padStart(2, '0')}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg leading-snug text-ink sm:mt-4 sm:text-[26px]">
                      {item.title}
                    </h3>

                    <p className="mt-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted sm:text-[11px] sm:tracking-[0.16em]">
                      {item.categoryLabel}
                      <span aria-hidden="true" className="px-2 text-brass/60">
                        ·
                      </span>
                      {item.visitNote}
                    </p>

                    <p className="mt-3.5 text-[13.5px] leading-relaxed text-ink-soft sm:mt-4 sm:text-[15px]">
                      {item.summary}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[13.5px] text-ink-soft sm:mt-5 sm:space-y-2.5 sm:pt-5 sm:text-sm">
                      {item.highlights.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-brass"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4 sm:mt-7 sm:pt-5">
                    <span className="text-[10px] font-medium uppercase leading-snug tracking-[0.12em] text-muted sm:text-[11px]">
                      {item.comfortNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectTreatment(item.title)}
                      aria-label={`Select ${item.title} for appointment`}
                      className={`inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine ${
                        isChosen
                          ? 'bg-pine text-white'
                          : 'bg-pine-soft text-pine hover:bg-pine hover:text-white'
                      }`}
                    >
                      <span>{isChosen ? 'Selected' : 'Select'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Slider controls */}
        <div className="mt-7 flex items-center justify-between gap-5">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div
              aria-hidden="true"
              className="h-px w-full max-w-[220px] overflow-hidden bg-line-strong"
            >
              <div
                className="h-px bg-pine transition-[width] duration-200"
                style={{ width: `${Math.max(10, progress * 100)}%` }}
              />
            </div>
            <p className="shrink-0 text-[11px] uppercase tracking-[0.16em] text-muted">
              <span className="sm:hidden">Swipe</span>
              <span className="hidden sm:inline">Drag · arrows</span>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={!canScrollPrev}
              aria-label="Show previous treatments"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-line-strong bg-white text-ink transition-colors hover:border-pine hover:text-pine disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={!canScrollNext}
              aria-label="Show next treatments"
              className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-pine bg-pine text-white transition-colors hover:bg-pine-deep disabled:cursor-not-allowed disabled:border-line-strong disabled:bg-white disabled:text-ink disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
