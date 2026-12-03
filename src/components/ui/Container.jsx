import { storefrontClasses } from '@/styles/storefront.classes';
export default function Container({
  as: Tag = 'div',
  className = '',
  children,
  ...props
}) {
  return (
    <Tag className={storefrontClasses(`container ${className}`)} {...props}>
      {children}
    </Tag>
  );
}
