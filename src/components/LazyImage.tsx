import React, { useRef, useState, useEffect } from 'react';
import { isImagePreloaded } from '../utils/mediaPreloader';

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  className?: string;
}

/**
 * Drop-in replacement for <img> with:
 *  - loading="lazy" + decoding="async"
 *  - Blur-up placeholder while loading
 *  - Graceful error state
 */
const LazyImage: React.FC<LazyImageProps> = ({ src, alt, className = '', ...props }) => {
  const [loaded, setLoaded] = useState(() => isImagePreloaded(src));
  const [error, setError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // If image is already cached or preloaded, mark as loaded immediately
  useEffect(() => {
    if (isImagePreloaded(src) || (imgRef.current?.complete && imgRef.current.naturalWidth > 0)) {
      setLoaded(true);
    }
  }, [src]);

  if (error) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-white/5 text-white/20 text-xs`}
        style={props.style}
      >
        No Image
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden" style={props.style}>
      {/* Blur placeholder */}
      {!loaded && (
        <div className="absolute inset-0 bg-white/5 animate-pulse" />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        {...props}
        style={undefined}
      />
    </div>
  );
};

export default LazyImage;
