import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, Loader2 } from 'lucide-react';
import authService from '../../services/authService';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const result = await authService.forgotPassword(email.trim());
      // The server only returns a token on a developer machine where it was switched on
      // (EXPOSE_RESET_TOKEN=true). It is never shown in a production build.
      setDevToken(import.meta.env.DEV ? result?.resetToken || '' : '');
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 sm:p-6 font-sans text-sm text-gray-900">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">Reset password</h1>
          <p className="text-gray-500">Enter your email and we will send you a reset link.</p>
        </div>

        {submitted ? (
          <div role="status" className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-center space-y-3">
            <p className="text-emerald-800 font-medium">
              If an account exists for this email, we have sent a link to reset the password. Check your inbox (and the
              spam folder).
            </p>
            {devToken && (
              <Link
                to={`/reset-password?token=${devToken}`}
                className="inline-block font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-2 rounded-lg"
              >
                Continue to reset (development only)
              </Link>
            )}
            <div>
              <Link to="/admin" className="inline-block font-bold text-emerald-700 hover:underline">
                Return to sign in
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="forgot-email" className="block font-bold text-gray-700 mb-1">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none text-sm bg-gray-50"
                />
              </div>
            </div>

            {error && (
              <div role="alert" className="font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl font-bold transition cursor-pointer flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Sending...' : 'Send reset link'}
            </button>

            <Link
              to="/admin"
              className="flex items-center justify-center gap-1 text-gray-500 hover:text-gray-800 font-medium pt-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to sign in</span>
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}