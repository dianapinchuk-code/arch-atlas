import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface BuildingImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function BuildingImage({ src, alt, className = '' }: BuildingImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-sand-bg text-ink-muted ${className}`}
      >
        <Building2 className="h-8 w-8 opacity-60" aria-hidden="true" />
        <span className="mt-1 px-2 text-center text-xs">Фото будівлі</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}