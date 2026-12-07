import { useEffect, useRef, useState } from 'react';
import { createAuthClient } from '@/lib/http/authClient';

const api = createAuthClient();
let loading;
function loadGoogle() {
  if (window.google?.accounts?.id)
    return Promise.resolve(window.google.accounts.id);
  if (!loading)
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      const timeout = setTimeout(() => {
        loading = null;
        script.remove();
        reject(
          new Error('Google sign-in could not load. Please use your details.'),
        );
      }, 15000);
      script.onload = () => {
        clearTimeout(timeout);
        if (window.google?.accounts?.id) resolve(window.google.accounts.id);
        else {
          loading = null;
          reject(
            new Error(
              'Google sign-in is unavailable. Please use your details.',
            ),
          );
        }
      };
      script.onerror = () => {
        clearTimeout(timeout);
        loading = null;
        script.remove();
        reject(
          new Error('Google sign-in could not load. Please use your details.'),
        );
      };
      document.head.appendChild(script);
    });
  return loading;
}
export default function GoogleSignIn({ onCredential, busy }) {
  const container = useRef(null);
  const callback = useRef(onCredential);
  const [message, setMessage] = useState('Loading Google sign-in…');
  useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);
  useEffect(() => {
    let mounted = true;
    api
      .config()
      .then(async ({ googleClientId }) => {
        if (!googleClientId)
          throw new Error(
            'Google sign-in is unavailable. Please use your details.',
          );
        const google = await loadGoogle();
        if (!mounted || !container.current) return;
        google.initialize({
          client_id: googleClientId,
          auto_select: false,
          ux_mode: 'popup',
          callback: (response) => {
            if (!mounted) return;
            if (!response.credential) {
              setMessage(
                'Google did not return a sign-in credential. Please try again.',
              );
              return;
            }
            setMessage('');
            Promise.resolve()
              .then(() => callback.current(response.credential))
              .catch((error) => {
                if (mounted)
                  setMessage(
                    error.message || 'Google sign-in failed. Please try again.',
                  );
              });
          },
        });
        google.renderButton(container.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          width: Math.min(360, container.current.clientWidth || 300),
        });
        setMessage('');
      })
      .catch((error) => {
        if (mounted) setMessage(error.message);
      });
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <div
      aria-busy={busy}
      className="flex min-h-11 flex-col items-center justify-center gap-2"
    >
      <div
        ref={container}
        className={`flex w-full justify-center ${busy ? 'pointer-events-none opacity-60' : ''}`}
        inert={busy}
      />
      {message && (
        <p
          role="status"
          className="text-center font-manrope text-sm text-[#68635f]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
