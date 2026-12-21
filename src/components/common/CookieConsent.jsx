/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const COOKIE_CONSENT_KEY = 'essra-cookie-consent-v1';
export const COOKIE_POLICY_VERSION = '2026-12-19';

const CookieConsentContext = createContext(null);
const noOptionalConsent = { essential: true, analytics: false, marketing: false };

function readConsent() {
  try {
    const saved = JSON.parse(localStorage.getItem(COOKIE_CONSENT_KEY));
    if (
      saved?.version === COOKIE_POLICY_VERSION &&
      typeof saved.analytics === 'boolean' &&
      typeof saved.marketing === 'boolean' &&
      typeof saved.updatedAt === 'string'
    ) return { ...saved, essential: true };
  } catch {
    // Invalid or unavailable storage means optional consent was not granted.
  }
  return null;
}

export function CookieConsentProvider({ children }) {
  const { pathname } = useLocation();
  const [consent, setConsent] = useState(readConsent);

  const savePreferences = useCallback((preferences) => {
    const next = {
      essential: true,
      analytics: preferences.analytics === true,
      marketing: preferences.marketing === true,
      version: COOKIE_POLICY_VERSION,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(next));
      setConsent(next);
      return true;
    } catch {
      return false;
    }
  }, []);

  const isCategoryAllowed = useCallback(
    (category) => category === 'essential' || consent?.[category] === true,
    [consent],
  );

  return (
    <CookieConsentContext.Provider
      value={{ consent, isCategoryAllowed, savePreferences }}
    >
      {children}
      {!pathname.startsWith('/admin') && (
        <CookieConsentBanner consent={consent} onSave={savePreferences} />
      )}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  return useContext(CookieConsentContext) || {
    consent: null,
    isCategoryAllowed: (category) => category === 'essential',
    savePreferences: () => false,
  };
}

function CookieConsentBanner({ consent, onSave }) {
  const [storageError, setStorageError] = useState(false);

  function save(preferences) {
    const saved = onSave(preferences);
    setStorageError(!saved);
  }

  if (consent) return null;

  return (
    <aside
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-3 bottom-3 z-[120] mx-auto max-h-[calc(100dvh-1.5rem)] w-auto max-w-[920px] overflow-y-auto rounded-2xl border border-product-border bg-paper p-4 font-manrope text-ink shadow-[0_16px_50px_rgb(37_35_31/0.2)] sm:inset-x-6 sm:bottom-5 sm:p-6"
      role="region"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-[560px]">
          <h2 id="cookie-consent-title" className="font-dm-text text-xl sm:text-2xl">
            We Value Your Privacy
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-body">
            We use essential cookies to provide a secure and seamless shopping
            experience. Optional analytics and marketing cookies are not
            currently used.{' '}
            <Link
              to="/cookie-policy"
              className="font-semibold text-deep-red underline underline-offset-4"
            >
              Cookie Policy
            </Link>
          </p>
          {storageError && (
            <p className="mt-2 text-sm text-brand-red" role="alert">
              We couldn&apos;t save your choice in this browser. Check browser
              storage settings and try again.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <button
            type="button"
            onClick={() => save({ analytics: true, marketing: true })}
            className="min-h-11 rounded-full bg-action-red px-4 py-2 text-sm font-semibold text-paper transition-colors hover:bg-deep-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            Accept All
          </button>
          <button
            type="button"
            onClick={() => save(noOptionalConsent)}
            className="min-h-11 rounded-full border border-product-border bg-paper px-4 py-2 text-sm font-semibold text-deep-red transition-colors hover:bg-signature-bg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
          >
            Reject Optional
          </button>
        </div>
      </div>
    </aside>
  );
}
