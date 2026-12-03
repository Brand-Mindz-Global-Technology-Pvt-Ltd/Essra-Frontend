import useInView from '@/hooks/useInView';

const hiddenClasses = {
  'fade-up': 'opacity-0 translate-y-10',
  'fade-down': 'opacity-0 -translate-y-10',
  'fade-left': 'opacity-0 -translate-x-10',
  'fade-right': 'opacity-0 translate-x-10',
  fade: 'opacity-0',
  'zoom-in': 'opacity-0 scale-[0.92]',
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
  return (
    <Tag
      ref={ref}
      className={`transition-[opacity,translate,scale] duration-[var(--reveal-duration)] delay-[var(--reveal-delay)] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none motion-reduce:translate-none motion-reduce:scale-100 motion-reduce:opacity-100 ${isInView ? 'opacity-100 translate-0 scale-100 will-change-auto' : `${hiddenClasses[animation] || hiddenClasses['fade-up']} will-change-transform`} ${className}`}
      style={{
        '--reveal-duration': `${duration}ms`,
        '--reveal-delay': `${delay}ms`,
      }}
    >
      {children}
    </Tag>
  );
}
