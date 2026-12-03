// Tailwind utility compositions. Class markers are retained for state variants and tests.
const utilities = {
  'hero-scroll-cue':
    "relative z-[10] flex items-center justify-center gap-[12px] [padding:8px_12px_16px] text-[var(--color-body)] text-[10px] tracking-[0.15em] uppercase [&::before]:[content:''] [&::before]:w-[32px] [&::before]:h-[1px] [&::before]:bg-[currentColor] min-[1024px]:absolute min-[1024px]:left-[6px] min-[1024px]:bottom-[14px] min-[1024px]:flex-row-reverse min-[1024px]:[padding:6px_3px] min-[1024px]:gap-[10px] min-[1024px]:bg-[color:var(--color-cream)] min-[1024px]:text-[9px] min-[1024px]:font-medium min-[1024px]:tracking-[0.16em] min-[1024px]:text-[var(--color-ink)] min-[1024px]:opacity-[0.72] min-[1024px]:[writing-mode:vertical-rl] min-[1024px]:[transform:rotate(180deg)] min-[1024px]:[&:hover]:opacity-[1] min-[1024px]:[&:hover]:text-[var(--color-maroon)] min-[1024px]:[&::before]:w-[1px] min-[1024px]:[&::before]:h-[34px]",
  container:
    'w-[min(var(--container-max),_calc(100%_-_3rem))] mx-[auto] max-[767.01px]:w-[calc(100%_-_2rem)]',
  section: 'py-[var(--spacing-section)]',
  'section-heading':
    'mb-[1.8rem] [&_h2]:text-[length:var(--text-heading)] [&_h2]:tracking-[-0.035em]',
  'section-heading--center': 'text-center',
  'section-subtitle': 'mt-[0.9rem] text-[length:var(--text-small)]',
  eyebrow:
    'text-[var(--color-brand-red)] text-[0.75rem] [font-weight:var(--font-weight-semibold)] tracking-[0.16em] leading-[1.6] mb-[0.9rem]',
  button:
    'min-h-[44px] inline-flex items-center justify-center [padding:0.75rem_1.75rem] rounded-[var(--radius-pill)] border border-[transparent] text-[length:var(--text-small)] [font-weight:var(--font-weight-medium)] leading-[1.4]',
  'button--primary':
    'bg-[color:var(--color-brand-red)] text-[var(--color-paper)] [&:hover]:bg-[color:var(--color-maroon)]',
  'button--secondary':
    '[border-color:var(--color-maroon)] text-[var(--color-maroon)]',
  'text-link':
    'inline-flex items-center gap-[0.5rem] text-[var(--color-brand-red)] text-[length:var(--text-small)] [font-weight:var(--font-weight-medium)] min-h-[44px] [&:hover]:text-[var(--color-maroon)] [&:hover]:underline [&:hover]:underline-offset-[4px]',
  'icon-button':
    'w-[44px] h-[44px] inline-flex items-center justify-center border border-[var(--color-line)] bg-[transparent] rounded-[50%] [flex:none] text-[var(--color-maroon)] [&:hover:not(:disabled)]:bg-[color:var(--color-beige)] [&:hover:not(:disabled)]:[border-color:var(--color-maroon)]',
  'content-note':
    'text-[0.75rem] leading-[1.6] mt-[1rem] text-[var(--color-body)]',
  carousel:
    'min-w-[0] relative [&_.swiper-slide]:h-[auto] [&_.swiper-slide_>_*]:h-[100%] [&_.swiper-pagination]:static [&_.swiper-pagination]:pt-[1.2rem] [&_.swiper-pagination-bullet]:w-[10px] [&_.swiper-pagination-bullet]:h-[10px] [&_.swiper-pagination-bullet]:bg-[color:var(--color-maroon)] [&_.swiper-pagination-bullet]:mx-[8px]! [&_.swiper-pagination-bullet:only-child]:inline-block!',
  'carousel-controls': 'flex gap-[0.65rem] justify-center mt-[1.2rem]',
  'carousel--top':
    '[&_>_.carousel-controls]:absolute [&_>_.carousel-controls]:right-[0] [&_>_.carousel-controls]:top-[-4.8rem] [&_>_.carousel-controls]:mt-[0] max-[767.01px]:[&_>_.carousel-controls]:static max-[767.01px]:[&_>_.carousel-controls]:mt-[1.2rem]',
  'shop-dialog':
    'fixed inset-[0] m-[auto] w-[min(760px,_calc(100%_-_2rem))] max-h-[min(85dvh,_850px)] p-[0] border border-[var(--color-line)] rounded-[1rem] text-[var(--color-body)] bg-[color:var(--color-cream)] overscroll-contain [&::backdrop]:bg-[rgb(37_35_31_/_60%)]',
  'dialog-heading':
    'flex items-center justify-between gap-[1rem] [padding:1rem_1.5rem] [border-bottom:1px_solid_var(--color-line)] sticky top-[0] bg-[color:var(--color-cream)] z-[1] [&_h2]:text-[1.6rem] max-[767.01px]:px-[1rem] max-[767.01px]:[&_h2]:text-[1.35rem]',
  'dialog-body': 'p-[1.5rem] max-[767.01px]:p-[1rem]',
  'product-detail':
    'grid grid-cols-[1fr_1fr] items-center gap-[2rem] [&_h3]:font-[family-name:var(--font-serif)] [&_h3]:text-[1.8rem] [&_p]:my-[1rem] [&_p]:text-[length:var(--text-small)] max-[767.01px]:grid-cols-[1fr] max-[767.01px]:gap-[1rem] max-[767.01px]:[&_>_img]:max-h-[270px] max-[767.01px]:[&_>_img]:m-[auto]',
  'detail-wishlist': 'flex mt-[0.7rem]',
  'cart-list':
    'list-none p-[0] m-[0] [&_li]:flex [&_li]:gap-[1rem] [&_li]:items-start [&_li]:py-[1rem] [&_li]:[border-bottom:1px_solid_var(--color-line)] [&_li_>_div]:[flex:1] [&_p]:text-[0.8rem] [&_p]:my-[0.3rem]',
  'cart-product-name':
    '[font-weight:var(--font-weight-semibold)] text-[var(--color-ink)]',
  'quantity-control':
    'inline-flex items-center gap-[1rem] mt-[0.5rem] [&_.icon-button]:w-[36px] [&_.icon-button]:h-[36px]',
  'cart-summary': 'pt-[1.5rem]',
  notice:
    'text-[length:var(--text-small)] text-[var(--color-maroon)] bg-[color:var(--color-beige)] p-[1rem] rounded-[var(--radius-card)] my-[1rem]',
  'empty-state':
    'text-center [padding:2.5rem_1rem] [&_>_svg]:[margin:0_auto_1rem] [&_h3]:font-[family-name:var(--font-serif)] [&_h3]:text-[1.5rem] [&_p]:my-[1rem]',
  'not-found':
    'min-h-[60vh] py-[6rem] [&_h1]:text-[length:var(--text-heading)]',
  'article-preview':
    '[&_>_img]:w-[100%] [&_>_img]:mb-[1.5rem] [&_>_p]:my-[1rem]',
  'loading-state': '[padding:5rem_1.5rem] text-center',
  'image-text':
    'max-[1199.01px]:gap-[3rem] max-[767.01px]:grid-cols-[1fr] max-[767.01px]:gap-[2rem]',
  'image-text-photo':
    'max-[767.01px]:rounded-[2rem_0.5rem] max-[767.01px]:[&_img]:max-h-[450px]',
  'image-text-copy': 'max-[767.01px]:[&_h2]:max-w-[100%]',
};

export function storefrontClasses(value = '') {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token) => [token, utilities[token] || ''])
    .join(' ');
}
