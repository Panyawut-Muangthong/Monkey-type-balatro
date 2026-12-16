import { useState } from 'react';

interface CardArtProps {
  id: string;
  name: string;
  fallbackIcon: string;
  className?: string;
  fallbackClassName?: string;
}

export function CardArt({
  id,
  name,
  fallbackIcon,
  className = 'h-12 w-12 rounded-lg object-cover',
  fallbackClassName = 'text-2xl leading-none',
}: CardArtProps) {
  const [failedId, setFailedId] = useState<string | null>(null);

  if (failedId === id) {
    return (
      <span className={fallbackClassName} aria-hidden="true">
        {fallbackIcon}
      </span>
    );
  }

  return (
    <img
      src={`./cards/${id}.webp`}
      alt={name}
      style={{ imageRendering: 'pixelated' }}
      className={className}
      onError={() => setFailedId(id)}
      draggable={false}
    />
  );
}
