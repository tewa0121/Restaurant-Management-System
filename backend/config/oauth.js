// Social-login (OAuth 2.0 / OpenID Connect) settings. Everything is read from
// the environment at call time, so a provider is "enabled" only when all of its
// credentials are present. Nothing here is a secret default.

const env = (name) => String(process.env[name] || '').trim();

const PROVIDERS = {
  google: {
    label: 'Google',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    responseMode: null,
    config: () => ({ clientId: env('GOOGLE_CLIENT_ID'), clientSecret: env('GOOGLE_CLIENT_SECRET') }),
    isConfigured: (c) => Boolean(c.clientId && c.clientSecret),
  },
  microsoft: {
    label: 'Microsoft',
    // MICROSOFT_TENANT: "common" (any work or personal account), "consumers",
    // "organizations", or a specific tenant ID.
    authorizeUrl: () => `https://login.microsoftonline.com/${env('MICROSOFT_TENANT') || 'common'}/oauth2/v2.0/authorize`,
    tokenUrl: () => `https://login.microsoftonline.com/${env('MICROSOFT_TENANT') || 'common'}/oauth2/v2.0/token`,
    scope: 'openid email profile',
    responseMode: null,
    config: () => ({
      clientId: env('MICROSOFT_CLIENT_ID'),
      clientSecret: env('MICROSOFT_CLIENT_SECRET'),
      tenant: env('MICROSOFT_TENANT') || 'common',
    }),
    isConfigured: (c) => Boolean(c.clientId && c.clientSecret),
  },
  apple: {
    label: 'Apple',
    authorizeUrl: 'https://appleid.apple.com/auth/authorize',
    tokenUrl: 'https://appleid.apple.com/auth/token',
    scope: 'name email',
    // Apple only returns name/email when the callback is a form POST.
    responseMode: 'form_post',
    config: () => ({
      clientId: env('APPLE_CLIENT_ID'), // the "Services ID"
      teamId: env('APPLE_TEAM_ID'),
      keyId: env('APPLE_KEY_ID'),
      privateKey: env('APPLE_PRIVATE_KEY').replace(/\\n/g, '\n'),
    }),
    isConfigured: (c) => Boolean(c.clientId && c.teamId && c.keyId && c.privateKey),
  },
};

const resolve = (value) => (typeof value === 'function' ? value() : value);

function getProvider(name) {
  const def = PROVIDERS[name];
  if (!def) return null;
  const config = def.config();
  return {
    name,
    label: def.label,
    scope: def.scope,
    responseMode: def.responseMode,
    authorizeUrl: resolve(def.authorizeUrl),
    tokenUrl: resolve(def.tokenUrl),
    config,
    configured: def.isConfigured(config),
  };
}

const providerNames = () => Object.keys(PROVIDERS);

// Public address of THIS backend, used to build the callback URL that must be
// registered with each provider.
const apiBaseUrl = () =>
  (env('OAUTH_REDIRECT_BASE') || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, '');

const redirectUri = (name) => `${apiBaseUrl()}/api/auth/oauth/${name}/callback`;

// Where the browser is sent after sign-in: the frontend login page.
const frontendUrl = () => {
  const fromEnv = env('APP_URL') || String(process.env.CLIENT_URL || '').split(',')[0].trim();
  return (fromEnv || 'http://localhost:5173').replace(/\/+$/, '');
};

module.exports = { getProvider, providerNames, redirectUri, frontendUrl };
