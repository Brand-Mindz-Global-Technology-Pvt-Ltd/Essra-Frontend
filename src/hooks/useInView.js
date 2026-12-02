import { useEffect, useRef, useState } from 'react';

/**
 * Custom hook that detects when an element enters the viewport.
 * Uses Intersection Observer for performant scroll-based animations.
 *
 * @param {Object} options
 * @param {number} options.threshold - Visibility ratio to trigger (0-1). Default 0.15.
 * @param {string} options.rootMargin - Root margin string. Default '0px 0px -60px 0px'.
 * @param {boolean} options.triggerOnce - Only trigger once (stays visible). Default true.
 * @returns {[React.RefObject, boolean]} - Ref to attach and visibility state.
 */
export default function useInView({
  threshold = 0.15,
  rootMargin = '0px 0px -60px 0px',
  triggerOnce = true,
} = {}) {
  const ref = useRef(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          if (triggerOnce) observer.unobserve(node);
        } else if (!triggerOnce) {
          setIsInView(false);
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return [ref, isInView];
}
