// Tailwind utility compositions. Class markers are retained for state variants and tests.
const utilities = {
  'auth-section':
    '[padding:32px_24px_56px] [background:linear-gradient(_180deg,_var(--color-section-warm),_var(--color-cream)_)] font-[family-name:var(--font-manrope)] [&_button:disabled]:[cursor:wait] [&_button:disabled]:opacity-[0.65] [&_a:hover]:underline [&_a:hover]:underline-offset-[4px] [&_a:focus-visible]:[outline:2px_solid_var(--color-brand-red)] [&_a:focus-visible]:[outline-offset:3px] [&_button:focus-visible]:[outline:2px_solid_var(--color-brand-red)] [&_button:focus-visible]:[outline-offset:3px] max-[767.01px]:[padding:20px_20px_36px]',
  'auth-container': 'max-w-[1160px] mx-[auto]',
  'auth-back':
    'inline-flex items-center gap-[8px] mb-[20px] text-[12px] text-[var(--color-body)] [&:hover]:text-[var(--color-brand-red)]',
  'auth-card':
    'grid grid-cols-[44%_minmax(0,_1fr)] overflow-hidden border border-[var(--color-product-border)] rounded-[24px] bg-[color:var(--color-paper)] shadow-[0_12px_32px_rgb(37_35_31_/_5%)] max-[1023.01px]:grid-cols-[38%_minmax(0,_1fr)] max-[767.01px]:grid-cols-[minmax(0,_1fr)] max-[767.01px]:rounded-[18px]',
  'auth-visual':
    "relative min-h-[620px] overflow-hidden bg-[color:var(--color-maroon)] [&_>_img]:absolute [&_>_img]:inset-[0] [&_>_img]:w-[100%] [&_>_img]:h-[100%] [&_>_img]:object-cover [&::after]:[content:''] [&::after]:absolute [&::after]:inset-[0] [&::after]:[background:linear-gradient(_180deg,_transparent_10%,_rgb(32_18_12_/_20%)_35%,_rgb(32_18_12_/_90%)_100%_)] max-[767.01px]:hidden",
  'auth-visual-copy':
    'absolute [inset:auto_36px_44px] z-[1] text-[var(--color-paper)] [&_>_p]:[margin:20px_0_18px] [&_>_p]:font-[family-name:var(--font-dm-text)] [&_>_p]:text-[clamp(32px,_3.2vw,_44px)] [&_>_p]:leading-[1.1] [&_em]:text-[var(--color-chapati-gold)] [&_>_span:last-child]:text-[13px] [&_>_span:last-child]:leading-[1.7] [&_>_span:last-child]:text-[rgb(255_255_255_/_85%)] max-[1023.01px]:[inset:auto_24px_36px]',
  'auth-visual-eyebrow':
    'flex items-center gap-[10px] text-[10px] font-semibold tracking-[0.13em]',
  'auth-form-panel':
    '[padding:44px_48px_32px] min-w-[0] [&_h1]:mt-[15px] [&_h1]:font-[family-name:var(--font-dm-text)] [&_h1]:font-normal [&_h1]:text-[clamp(32px,_3vw,_40px)] [&_h1]:leading-[1.12] [&_h1]:tracking-[-0.02em] [&_h1]:text-[var(--color-section-title)] [&_h1_em]:text-[var(--color-accent-red)] max-[1023.01px]:[padding:36px_28px_28px] max-[767.01px]:[padding:30px_24px_24px]',
  'auth-eyebrow':
    "flex items-center gap-[10px] text-[10px] font-semibold tracking-[0.13em] text-[var(--color-brand-red)] [&::before]:[content:''] [&::before]:w-[20px] [&::before]:h-[1px] [&::before]:bg-[currentColor] [&::before]:[flex:none]",
  'auth-intro': 'mt-[12px] text-[13px] leading-[1.7] text-[var(--color-body)]',
  'auth-tabs':
    'flex [border-bottom:1px_solid_var(--color-product-border)] my-[24px] gap-[28px] [&_a]:[padding:8px_0_12px] [&_a]:mb-[-1px] [&_a]:[border-bottom:2px_solid_transparent] [&_a]:text-[13px] [&_a]:font-semibold [&_a]:text-[var(--color-body)] [&_a[aria-current]]:[border-color:var(--color-accent-red)] [&_a[aria-current]]:text-[var(--color-brand-red)]',
  'auth-form': 'grid gap-[17px]',
  'auth-account': 'grid gap-[16px] mt-[32px]',
  'auth-methods':
    'grid gap-[16px] [padding-block:6px_16px] [&_.auth-submit]:mt-[0]',
  'auth-method-hint':
    'mb-[6px] text-[var(--color-body)] text-[13px] leading-[1.6]',
  'auth-google':
    'flex items-center justify-center gap-[12px] min-h-[50px] w-[100%] [padding:12px_20px] border border-[var(--color-product-border)] rounded-[999px] bg-[color:var(--color-paper)] [font:600_14px/1.5_var(--font-manrope)] text-[var(--color-section-title)] [transition:background-color_180ms,_border-color_180ms] [&:hover]:bg-[color:var(--color-cream)] [&:hover]:[border-color:var(--color-essentials-copy)] [&_svg]:[flex:none]',
  'auth-method-divider':
    "flex items-center gap-[14px] text-[var(--color-body)] text-[12px] [&::before]:[content:''] [&::before]:[flex:1] [&::before]:h-[1px] [&::before]:bg-[color:var(--color-product-border)] [&::after]:[content:''] [&::after]:[flex:1] [&::after]:h-[1px] [&::after]:bg-[color:var(--color-product-border)]",
  'auth-change-method':
    'inline-flex items-center gap-[6px] min-h-[32px] mb-[14px] [font:600_12px/1.5_var(--font-manrope)] text-[var(--color-deep-red)] [&:hover]:underline [&:hover]:underline-offset-[4px]',
  'auth-field-row':
    'grid grid-cols-[1fr_1fr] gap-[16px] max-[1023.01px]:grid-cols-[1fr] max-[1023.01px]:gap-[17px]',
  'auth-field':
    'min-w-[0] [&_label]:block [&_label]:mb-[7px] [&_label]:text-[12px] [&_label]:font-semibold [&_label]:text-[var(--color-section-title)]',
  'auth-input-wrap':
    "relative [&_input]:block [&_input]:w-[100%] [&_input]:min-w-[0] [&_input]:h-[48px] [&_input]:[padding:11px_14px] [&_input]:border [&_input]:border-[var(--color-product-border)] [&_input]:rounded-[10px] [&_input]:bg-[color:var(--color-cream)] [&_input]:text-[var(--color-section-title)] [&_input]:[font:400_16px/1.5_var(--font-manrope)] [&_input::placeholder]:text-[var(--color-essentials-copy)] [&_input::placeholder]:text-[13px] [&_.auth-password-input]:pr-[48px] [&_input[aria-invalid='true']]:[border-color:var(--color-brand-red)] [&_input:focus-visible]:[outline:2px_solid_var(--color-brand-red)] [&_input:focus-visible]:[outline-offset:2px]",
  'auth-reveal':
    'absolute right-[2px] top-[2px] grid place-items-center w-[44px] h-[44px] text-[var(--color-body)] rounded-[8px] [&:hover]:text-[var(--color-brand-red)]',
  'auth-hint': 'mt-[5px] text-[11px] leading-[1.5] text-[var(--color-body)]',
  'auth-error':
    'mt-[5px] text-[11px] leading-[1.5] text-[var(--color-brand-red)]',
  'auth-status':
    'border border-[var(--color-product-border)] bg-[color:var(--color-section-warm)] rounded-[10px] p-[12px] text-[12px] leading-[1.6] text-[var(--color-body)]',
  'auth-submit':
    'inline-flex justify-center items-center gap-[12px] min-h-[48px] w-[100%] mt-[5px] rounded-[999px] bg-[color:var(--color-action-red)] text-[white] [font:600_14px/1.5_var(--font-manrope)] [transition:background-color_180ms] [&:hover]:bg-[color:var(--color-deep-red)]',
  'auth-switch':
    'mt-[22px] text-center text-[12px] text-[var(--color-body)] [&_a]:text-[var(--color-brand-red)] [&_a]:font-semibold [&_a]:ml-[4px]',
  'auth-explore':
    '[border-top:1px_solid_var(--color-product-border)] mt-[22px] pt-[18px] text-center text-[11px] text-[var(--color-body)] [&_a]:inline-flex [&_a]:items-center [&_a]:gap-[4px] [&_a]:text-[var(--color-deep-red)]',
};

export function authClasses(value = '') {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token) => [token, utilities[token] || ''])
    .join(' ');
}
