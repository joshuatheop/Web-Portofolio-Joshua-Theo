import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, summary, .interactive, [role="button"]';

const CustomCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let hovering = false;
    let pressed = false;
    let rafId = 0;

    const applyStates = () => {
      dot.dataset.visible = visible ? 'true' : 'false';
      ring.dataset.visible = visible ? 'true' : 'false';
      dot.dataset.hover = hovering ? 'true' : 'false';
      ring.dataset.hover = hovering ? 'true' : 'false';
      dot.dataset.pressed = pressed ? 'true' : 'false';
      ring.dataset.pressed = pressed ? 'true' : 'false';
    };

    const tick = () => {
      // Smooth spring-like follow for outer ring
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      // Dot tracks 1:1 with zero lag so clicking stays razor-accurate
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      rafId = requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        // Snap ring to initial pointer position so it doesn't fly in from offscreen
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
        applyStates();
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      if (isInteractive !== hovering) {
        hovering = isInteractive;
        applyStates();
      }
    };

    const onMouseDown = () => {
      pressed = true;
      applyStates();
    };

    const onMouseUp = () => {
      pressed = false;
      applyStates();
    };

    const onMouseLeave = () => {
      visible = false;
      applyStates();
    };

    const onMouseEnter = () => {
      visible = true;
      applyStates();
    };

    applyStates();
    rafId = requestAnimationFrame(tick);

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseover', onMouseOver, { passive: true });
    window.addEventListener('mousedown', onMouseDown, { passive: true });
    window.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    document.addEventListener('mouseenter', onMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', onMouseOver);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('mouseenter', onMouseEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div ref={dotRef} className="custom-cursor" aria-hidden="true" />
      <div ref={ringRef} className="custom-cursor-outline" aria-hidden="true" />
    </>
  );
};

export default CustomCursor;
