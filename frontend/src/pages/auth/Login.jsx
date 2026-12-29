import { useI18n } from '../../i18n/I18nContext';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, Apple, ShieldCheck, Clock, BarChart3, Smartphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { takeReturnPath } from '../../utils/returnTo';
import { oauthProvidersRequest, oauthStartUrl, oauthExchangeRequest } from '../../services/authService';

const loginImage = '/assets/food-placeholders/login.png';

const getRoleList = (user) =>
  [
    ...(Array.isArray(user?.roles) ? user.roles : []),
    user?.role,
    user?.primaryRole,
    user?.userType,
    user?.type,
    user?.designation,
  ]
    .filter(Boolean)
    .map((r) => String(r).trim().toLowerCase());

// Staff go to their dashboard; customers (no staff role) return null.
const staffDestination = (user) => {
  const roleList = getRoleList(user);
  const has = (candidates) => roleList.some((r) => candidates.includes(r));

  if (has(['admin', 'superadmin', 'super administrator', 'administrator'])) return '/admin/panel/dashboard';
  if (has(['manager', 'restaurant manager'])) return '/manager/dashboard';
  if (has(['cashier'])) return '/cashier/dashboard';
  if (has(['kitchen', 'kitchen staff', 'chef'])) return '/kitchen/dashboard';
  if (has(['waiter'])) return '/waiter/dashboard';
  return null;
};

const AUTH_PAGES = ['/admin', '/login'];

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
    <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
  </svg>
);

const MicrosoftLogo = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
    <rect x="1" y="1" width="10" height="10" fill="#F25022" />
    <rect x="13" y="1" width="10" height="10" fill="#7FBA00" />
    <rect x="1" y="13" width="10" height="10" fill="#00A4EF" />
    <rect x="13" y="13" width="10" height="10" fill="#FFB900" />
  </svg>
);

const FEATURES = [
  { icon: ShieldCheck, title: 'Secure & Reliable', text: 'Your data is safe with us' },
  { icon: Clock, title: '24/7 Support', text: "We're here to help anytime" },
  { icon: BarChart3, title: 'Powerful Analytics', text: 'Make data-driven decisions' },
  { icon: Smartphone, title: 'Access Anywhere', text: 'Use on any device, anytime' },
];

const SOCIAL_PROVIDERS = [
  { name: 'Google', Logo: GoogleLogo },
  { name: 'Microsoft', Logo: MicrosoftLogo },
  { name: 'Apple', Logo: () => <Apple className="w-4 h-4 text-gray-900" /> },
];

