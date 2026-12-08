import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  aspectClassName?: string;
  /** Adds a slow zoom on hover — use on interactive cards, not on the hero. */
  hoverZoom?: boolean;
}

export function ResilientImage({
  src,
  alt,
  caption,
  className = '',
  aspectClassName = 'aspect-[4/3]',
  hoverZoom = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-porcelain-deep p-6 text-ink-soft ${aspectClassName} ${className}`}
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(176,129,63,0.18),transparent_60%)]"
        />
        <Sparkles className="mb-2 h-5 w-5 text-brass" aria-hidden="true" />
        <p className="max-w-xs text-center font-display text-base text-ink">
          {caption || alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-porcelain-deep ${aspectClassName} ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-transform duration-[900ms] ease-out ${
          hoverZoom ? 'group-hover:scale-[1.04]' : ''
        }`}
      />
    </div>
  );
}
