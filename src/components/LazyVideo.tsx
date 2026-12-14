import React, { useRef, useEffect, useState } from 'react';
import { getPreloadedMediaUrl } from '../utils/mediaPreloader';

interface LazyVideoProps extends React.VideoHTMLAttributes<HTMLVideoElement> {
  src: string;
  className?: string;
}

/**
 * Drop-in replacement for <video> that:
 *  - Does NOT load until the element enters the viewport (IntersectionObserver)
 *  - Uses preload="none" until visible, then switches to preload="auto"
 *  - Supports all standard video props (muted, loop, autoPlay, playsInline, etc.)
 */
const LazyVideo: React.FC<LazyVideoProps> = ({
  src,
  className = '',
  autoPlay = true,
  muted = true,
  loop = true,
  playsInline = true,
  ...props
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const resolvedSrc = getPreloadedMediaUrl(src);
  const isPreloaded = resolvedSrc !== src;
  const [inView, setInView] = useState(isPreloaded);

  useEffect(() => {
    if (isPreloaded) {
      setInView(true);
      return;
    }
    const el = videoRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }, // Start loading slightly before visible
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isPreloaded]);

  // Once in view (or preloaded), play the video immediately
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !inView) return;
    if (autoPlay) {
      el.play().catch(() => {/* autoplay blocked — silently ignore */});
    }
  }, [inView, autoPlay, resolvedSrc]);

  return (
    <video
      ref={videoRef}
      src={inView ? resolvedSrc : undefined}
      preload={inView ? 'auto' : 'none'}
      className={className}
      muted={muted}
      loop={loop}
      autoPlay={false} // handled manually after in-view
      playsInline={playsInline}
      {...props}
    />
  );
};

export default LazyVideo;
