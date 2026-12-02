import useInView from '@/hooks/useInView';

/**
 * Wrapper component that animates its children when they scroll into view.
 *
 * Animation types:
 *  - 'fade-up'    (default) — fades in + slides up
 *  - 'fade-down'  — fades in + slides down
 *  - 'fade-left'  — fades in + slides from left
 *  - 'fade-right' — fades in + slides from right
 *  - 'fade'       — simple fade in
 *  - 'zoom-in'    — fades in + scales up
 *
 * @param {Object} props
 * @param {'fade-up'|'fade-down'|'fade-left'|'fade-right'|'fade'|'zoom-in'} props.animation
 * @param {number} props.delay - Delay in ms before the animation starts. Default 0.
 * @param {number} props.duration - Duration in ms. Default 700.
 * @param {number} props.threshold - Intersection threshold (0-1). Default 0.15.
 * @param {string} props.className - Additional classes on the wrapper.
 * @param {string} props.as - HTML tag to render. Default 'div'.
 * @param {React.ReactNode} props.children
 */

const ANIMATION_STYLES = {
  'fade-up': {
    hidden: { opacity: 0, transform: 'translateY(40px)' },
    visible: { opacity: 1, transform: 'translateY(0)' },
  },
  'fade-down': {
    hidden: { opacity: 0, transform: 'translateY(-40px)' },
    visible: { opacity: 1, transform: 'translateY(0)' },
  },
  'fade-left': {
    hidden: { opacity: 0, transform: 'translateX(-40px)' },
    visible: { opacity: 1, transform: 'translateX(0)' },
  },
  'fade-right': {
    hidden: { opacity: 0, transform: 'translateX(40px)' },
    visible: { opacity: 1, transform: 'translateX(0)' },
  },
  fade: {
    hidden: { opacity: 0, transform: 'none' },
    visible: { opacity: 1, transform: 'none' },
  },
  'zoom-in': {
    hidden: { opacity: 0, transform: 'scale(0.92)' },
    visible: { opacity: 1, transform: 'scale(1)' },
  },
};

export default function AnimateOnScroll({
  animation = 'fade-up',
  delay = 0,
  duration = 700,
  threshold = 0.15,
  className = '',
  as: Tag = 'div',
  children,
}) {
  const [ref, isInView] = useInView({ threshold, triggerOnce: true });
  const anim = ANIMATION_STYLES[animation] || ANIMATION_STYLES['fade-up'];
  const state = isInView ? anim.visible : anim.hidden;

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        ...state,
        transition: `opacity ${duration}ms cubic-bezier(0.16,1,0.3,1) ${delay}ms, transform ${duration}ms cubic-bezier(0.16,1,0.3,1) ${delay}ms`,
        willChange: isInView ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </Tag>
  );
}