export default function Login() {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [providers, setProviders] = useState({});
  const ticketHandled = useRef(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login: authLogin, user, isAuthenticated } = useAuth();

  // Where to go after signing in:
  // 1) the protected page the person was sent away from,
  // 2) staff: their own dashboard,
  // 3) customers: the page they were looking at (for example the checkout), else Home.
  const resolveDestination = (signedInUser) => {
    const from = location.state?.from;
    const fromPath = from?.pathname;
    if (fromPath && !AUTH_PAGES.includes(fromPath)) {
      return `${fromPath}${from.search || ''}`;
    }
    return staffDestination(signedInUser) || takeReturnPath() || '/';
  };

  // Someone who is already signed in has no need for the sign-in form.
  const wasSignedInOnOpen = useRef(isAuthenticated && Boolean(user));
  useEffect(() => {
    if (wasSignedInOnOpen.current) {
      navigate(resolveDestination(user), { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Which social buttons the server can actually run.
  useEffect(() => {
    oauthProvidersRequest().then(setProviders);
  }, []);

  // Coming back from Google / Microsoft / Apple: either a one-time ticket
  // (success) or an error message, both put in the address by the backend.
  useEffect(() => {
    const params = new URLSearchParams(location.hash.replace(/^#/, ''));
    const ticket = params.get('oauth_ticket');
    const oauthError = new URLSearchParams(location.search).get('oauth_error');
    if (!ticket && !oauthError) return;

    // Remove it from the address bar right away.
    window.history.replaceState(null, '', location.pathname);

    if (oauthError) {
      setError(oauthError);
      return;
    }
    if (ticketHandled.current) return;
    ticketHandled.current = true;
    setLoading(true);
    oauthExchangeRequest(ticket)
      .then(async (res) => {
        const remember = Number(res.expiresIn) > 60 * 60 * 24;
        const signedInUser = await authLogin(res.user, res.token, remember);
        navigate(resolveDestination(signedInUser), { replace: true });
      })
      .catch((err) => setError(err?.message || 'Social sign-in failed. Please try again.'))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSocial = (name) => {
    setNotice('');
    setError('');
    if (providers[name.toLowerCase()]) {
      window.location.assign(oauthStartUrl(name.toLowerCase(), rememberMe));
      return;
    }
    setNotice(`${name} sign-in isn't set up on this server yet. Please sign in with your email and password.`);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await authLogin(email, password, rememberMe);
      navigate(resolveDestination(loggedInUser), { replace: true });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Login failed. Please check your email and password.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-white font-sans text-sm text-gray-900">
      {/* Left: the photo already carries the RestoManager logo and tagline. */}
      <div className="hidden lg:block lg:w-1/2 relative bg-[#1a1a1a] sticky top-0 h-screen overflow-hidden">
        <img
          src={loginImage}
          alt="RestoManager - Manage your restaurant smarter and faster"
          onError={(e) => {
            if (!e.currentTarget.src.endsWith('/assets/food-placeholders/food-burger.png')) {
              e.currentTarget.src = '/assets/food-placeholders/food-burger.png';
            }
          }}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      </div>

      <div className="w-full lg:w-1/2 flex flex-col items-center justify-between gap-8 px-4 py-10 sm:px-10 bg-slate-50">
        <div className="w-full flex-1 flex items-center justify-center">
          <form
            onSubmit={handleLogin}
            className="w-full max-w-[440px] bg-white px-6 py-8 sm:px-9 sm:py-10 rounded-2xl border border-slate-100 shadow-[0_8px_30px_rgba(15,23,42,0.06)] space-y-5"
          >
            <div className="text-center space-y-1.5">
              <h1 className="text-3xl font-extrabold text-navy">{t('Welcome Back!')}</h1>
              <p className="text-slate-500 text-[15px]">{t('Sign in to your account to continue')}</p>
            </div>

            {error && (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block font-semibold text-navy">
                {t('Email Address')}
              </label>
              <div className="relative">
                <Mail className="w-[18px] h-[18px] text-brand absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('Enter your email')}
                  className="w-full pl-11 pr-3 h-12 bg-white border border-slate-200 rounded-lg outline-none focus:border-brand focus:ring-1 focus:ring-brand/40 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block font-semibold text-navy">
                {t('Password')}
              </label>
              <div className="relative">
                <Lock className="w-[18px] h-[18px] text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('Enter your password')}
                  className="w-full pl-11 pr-12 h-12 bg-white border border-slate-200 rounded-lg outline-none focus:border-brand focus:ring-1 focus:ring-brand/40 placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t('Hide password') : t('Show password')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <label className="inline-flex items-center gap-2 text-navy cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded accent-brand"
                />
                <span>{t('Remember me')}</span>
              </label>
              <Link to="/forgot-password" className="text-brand font-semibold hover:underline">
                {t('Forgot Password?')}
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 inline-flex items-center justify-center gap-2 bg-brand hover:bg-brand-dark disabled:opacity-60 text-white rounded-lg font-bold cursor-pointer transition"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? t('Signing in...') : t('Login')}</span>
            </button>

            <div className="flex items-center gap-4 text-slate-400">
              <span className="flex-1 h-px bg-slate-200" />
              <span className="text-xs">or sign in with</span>
              <span className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              {SOCIAL_PROVIDERS.map(({ name, Logo }) => (
                <button
                  key={name}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSocial(name)}
                  className="h-11 inline-flex items-center justify-center gap-2 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60 rounded-lg font-medium text-navy cursor-pointer transition"
                >
                  <Logo />
                  <span>{name}</span>
                </button>
              ))}
            </div>

            {notice && (
              <div role="status" className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 font-semibold">
                {notice}
              </div>
            )}

            <p className="text-center text-slate-500 pt-1 text-[15px]">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="text-brand font-semibold hover:underline">
                Sign Up
              </Link>
            </p>
          </form>
        </div>

        <ul className="w-full max-w-[720px] grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex flex-col items-center gap-1.5">
              <Icon className="w-8 h-8 text-brand" strokeWidth={1.6} />
              <span className="text-xs font-bold text-navy">{title}</span>
              <span className="text-[11px] leading-snug text-slate-400 max-w-[130px]">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
