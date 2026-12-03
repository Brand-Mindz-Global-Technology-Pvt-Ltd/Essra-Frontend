import { storefrontClasses } from '@/styles/storefront.classes';
export default function SectionHeading({
  title,
  highlight,
  eyebrow,
  subtitle,
  as: Tag = 'h2',
  align = 'left',
  className = '',
}) {
  return (
    <div
      className={storefrontClasses(
        `section-heading section-heading--${align} ${className}`,
      )}
    >
      {eyebrow && <p className={storefrontClasses('eyebrow')}>{eyebrow}</p>}
      <Tag>
        {title}
        {highlight && (
          <>
            {' '}
            <em>{highlight}</em>
          </>
        )}
      </Tag>
      {subtitle && (
        <p className={storefrontClasses('section-subtitle')}>{subtitle}</p>
      )}
    </div>
  );
}
