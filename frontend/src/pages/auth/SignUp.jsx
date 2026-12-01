import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Phone, Lock, Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react';
import { registerRequest } from '../../services/authService';
import { getErrorMessage } from '../../services/http';
import { useAuth } from '../../context/AuthContext';
import { takeReturnPath } from '../../utils/returnTo';

// These limits match what the server accepts.
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 128;

const inputClass =
  'w-full pl-9 pr-3 py-3 border border-gray-300 rounded-xl text-sm outline-none bg-gray-50 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20';

export default function SignUp() {
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  // Someone who is already signed in does not need to register.
  const wasSignedInOnOpen = useRef(isAuthenticated);
  useEffect(() => {
    if (wasSignedInOnOpen.current) navigate('/', { replace: true });
  }, [navigate]);

  const validate = () => {
    if (form.fullName.trim().length < 2) return 'Please enter your full name.';
    if (form.password.length < MIN_PASSWORD) return `Your password must be at least ${MIN_PASSWORD} characters.`;
    if (form.password.length > MAX_PASSWORD) return `Your password must be at most ${MAX_PASSWORD} characters.`;
    if (form.password !== form.confirm) return 'The two passwords do not match.';
    return '';
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading) return;

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await registerRequest({
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        phone: form.phone.trim(),
      });

      // The server signs the new customer in, so there is no need to ask for the
      // password again.
      const user = res?.user ?? res?.data?.user;
      const token = res?.token ?? res?.data?.token;
      if (user && token) {
        await login(user, token, false);
        navigate(takeReturnPath() || '/', { replace: true });
      } else {
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account.') || err?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#fafafa] font-sans text-sm text-gray-900 p-4">
      <div className="w-full max-w-md bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100 space-y-5">
        <Link
          to="/admin"
          className="inline-flex items-center text-sm font-bold text-gray-500 hover:text-gray-800"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to sign in
        </Link>

        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500">Sign up to start ordering food online</p>
        </div>

        {error && (
          <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4" noValidate>
          <div>
            <label htmlFor="signup-name" className="block font-bold text-gray-700 mb-1">
              Full name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-name"
                type="text"
                required
                autoComplete="name"
                maxLength={100}
                value={form.fullName}
                onChange={update('fullName')}
                placeholder="Your full name"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="block font-bold text-gray-700 mb-1">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                placeholder="name@example.com"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-phone" className="block font-bold text-gray-700 mb-1">
              Phone <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-phone"
                type="tel"
                autoComplete="tel"
                maxLength={20}
                value={form.phone}
                onChange={update('phone')}
                placeholder="For delivery updates"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-password" className="block font-bold text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                maxLength={MAX_PASSWORD}
                value={form.password}
                onChange={update('password')}
                placeholder={`At least ${MIN_PASSWORD} characters`}
                className={`${inputClass} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block font-bold text-gray-700 mb-1">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signup-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                maxLength={MAX_PASSWORD}
                value={form.confirm}
                onChange={update('confirm')}
                placeholder="Type the password again"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl font-bold transition cursor-pointer flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="text-center text-gray-500">
          Already have an account?{' '}
          <Link to="/admin" className="text-emerald-600 font-bold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}