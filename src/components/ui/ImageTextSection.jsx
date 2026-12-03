import { storefrontClasses } from '@/styles/storefront.classes';
import SectionHeading from './SectionHeading';

export default function ImageTextSection({
  content,
  variant = 'editorial',
  children,
}) {
  return (
    <div className={storefrontClasses(`image-text image-text--${variant}`)}>
      <div className={storefrontClasses('image-text-photo')}>
        <img
          src={content.image}
          alt={content.imageAlt}
          width="900"
          height="740"
          loading="lazy"
        />
      </div>
      <div className={storefrontClasses('image-text-copy')}>
        <SectionHeading {...content} />
        <p>{content.description}</p>
        {content.quote && <blockquote>{content.quote}</blockquote>}
        {children}
      </div>
    </div>
  );
}
