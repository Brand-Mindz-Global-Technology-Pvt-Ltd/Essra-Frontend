import { storefrontClasses } from '@/styles/storefront.classes';
export default function Loader() {
  return (
    <div className={storefrontClasses('loading-state')} role="status">
      Opening the ESSRA pantry…
    </div>
  );
}
