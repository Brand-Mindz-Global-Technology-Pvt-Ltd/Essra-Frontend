import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export default function AccountMenu({ onNavigate }) {
  const firstLink = useRef(null);
  useEffect(() => {
    firstLink.current?.focus();
  }, []);
  const buttonClass =
    'inline-flex min-h-11 w-full items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red';
  return (
    <div
      id="account-actions"
      className="pointer-events-none absolute inset-x-0 top-full z-30"
    >
      <div className="mx-auto w-full max-w-[var(--page-max)] px-6 sm:px-10 lg:px-14 xl:px-16">
        <nav
          aria-label="Your account"
          className="pointer-events-auto mt-2 ml-auto w-[260px] max-w-full rounded-2xl border border-product-border bg-paper p-5 font-manrope text-ink shadow-[0_12px_30px_rgb(37_35_31/0.12)]"
        >
          <p className="mb-4 text-xs font-semibold tracking-[0.12em] text-brand-red uppercase">
            Your ESSRA account
          </p>
          <div className="grid gap-3">
            <Link
              ref={firstLink}
              to="/login?redirect=%2Fprofile"
              onClick={onNavigate}
              className={
                buttonClass + ' bg-action-red text-paper hover:bg-deep-red'
              }
            >
              Log in
            </Link>
            <Link
              to="/signup?redirect=%2Fprofile"
              onClick={onNavigate}
              className={
                buttonClass +
                ' border border-product-border text-deep-red hover:bg-signature-bg'
              }
            >
              Sign up
            </Link>
          </div>
        </nav>
      </div>
    </div>
  );
}
