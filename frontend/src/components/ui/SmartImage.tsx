import { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  ratio?: string;
}

const fallbackSvg = (label = 'هدية') =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='750'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23f7f3ea'/%3E%3Cstop offset='100%25' stop-color='%23e3dac6'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='600' height='750' fill='url(%23g)'/%3E%3Crect x='230' y='250' width='140' height='100' rx='10' fill='%23c6a15b'/%3E%3Crect x='285' y='230' width='30' height='140' rx='6' fill='%23c6a15b'/%3E%3Cpath d='M230 300 h140 M250 330 l40 -18 M350 330 l-40 -18' stroke='%23fff' stroke-width='6' stroke-linecap='round' fill='none'/%3E%3Ctext x='50%25' y='55%25' font-size='26' text-anchor='middle' font-family='sans-serif' fill='%238a8576'%3E${encodeURIComponent(label)}%3C/text%3E%3C/svg%3E`;

export function SmartImage({ src, alt, className = '', ratio }: SmartImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className={`relative overflow-hidden ${ratio || ''} ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      {!loaded && !error && <div className="absolute inset-0 skeleton" />}
      {error ? (
        <img
          src={fallbackSvg(alt.slice(0, 30))}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  );
}
