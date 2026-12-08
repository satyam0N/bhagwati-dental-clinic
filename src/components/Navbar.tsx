import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

interface NavbarProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { href: '#treatments', label: 'Treatments' },
  { href: '#clinic', label: 'Clinic' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#location', label: 'Location' },
  { href: '#appointment', label: 'Book Visit' },
];

export function Navbar({ onBookClick }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBook = () => {
    setMobileOpen(false);
    onBookClick();
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-line bg-porcelain/85 backdrop-blur-md shadow-[0_10px_30px_-26px_rgba(20,32,31,0.7)]'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="shell flex h-[68px] items-center justify-between gap-4 lg:gap-8">
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
          aria-label={`${CLINIC_INFO.name} — home`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-brass/50 bg-pine font-display text-sm font-semibold text-porcelain">
            B
          </span>
          <span className="leading-none">
            <span className="block font-display text-[17px] font-medium tracking-tight text-ink">
              Bhagwati
            </span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.32em] text-muted">
              Dental Clinic
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-5 text-[13px] font-medium text-ink-soft lg:flex lg:gap-8 lg:text-sm"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative inline-flex min-h-11 items-center whitespace-nowrap py-1 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
            >
              {link.label}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-brass transition-transform duration-300 group-hover:scale-x-100"
              />
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden lg:flex">
            <button
              type="button"
              onClick={handleBook}
              className="btn btn-primary !min-h-11 !px-5 !py-2"
            >
              <span>Book Appointment</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:border-pine hover:text-pine focus-visible:outline-2 focus-visible:outline-pine lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-line bg-porcelain px-5 pb-5 pt-3 lg:hidden"
        >
          <div className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-12 items-center justify-between border-b border-line/70 py-3 text-base font-medium text-ink transition-colors hover:text-pine"
              >
                {link.label}
                <ArrowUpRight className="h-4 w-4 text-brass" aria-hidden="true" />
              </a>
            ))}
            <button type="button" onClick={handleBook} className="btn btn-primary mt-4 w-full">
              Book Appointment
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
