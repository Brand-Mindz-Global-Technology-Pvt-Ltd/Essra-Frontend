// Tailwind utility compositions. Class markers are retained for state variants and tests.
const utilities = {
  'bm-app':
    'min-h-[100vh] flex bg-[#fbfbf9] text-[#202020] font-[family-name:var(--font-manrope)] text-[16px] leading-[1.7] [&_h1]:font-[family-name:var(--font-dm-text)] [&_h2]:font-[family-name:var(--font-dm-text)] [&_h3]:font-[family-name:var(--font-dm-text)] [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-50 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-[#bf0013]',
  'bm-sidebar':
    'w-[302px] [flex:0_0_302px] bg-[#6e2125] [border-right:1px_solid_#e8dec8] flex flex-col min-h-[100vh] fixed [inset:0_auto_0_0] z-[30] max-[1200.01px]:w-[250px] max-[1200.01px]:basis-[250px] max-[760.01px]:[transform:translateX(-100%)] max-[760.01px]:[transition:transform_0.22s_ease] max-[760.01px]:w-[280px] max-[760.01px]:shadow-[10px_0_30px_#25231f14] max-[760.01px]:[&.bm-sidebar-open]:[transform:translateX(0)]',
  'bm-brand-row':
    'h-[94px] flex items-center justify-center [border-bottom:1px_solid_#e8dec8] relative max-[760.01px]:h-[75px]',
  'bm-brand': 'text-white text-[17px] font-bold tracking-[0.5px]',
  'bm-nav': '[padding:22px_12px] [flex:1] overflow-auto',
  'bm-nav-link':
    'w-[100%] h-[68px] border-0 bg-[transparent] text-white/80 flex items-center gap-[21px] [padding:0_20px] text-left text-[20px] rounded-[9px] [transition:background_0.18s,_color_0.18s] [&:hover]:text-white [&:hover]:bg-white/10 [&.is-active]:text-[#8c1116] [&.is-active]:bg-[#fbfbf9] [&.is-active]:font-semibold max-[1200.01px]:text-[17px] max-[1200.01px]:gap-[16px]',
  'bm-nav-trailing': 'ml-[auto]',
  'bm-subnav': '[padding:0_0_8px_64px]',
  'bm-subnav-link':
    'flex items-center gap-[12px] w-[100%] [padding:11px_8px] border-0 [background:none] text-[#68635f] text-left text-[15px] [&.is-active]:text-[#bf0013] [&.is-active]:font-semibold',
  'bm-subnav-dot': 'w-[6px] h-[6px] rounded-[50%] bg-[#68635f]',
  'bm-sidebar-footer':
    '[padding:19px_20px_10px] [border-top:1px_solid_#e8dec8]',
  'bm-signout':
    'w-[100%] h-[60px] border-0 rounded-[999px] bg-[#e61919] text-[white] flex items-center gap-[20px] [padding:0_20px] text-[19px] font-semibold',
  'bm-main':
    'ml-[302px] w-[calc(100%_-_302px)] min-w-[0] max-[1200.01px]:ml-[250px] max-[1200.01px]:w-[calc(100%_-_250px)] max-[760.01px]:ml-[0] max-[760.01px]:w-[100%]',
  'bm-topbar':
    'h-[77px] [margin:7px_7px_0_9px] [padding:0_29px] bg-[#fff] border border-[#e8dec8] rounded-[11px] flex items-center justify-between gap-[24px] max-[1200.01px]:[padding:0_18px] max-[1200.01px]:gap-[15px] max-[760.01px]:h-[auto] max-[760.01px]:min-h-[70px] max-[760.01px]:m-[7px] max-[760.01px]:[padding:12px_12px_12px_55px] max-[760.01px]:flex-wrap',
  'bm-topbar-title':
    'min-w-[190px] text-[22px] font-semibold text-[#202020] m-[0] max-[1200.01px]:min-w-[130px] max-[760.01px]:min-w-[0] max-[760.01px]:[flex:1] max-[760.01px]:text-[19px]',
  'bm-search':
    'h-[54px] max-w-[540px] [flex:1] bg-[#fbf9f2] rounded-[28px] flex items-center [padding:0_20px] gap-[11px] [&_input]:border-0 [&_input]:[outline:0] [&_input]:bg-[transparent] [&_input]:w-[100%] [&_input]:text-[16px] [&_input]:text-[#202020] [&_input]:min-w-[0] [&_input::placeholder]:text-[#202020] max-[760.01px]:[order:3] max-[760.01px]:max-w-[none] max-[760.01px]:basis-[100%] max-[760.01px]:h-[45px]',
  'bm-search-icon':
    'w-[36px] h-[36px] rounded-[50%] bg-[#e61919] text-[#fff] grid place-items-center [flex:0_0_36px]',
  'bm-topbar-actions':
    'flex items-center gap-[24px] max-[1200.01px]:gap-[10px] max-[760.01px]:gap-[7px] max-[390.01px]:ml-[auto]',
  'bm-admin-profile':
    'flex items-center gap-[10px] border-0 [background:none] text-[#5a534e] text-[15px] whitespace-nowrap [&_img]:w-[44px] [&_img]:h-[44px] [&_img]:object-cover [&_img]:rounded-[12px] max-[760.01px]:[&_img]:w-[35px] max-[760.01px]:[&_img]:h-[35px] max-[760.01px]:[&_span]:hidden max-[760.01px]:[&_>_svg:not(.bm-admin-avatar)]:hidden',
  'bm-content':
    '[padding:23px_27px_38px] max-w-[1800px] [margin:0_auto] max-[760.01px]:[padding:17px_13px_28px]',
  'bm-breadcrumb':
    'h-[25px] flex items-center gap-[8px] text-[#5a534e] text-[14px] mb-[22px] [&_span:last-child]:text-[#68635f]',
  'bm-dashboard': 'max-w-[1600px] [margin:0_auto]',
  'bm-listing-page': 'max-w-[1600px] [margin:0_auto]',
  'bm-welcome-row':
    'flex justify-between items-center gap-[18px] [margin:0_0_22px] [&_h2]:text-[23px] [&_h2]:text-[#202020] [&_h2]:[margin:0_0_5px] [&_h2]:font-semibold [&_p]:m-[0] [&_p]:text-[#68635f] [&_p]:text-[14px] max-[760.01px]:items-start max-[760.01px]:flex-col',
  'bm-page-heading':
    'flex justify-between items-center gap-[18px] [margin:0_0_22px] [&_h2]:text-[23px] [&_h2]:text-[#202020] [&_h2]:[margin:0_0_5px] [&_h2]:font-semibold [&_p]:m-[0] [&_p]:text-[#68635f] [&_p]:text-[14px] mb-[23px] max-[760.01px]:items-start max-[760.01px]:flex-col',
  'bm-date-button':
    'h-[40px] [padding:0_14px] border border-[#e8dec8] rounded-[8px] bg-[#fff] text-[#5a534e] inline-flex items-center gap-[9px] text-[14px] max-[760.01px]:[align-self:flex-start]',
  'bm-outline-button':
    'h-[40px] [padding:0_14px] border border-[#e8dec8] rounded-[8px] bg-[#fff] text-[#5a534e] inline-flex items-center gap-[9px] text-[14px]',
  'bm-stats-grid':
    'grid grid-cols-[repeat(4,_minmax(0,_1fr))] gap-[17px] mb-[20px] max-[1200.01px]:grid-cols-[repeat(2,_minmax(0,_1fr))] max-[760.01px]:gap-[10px] max-[390.01px]:grid-cols-[1fr]',
  'bm-stat-card':
    'bg-[#fff] border border-[#e8dec8] rounded-[11px] [padding:19px_20px] min-h-[135px] [&_>_strong]:font-[family-name:var(--font-price)] [&_>_strong]:block [&_>_strong]:text-[25px] [&_>_strong]:font-bold [&_>_strong]:text-[#202020] [&_>_strong]:[margin:9px_0_4px] max-[760.01px]:p-[14px] max-[760.01px]:min-h-[125px] max-[760.01px]:[&_>_strong]:text-[21px]',
  'bm-panel':
    'bg-[#fff] border border-[#e8dec8] rounded-[11px] p-[20px] max-[760.01px]:p-[15px]',
  'bm-stat-top':
    'flex items-center justify-between text-[#68635f] text-[14px] max-[760.01px]:text-[12px]',
  'bm-stat-icon':
    'w-[40px] h-[40px] rounded-[10px] grid place-items-center [&.blue]:bg-[#fbf9f2] [&.blue]:text-[#bf0013] [&.purple]:bg-[#fbf9f2] [&.purple]:text-[#8c1116] [&.orange]:bg-[#f0e5cc] [&.orange]:text-[#83541a] [&.green]:bg-[#e6eadc] [&.green]:text-[#173828] max-[760.01px]:w-[34px] max-[760.01px]:h-[34px]',
  'bm-quick-icon':
    'w-[40px] h-[40px] rounded-[10px] grid place-items-center [&.blue]:bg-[#fbf9f2] [&.blue]:text-[#bf0013] [&.purple]:bg-[#fbf9f2] [&.purple]:text-[#8c1116] [&.orange]:bg-[#f0e5cc] [&.orange]:text-[#83541a] [&.green]:bg-[#e6eadc] [&.green]:text-[#173828] w-[36px] h-[36px] [flex:0_0_36px]',
  'bm-stat-change':
    'flex items-center gap-[5px] text-[#173828] text-[12px] font-semibold [&_span]:text-[#68635f] [&_span]:font-normal [&_span]:ml-[3px]',
  'bm-dashboard-grid':
    'grid grid-cols-[minmax(0,_1.7fr)_minmax(300px,_1fr)] gap-[18px] mb-[20px] max-[1200.01px]:grid-cols-[1fr] max-[760.01px]:gap-[12px]',
  'bm-panel-heading':
    'flex justify-between items-start gap-[12px] [&_h3]:text-[17px] [&_h3]:[margin:0_0_5px] [&_h3]:text-[#202020] [&_h3]:font-semibold [&_p]:text-[13px] [&_p]:text-[#68635f] [&_p]:m-[0]',
  'bm-chart-legend':
    'flex gap-[19px] [margin:21px_0_12px_42px] text-[12px] text-[#68635f] [&_span]:flex [&_span]:items-center [&_span]:gap-[7px] [&_i]:w-[8px] [&_i]:h-[8px] [&_i]:rounded-[50%] [&_i]:inline-block [&_.revenue-dot]:bg-[#bf0013] [&_.orders-dot]:bg-[#8c1116]',
  'bm-chart': 'h-[222px] flex gap-[12px]',
  'bm-y-labels':
    'flex flex-col justify-between text-[#68635f] text-[11px] [padding:0_0_18px]',
  'bm-chart-area':
    'relative [flex:1] flex flex-col justify-between min-w-[0] [&_svg]:absolute [&_svg]:[inset:0_0_18px] [&_svg]:w-[100%] [&_svg]:h-[calc(100%_-_18px)] [&_svg]:overflow-visible',
  'bm-chart-gridline': 'h-[1px] w-[100%] bg-[#e8dec8]',
  'bm-x-labels': 'flex justify-between text-[#68635f] text-[10px] pt-[5px]',
  'bm-quick-actions':
    'mt-[18px] [&_button]:flex [&_button]:items-center [&_button]:gap-[12px] [&_button]:w-[100%] [&_button]:[padding:12px_0] [&_button]:border-0 [&_button]:[border-bottom:1px_solid_#e8dec8] [&_button]:[background:none] [&_button]:text-left [&_button]:text-[#68635f] [&_button:last-child]:[border-bottom:0] [&_button_>_span:nth-child(2)]:flex [&_button_>_span:nth-child(2)]:flex-col [&_button_>_span:nth-child(2)]:gap-[3px] [&_button_>_span:nth-child(2)]:[flex:1] [&_b]:text-[13px] [&_b]:text-[#202020] [&_b]:font-semibold [&_small]:text-[11px] [&_small]:text-[#68635f]',
  'bm-recent-panel': 'pb-[8px]',
  'bm-text-button':
    'flex items-center gap-[5px] border-0 [background:none] text-[#bf0013] text-[13px]',
  'bm-table-scroll': 'w-[100%] overflow-x-auto mt-[17px]',
  'bm-table':
    'w-[100%] border-collapse whitespace-nowrap text-left [&_th]:[padding:12px_14px] [&_th]:bg-[#fbfbf9] [&_th]:text-[#68635f] [&_th]:text-[11px] [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-[0.35px] [&_td]:p-[14px] [&_td]:text-[#5a534e] [&_td]:text-[13px] [&_td]:[border-bottom:1px_solid_#e8dec8] [&_tbody_tr:last-child_td]:[border-bottom:0]',
  'bm-heading-actions':
    'flex gap-[10px] max-[760.01px]:w-[100%] max-[760.01px]:[&_button]:[flex:1]',
  'bm-primary-button':
    'h-[40px] [padding:0_15px] border-0 rounded-[999px] bg-[#e61919] text-[white] inline-flex items-center justify-center gap-[8px] text-[14px] font-semibold',
  'bm-listing-panel':
    'p-[0] [&_.bm-table-scroll]:m-[0] [&_.bm-table_th]:[padding:15px_20px] [&_.bm-table_td]:[padding:16px_20px]',
  'bm-list-toolbar':
    '[padding:18px_20px] flex items-center justify-between gap-[14px] [&_>_div:first-child]:flex [&_>_div:first-child]:items-center [&_>_div:first-child]:gap-[10px] [&_>_div:first-child]:text-[#202020] [&_>_div:first-child]:text-[14px] max-[760.01px]:items-start max-[760.01px]:flex-col',
  'bm-count-pill':
    '[padding:4px_9px] rounded-[15px] bg-[#fbf9f2] text-[#bf0013] text-[11px]',
  'bm-list-tools':
    'flex gap-[8px] items-center [&_input]:h-[38px] [&_input]:max-w-[210px] [&_input]:border [&_input]:border-[#e8dec8] [&_input]:rounded-[8px] [&_input]:[padding:0_10px] [&_input]:[outline:none] max-[760.01px]:w-[100%] max-[760.01px]:[&_input]:max-w-[none] max-[760.01px]:[&_input]:[flex:1]',
  'bm-row-actions':
    'flex gap-[7px] [&_button]:w-[28px] [&_button]:h-[28px] [&_button]:border-0 [&_button]:rounded-[6px] [&_button]:bg-[#fbfbf9] [&_button]:text-[#68635f] [&_button]:grid [&_button]:place-items-center [&_button:hover]:bg-[#fbf9f2] [&_button:hover]:text-[#e61919]',
  'bm-empty-state': 'text-center p-[40px]! text-[#68635f]',
  'bm-table-footer':
    '[padding:14px_20px] [border-top:1px_solid_#e8dec8] flex items-center justify-between text-[#68635f] text-[12px] [&_>_div]:flex [&_>_div]:gap-[5px] [&_button]:border [&_button]:border-[#e8dec8] [&_button]:bg-[#fff] [&_button]:text-[#68635f] [&_button]:rounded-[6px] [&_button]:[padding:6px_9px] [&_button]:text-[12px] [&_button:disabled]:opacity-[0.45] [&_button:disabled]:[cursor:not-allowed] [&_button.current]:bg-[#e61919] [&_button.current]:text-[white] [&_button.current]:[border-color:#e61919]',
  'bm-settings-panel': 'max-w-[900px] [margin:0_auto]',
  'bm-form-grid':
    'grid grid-cols-[1fr_1fr] gap-[20px] mt-[24px] [&_label]:flex [&_label]:flex-col [&_label]:gap-[8px] [&_label]:text-[#5a534e] [&_label]:text-[13px] [&_label]:font-semibold [&_input]:border [&_input]:border-[#e8dec8] [&_input]:rounded-[8px] [&_input]:[padding:12px_13px] [&_input]:[outline:none] [&_input]:text-[#202020] [&_input]:bg-[#fff] [&_input]:text-[14px] [&_textarea]:border [&_textarea]:border-[#e8dec8] [&_textarea]:rounded-[8px] [&_textarea]:[padding:12px_13px] [&_textarea]:[outline:none] [&_textarea]:text-[#202020] [&_textarea]:bg-[#fff] [&_textarea]:text-[14px] [&_input:focus]:[border-color:#bf0013] [&_input:focus]:shadow-[0_0_0_3px_#fbf9f2] [&_textarea:focus]:[border-color:#bf0013] [&_textarea:focus]:shadow-[0_0_0_3px_#fbf9f2] [&_textarea]:resize-y max-[760.01px]:grid-cols-[1fr]',
  'bm-full-field': '[grid-column:1/-1] max-[760.01px]:[grid-column:auto]',
  'bm-form-footer': 'flex justify-end mt-[22px]',
  'bm-mobile-menu':
    'hidden max-[760.01px]:flex max-[760.01px]:fixed max-[760.01px]:left-[12px] max-[760.01px]:top-[17px] max-[760.01px]:z-[15] max-[760.01px]:w-[38px] max-[760.01px]:h-[38px] max-[760.01px]:border-0 max-[760.01px]:rounded-[8px] max-[760.01px]:bg-[#fff] max-[760.01px]:flex-col max-[760.01px]:justify-center max-[760.01px]:items-center max-[760.01px]:gap-[5px] max-[760.01px]:[&_span]:w-[18px] max-[760.01px]:[&_span]:h-[2px] max-[760.01px]:[&_span]:bg-[#202020]',
  'bm-mobile-close':
    'hidden max-[760.01px]:block max-[760.01px]:absolute max-[760.01px]:right-[12px] max-[760.01px]:top-[12px] max-[760.01px]:border-0 max-[760.01px]:[background:none] max-[760.01px]:text-[#5a534e]',
  'bm-mobile-scrim':
    'hidden max-[760.01px]:[&:not([hidden])]:block max-[760.01px]:[&:not([hidden])]:fixed max-[760.01px]:[&:not([hidden])]:inset-[0] max-[760.01px]:[&:not([hidden])]:border-0 max-[760.01px]:[&:not([hidden])]:bg-[#25231f66] max-[760.01px]:[&:not([hidden])]:z-[29]',
  'bm-admin-avatar':
    'w-[43px] h-[43px] [flex:none] rounded-[50%] bg-[#fbf9f2] p-[10px] text-[#5a534e]',
};

export function adminClasses(value = '') {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .flatMap((token) => [token, utilities[token] || ''])
    .join(' ');
}
