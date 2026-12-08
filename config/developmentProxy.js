const sessionNames = new Map([
  ['__Host-essra_session', 'essra_dev_customer_session'],
  ['__Host-essra_admin_session', 'essra_dev_admin_session'],
]);

// The live API keeps Secure, host-only cookies. Only the loopback development
// proxy translates their names/attributes for its local HTTP origin.
export function localSessionCookie(cookie) {
  const equals = cookie.indexOf('=');
  const localName = sessionNames.get(cookie.slice(0, equals));
  if (!localName) return cookie;
  return (localName + cookie.slice(equals))
    .replace(/;\s*Secure(?=;|$)/gi, '')
    .replace(/;\s*Domain=[^;]*/gi, '');
}

export function upstreamSessionCookies(cookie = '') {
  return cookie
    .split(';')
    .map((part) => {
      const trimmed = part.trim();
      const equals = trimmed.indexOf('=');
      for (const [upstream, local] of sessionNames)
        if (trimmed.slice(0, equals) === local)
          return upstream + trimmed.slice(equals);
      return trimmed;
    })
    .filter(Boolean)
    .join('; ');
}

export function liveDevelopmentProxy() {
  return {
    target: 'https://api.essrafoods.com',
    changeOrigin: true,
    secure: true,
    configure(proxy) {
      proxy.on('proxyReq', (request, incoming) => {
        request.setHeader('Origin', 'https://essrafoods.com');
        if (incoming.headers.cookie)
          request.setHeader(
            'Cookie',
            upstreamSessionCookies(incoming.headers.cookie),
          );
      });
      proxy.on('proxyRes', (response) => {
        if (response.headers['set-cookie'])
          response.headers['set-cookie'] =
            response.headers['set-cookie'].map(localSessionCookie);
      });
    },
  };
}
