import { useEffect, useState } from 'react';

interface BuildingImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function BuildingImage({ src, alt, className = '' }: BuildingImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return null;
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}