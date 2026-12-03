import { useEffect, useState } from 'react';

export default function HeroImageCarousel({ slides }) {
  const [active, setActive] = useState(0);
  const [animated, setAnimated] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(media?.matches ?? false);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    media?.addEventListener?.('change', updateMotion);
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      media?.removeEventListener?.('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || hidden || slides.length < 2) return;
    const timer = window.setInterval(() => {
      setAnimated(true);
      setActive((index) => (index + 1) % (slides.length + 1));
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reducedMotion, hidden, slides.length]);

  const visibleIndex = active % slides.length;
  // The first slide is repeated to make the last-to-first transition seamless.
  const trackSlides = slides.length > 1 ? [...slides, slides[0]] : slides;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      role="region"
      aria-roledescription="carousel"
      aria-label="ESSRA food highlights"
      aria-live="off"
    >
      <div
        className={`flex h-full w-full [transform:translateX(var(--slide-offset))] ${animated ? 'transition-transform duration-700 ease-in-out motion-reduce:transition-none' : ''}`}
        style={{ '--slide-offset': `-${active * 100}%` }}
        onTransitionEnd={(event) => {
          if (
            event.target === event.currentTarget &&
            event.propertyName === 'transform' &&
            active === slides.length
          ) {
            setAnimated(false);
            setActive(0);
          }
        }}
      >
        {trackSlides.map((slide, index) => (
          <img
            key={`${slide.image}-${index}`}
            src={slide.image}
            alt={index === visibleIndex ? slide.alt : ''}
            aria-hidden={index !== visibleIndex}
            width="1000"
            height="800"
            fetchPriority={index === 0 ? 'high' : 'low'}
            className="h-full w-full min-w-full flex-none object-cover object-center"
          />
        ))}
      </div>
    </div>
  );
}
