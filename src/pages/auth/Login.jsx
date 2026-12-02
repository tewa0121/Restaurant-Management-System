// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import {
//   Mail,
//   Lock,
//   Eye,
//   EyeOff,
//   User,
//   Crown,
//   UtensilsCrossed,
//   Zap,
//   ShieldCheck,
//   LogIn,
// } from 'lucide-react';
// import { useAuth } from '../../context/AuthContext';
// import { setRoleSession, clearRoleSession } from '../../utils/roleSession';

// const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
// const heroFoodImage =
//   'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80';

// function ChefHatLogo({ className = 'w-9 h-9 text-[#FF6B00]' }) {
//   return (
//     <div className={`relative inline-flex items-center justify-center ${className}`}>
//       <svg viewBox="0 0 64 52" fill="none" className="w-full h-full stroke-current">
//         <path
//           d="M18 36V28C11.5 28 7 23.2 7 17.5C7 12.2 11.1 8 16.4 7.6C18.6 3.8 22.8 1.5 27.5 1.5C30.2 1.5 32.7 2.4 34.7 3.9C36.5 3.3 38.4 3 40.5 3C48.5 3 55 9.3 55 17.2C55 22.8 50.8 27.5 45 28.2V36"
//           strokeWidth="2.8"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />
//         <path d="M17 36H47" strokeWidth="2.8" strokeLinecap="round" />
//         <path
//           d="M25 22V33M22 22V26.5M28 22V26.5"
//           strokeWidth="2.2"
//           strokeLinecap="round"
//         />
//         <path
//           d="M39 22V33M36.5 25.5C36.5 23.5 37.6 22 39 22C40.4 22 41.5 23.5 41.5 25.5V27.5H36.5V25.5Z"
//           strokeWidth="2.2"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />
//       </svg>
//     </div>
//   );
// }

// export default function Login() {
//   const [selectedTab, setSelectedTab] = useState('customer'); // 'customer' | 'admin'
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [rememberMe, setRememberMe] = useState(true);
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [oauthProvider, setOauthProvider] = useState('');

//   const navigate = useNavigate();
//   const auth = useAuth();
//   const { login, logout } = auth || {};

//   const routeAfterAuth = (user) => {
//     const role = String(user?.role || '').toLowerCase();

//     if (role.includes('admin')) {
//       setRoleSession('admin', { rememberMe });
//       navigate('/admin/panel/dashboard');
//     } else if (role.includes('cashier')) {
//       setRoleSession('cashier', { rememberMe });
//       navigate('/cashier/dashboard');
//     } else if (role.includes('kitchen')) {
//       setRoleSession('kitchen', { rememberMe });
//       navigate('/kitchen/dashboard');
//     } else if (role.includes('manager')) {
//       setRoleSession('manager', { rememberMe });
//       navigate('/manager/dashboard');
//     } else if (role.includes('waiter')) {
//       setRoleSession('waiter', { rememberMe });
//       navigate('/waiter/dashboard');
//     } else if (role.includes('customer')) {
//       clearRoleSession();
//       navigate('/');
//     } else {
//       clearRoleSession();
//       logout?.();
//       setError('Your account does not have a recognized role.');
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setLoading(true);

//     try {
//       const user = await login(email.trim().toLowerCase(), password, selectedTab);
//       routeAfterAuth(user);
//     } catch (err) {
//       setError(err?.message || 'Invalid email or password.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleOAuthLogin = async (provider) => {
//     setError('');
//     setOauthProvider(provider);

//     try {
//       // 1. Use AuthContext provider method if your app defines one
//       if (typeof auth?.loginWithProvider === 'function') {
//         const user = await auth.loginWithProvider(provider, selectedTab);
//         routeAfterAuth(user);
//         return;
//       }

//       if (typeof auth?.oauthLogin === 'function') {
//         const user = await auth.oauthLogin(provider, selectedTab);
//         routeAfterAuth(user);
//         return;
//       }

//       // 2. Otherwise try backend OAuth endpoint or redirect to backend provider flow
//       const oauthUrl = `${API_BASE}/auth/oauth/${provider}?roleHint=${encodeURIComponent(selectedTab)}`;
//       const probe = await fetch(oauthUrl, {
//         method: 'GET',
//         headers: { Accept: 'application/json' },
//       }).catch(() => null);

//       if (probe && probe.ok) {
//         const data = await probe.json().catch(() => ({}));
//         if (data?.authUrl) {
//           window.location.assign(data.authUrl);
//           return;
//         }
//         if (data?.user) {
//           if (data.token) localStorage.setItem('token', data.token);
//           localStorage.setItem('user', JSON.stringify(data.user));
//           routeAfterAuth(data.user);
//           return;
//         }
//       }

//       // Fallback: redirect browser to backend OAuth route
//       window.location.assign(oauthUrl);
//     } catch (err) {
//       setError(err?.message || `Unable to sign in with ${provider}.`);
//     } finally {
//       setOauthProvider('');
//     }
//   };

//   const isBusy = loading || Boolean(oauthProvider);

//   return (
//     <div className="relative h-screen w-screen overflow-hidden bg-[#090706] text-white font-sans flex flex-col lg:flex-row select-none">
//       {/* Full-bleed background */}
//       <div
//         className="absolute inset-0 bg-cover bg-center bg-no-repeat"
//         style={{ backgroundImage: `url(${heroFoodImage})` }}
//       />
//       <div
//         className="absolute inset-0"
//         style={{
//           background:
//             'radial-gradient(circle at 68% 45%, rgba(15,10,7,0.42) 0%, rgba(7,5,4,0.82) 65%, rgba(5,4,3,0.92) 100%)',
//         }}
//       />

//       {/* LEFT / HERO OVERLAY SECTION */}
//       <div className="hidden lg:flex relative z-10 w-[58%] h-full flex-col justify-between p-7 xl:p-9">
//         <div className="max-w-xs rounded-2xl bg-[#0d0907]/90 border border-[#FF6B00]/30 p-4 xl:p-5 shadow-2xl backdrop-blur-xs">
//           <ChefHatLogo className="w-9 h-8 text-[#FF6B00] mb-1.5" />
//           <h1 className="text-2xl xl:text-3xl font-extrabold leading-tight tracking-tight text-white">
//             Restaurant
//             <br />
//             Management
//           </h1>
//           <p className="text-xs text-gray-200 mt-1 font-medium">
//             Delicious Food, Great Mood!
//           </p>

//           <div className="mt-4 space-y-2.5">
//             <div className="flex items-center gap-2.5">
//               <div className="w-7 h-7 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/50 flex items-center justify-center text-[#FF6B00] shrink-0">
//                 <UtensilsCrossed className="w-3.5 h-3.5" />
//               </div>
//               <span className="text-xs font-medium text-gray-100 leading-tight">
//                 Order Your Favorite Food with Ease
//               </span>
//             </div>

//             <div className="flex items-center gap-2.5">
//               <div className="w-7 h-7 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/50 flex items-center justify-center text-[#FF6B00] shrink-0">
//                 <Zap className="w-3.5 h-3.5" />
//               </div>
//               <span className="text-xs font-medium text-gray-100 leading-tight">
//                 Fast &amp; Reliable Delivery
//               </span>
//             </div>

//             <div className="flex items-center gap-2.5">
//               <div className="w-7 h-7 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/50 flex items-center justify-center text-[#FF6B00] shrink-0">
//                 <ShieldCheck className="w-3.5 h-3.5" />
//               </div>
//               <span className="text-xs font-medium text-gray-100 leading-tight">
//                 Secure &amp; Easy Payment
//               </span>
//             </div>
//           </div>
//         </div>

//         <div className="inline-block w-fit rounded-tr-[32px] rounded-br-xl bg-[#0b0806]/90 border-t border-r border-[#FF6B00]/25 px-5 py-2.5 shadow-xl">
//           <p
//             className="text-xl xl:text-2xl text-white leading-tight -rotate-3"
//             style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive" }}
//           >
//             Good Food <span className="pl-1">Good Mood!</span>
//           </p>
//         </div>
//       </div>

//       {/* RIGHT / FLOATING LOGIN CARD */}
//       <div className="relative z-10 w-full lg:w-[42%] h-full flex items-center justify-center p-3 sm:p-5 lg:pr-9">
//         <div className="w-full max-w-[400px] rounded-2xl bg-[#110c09]/92 border border-[#FF6B00]/45 shadow-[0_0_45px_rgba(255,107,0,0.16)] p-4 sm:p-5 backdrop-blur-md">
//           {/* Header Logo + Title */}
//           <div className="flex flex-col items-center text-center mb-3">
//             <ChefHatLogo className="w-10 h-9 text-[#FF6B00] mb-1" />
//             <h2 className="text-xl font-bold text-white tracking-tight leading-snug">
//               Welcome Back!
//             </h2>
//             <p className="text-[11px] text-gray-300 mt-0.5">
//               Login to your account and enjoy delicious food
//             </p>
//           </div>

//           {/* Customer / Admin Switch */}
//           <div className="grid grid-cols-2 gap-2 mb-3">
//             <button
//               type="button"
//               onClick={() => setSelectedTab('customer')}
//               className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
//                 selectedTab === 'customer'
//                   ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25'
//                   : 'bg-[#1b1512] text-gray-300 border border-white/10 hover:border-white/25'
//               }`}
//             >
//               <User className="w-3.5 h-3.5" />
//               <span>Customer</span>
//             </button>

//             <button
//               type="button"
//               onClick={() => setSelectedTab('admin')}
//               className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
//                 selectedTab === 'admin'
//                   ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25'
//                   : 'bg-[#1b1512] text-gray-300 border border-white/10 hover:border-white/25'
//               }`}
//             >
//               <Crown className="w-3.5 h-3.5" />
//               <span>Admin</span>
//             </button>
//           </div>

//           {error && (
//             <div
//               role="alert"
//               className="mb-2.5 rounded-lg bg-red-950/70 border border-red-500/40 px-3 py-1.5 text-[11px] text-red-200"
//             >
//               {error}
//             </div>
//           )}

//           <form onSubmit={handleSubmit} className="space-y-2.5">
//             <div className="relative">
//               <Mail className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
//               <input
//                 type="email"
//                 required
//                 value={email}
//                 onChange={(e) => setEmail(e.target.value)}
//                 placeholder="Email Address"
//                 aria-label="Email Address"
//                 className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#1b1512] border border-white/10 focus:border-[#FF6B00] focus:ring-1 focus:ring-[#FF6B00] outline-none text-xs text-white placeholder:text-gray-400 transition select-text"
//               />
//             </div>

//             <div className="relative">
//               <Lock className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
//               <input
//                 type={showPassword ? 'text' : 'password'}
//                 required
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 placeholder="Password"
//                 aria-label="Password"
//                 className="w-full pl-9 pr-9 py-2 rounded-xl bg-[#1b1512] border border-white/10 focus:border-[#FF6B00] focus:ring-1 focus:ring-[#FF6B00] outline-none text-xs text-white placeholder:text-gray-400 transition select-text"
//               />
//               <button
//                 type="button"
//                 onClick={() => setShowPassword((prev) => !prev)}
//                 aria-label={showPassword ? 'Hide password' : 'Show password'}
//                 className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition cursor-pointer"
//               >
//                 {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
//               </button>
//             </div>

//             <div className="flex items-center justify-between text-[11px]">
//               <label className="flex items-center gap-1.5 cursor-pointer text-gray-300">
//                 <input
//                   type="checkbox"
//                   checked={rememberMe}
//                   onChange={(e) => setRememberMe(e.target.checked)}
//                   className="w-3.5 h-3.5 rounded border-white/20 bg-white text-[#FF6B00] accent-[#FF6B00] cursor-pointer"
//                 />
//                 <span>Remember Me</span>
//               </label>

//               <button
//                 type="button"
//                 onClick={() => navigate('/forgot-password')}
//                 className="text-[#FF6B00] hover:text-[#ff8533] font-medium transition cursor-pointer"
//               >
//                 Forgot Password?
//               </button>
//             </div>

//             <button
//               type="submit"
//               disabled={isBusy}
//               className="w-full py-2.5 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#e86100] disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-[#FF6B00]/25 transition cursor-pointer"
//             >
//               <LogIn className="w-3.5 h-3.5" />
//               <span>{loading ? 'Signing in...' : 'Login'}</span>
//             </button>
//           </form>

//           <div className="relative flex items-center my-3">
//             <div className="flex-grow border-t border-white/10" />
//             <span className="mx-2.5 text-[10px] text-gray-400">or continue with</span>
//             <div className="flex-grow border-t border-white/10" />
//           </div>

//           {/* Active Google, Facebook & Apple OAuth Buttons */}
//           <div className="grid grid-cols-3 gap-2">
//             <button
//               type="button"
//               disabled={isBusy}
//               onClick={() => handleOAuthLogin('google')}
//               className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#1b1512] hover:bg-[#241c18] disabled:opacity-60 border border-white/10 hover:border-[#FF6B00]/50 text-[11px] font-medium text-white transition cursor-pointer"
//             >
//               <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
//                 <path
//                   fill="#4285F4"
//                   d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
//                 />
//                 <path
//                   fill="#34A853"
//                   d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
//                 />
//                 <path
//                   fill="#FBBC05"
//                   d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
//                 />
//                 <path
//                   fill="#EA4335"
//                   d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
//                 />
//               </svg>
//               <span>{oauthProvider === 'google' ? '...' : 'Google'}</span>
//             </button>

//             <button
//               type="button"
//               disabled={isBusy}
//               onClick={() => handleOAuthLogin('facebook')}
//               className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#1b1512] hover:bg-[#241c18] disabled:opacity-60 border border-white/10 hover:border-[#FF6B00]/50 text-[11px] font-medium text-white transition cursor-pointer"
//             >
//               <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#1877F2">
//                 <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
//               </svg>
//               <span>{oauthProvider === 'facebook' ? '...' : 'Facebook'}</span>
//             </button>

//             <button
//               type="button"
//               disabled={isBusy}
//               onClick={() => handleOAuthLogin('apple')}
//               className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#1b1512] hover:bg-[#241c18] disabled:opacity-60 border border-white/10 hover:border-[#FF6B00]/50 text-[11px] font-medium text-white transition cursor-pointer"
//             >
//               <svg className="w-3.5 h-3.5 shrink-0 fill-current text-white" viewBox="0 0 24 24">
//                 <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.87 6.1c.64-.78 1.07-1.86.95-2.94-.92.04-2.03.62-2.69 1.39-.58.67-1.1 1.76-.96 2.83 1.03.08 2.06-.5 2.7-1.28z" />
//               </svg>
//               <span>{oauthProvider === 'apple' ? '...' : 'Apple'}</span>
//             </button>
//           </div>

//           <p className="text-center text-[11px] text-gray-300 mt-3">
//             Don&apos;t have an account?{' '}
//             <button
//               type="button"
//               onClick={() => navigate('/signup')}
//               className="text-[#FF6B00] hover:text-[#ff8533] font-semibold transition cursor-pointer"
//             >
//               Sign Up
//             </button>
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }





import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Crown,
  UtensilsCrossed,
  Zap,
  ShieldCheck,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { setRoleSession, clearRoleSession } from '../../utils/roleSession';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const heroFoodImage =
  'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1600&q=80';

function ChefHatLogo({ className = 'w-9 h-9 text-[#FF6B00]' }) {
  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 64 52" fill="none" className="w-full h-full stroke-current">
        <path
          d="M18 36V28C11.5 28 7 23.2 7 17.5C7 12.2 11.1 8 16.4 7.6C18.6 3.8 22.8 1.5 27.5 1.5C30.2 1.5 32.7 2.4 34.7 3.9C36.5 3.3 38.4 3 40.5 3C48.5 3 55 9.3 55 17.2C55 22.8 50.8 27.5 45 28.2V36"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M17 36H47" strokeWidth="2.8" strokeLinecap="round" />
        <path
          d="M25 22V33M22 22V26.5M28 22V26.5"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M39 22V33M36.5 25.5C36.5 23.5 37.6 22 39 22C40.4 22 41.5 23.5 41.5 25.5V27.5H36.5V25.5Z"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default function Login() {
  const [selectedTab, setSelectedTab] = useState('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthProvider, setOauthProvider] = useState('');

  const navigate = useNavigate();
  const auth = useAuth();
  const { login, logout } = auth || {};

  const routeAfterAuth = (user) => {
    const role = String(user?.role || '').toLowerCase();

    if (role.includes('admin')) {
      setRoleSession('admin', { rememberMe });
      navigate('/admin/panel/dashboard');
    } else if (role.includes('cashier')) {
      setRoleSession('cashier', { rememberMe });
      navigate('/cashier/dashboard');
    } else if (role.includes('kitchen')) {
      setRoleSession('kitchen', { rememberMe });
      navigate('/kitchen/dashboard');
    } else if (role.includes('manager')) {
      setRoleSession('manager', { rememberMe });
      navigate('/manager/dashboard');
    } else if (role.includes('waiter')) {
      setRoleSession('waiter', { rememberMe });
      navigate('/waiter/dashboard');
    } else if (role.includes('customer')) {
      clearRoleSession();
      navigate('/');
    } else {
      clearRoleSession();
      logout?.();
      setError('Your account does not have a recognized role.');
    }
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oauthToken = params.get('token');
    const oauthError = params.get('oauthError');

    if (oauthError) {
      setError(`Social sign-in failed (${oauthError}).`);
    }

    if (oauthToken) {
      localStorage.setItem('token', oauthToken);
      window.history.replaceState({}, '', window.location.pathname);
      auth?.refreshUser?.().then((loadedUser) => {
        if (loadedUser) routeAfterAuth(loadedUser);
      });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email.trim().toLowerCase(), password, selectedTab);
      routeAfterAuth(user);
    } catch (err) {
      setError(err?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = (provider) => {
    setError('');
    setOauthProvider(provider);

    if (typeof auth?.loginWithProvider === 'function') {
      Promise.resolve(auth.loginWithProvider(provider, selectedTab))
        .then((user) => {
          if (user) routeAfterAuth(user);
        })
        .catch((err) => {
          setError(err?.message || `Unable to sign in with ${provider}.`);
        })
        .finally(() => setOauthProvider(''));
      return;
    }

    if (typeof auth?.oauthLogin === 'function') {
      Promise.resolve(auth.oauthLogin(provider, selectedTab))
        .then((user) => {
          if (user) routeAfterAuth(user);
        })
        .catch((err) => {
          setError(err?.message || `Unable to sign in with ${provider}.`);
        })
        .finally(() => setOauthProvider(''));
      return;
    }

    const oauthUrl = `${API_BASE}/auth/oauth/${provider}?roleHint=${encodeURIComponent(selectedTab)}`;
    window.location.assign(oauthUrl);
  };

  const isBusy = loading || Boolean(oauthProvider);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#090706] text-white font-sans flex flex-col lg:flex-row select-none">
      {/* Full-bleed background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroFoodImage})` }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 68% 45%, rgba(15,10,7,0.42) 0%, rgba(7,5,4,0.82) 65%, rgba(5,4,3,0.92) 100%)',
        }}
      />

      {/* LEFT / HERO OVERLAY SECTION */}
      <div className="hidden lg:flex relative z-10 w-[58%] h-full flex-col justify-between p-7 xl:p-9">
        <div className="max-w-xs rounded-2xl bg-[#0d0907]/90 border border-[#FF6B00]/30 p-4 xl:p-5 shadow-2xl backdrop-blur-xs">
          <ChefHatLogo className="w-9 h-8 text-[#FF6B00] mb-1.5" />
          <h1 className="text-2xl xl:text-3xl font-extrabold leading-tight tracking-tight text-white">
            Restaurant
            <br />
            Management
          </h1>
          <p className="text-xs text-gray-200 mt-1 font-medium">
            Delicious Food, Great Mood!
          </p>

          <div className="mt-4 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/50 flex items-center justify-center text-[#FF6B00] shrink-0">
                <UtensilsCrossed className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-gray-100 leading-tight">
                Order Your Favorite Food with Ease
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/50 flex items-center justify-center text-[#FF6B00] shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-gray-100 leading-tight">
                Fast &amp; Reliable Delivery
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#FF6B00]/15 border border-[#FF6B00]/50 flex items-center justify-center text-[#FF6B00] shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-medium text-gray-100 leading-tight">
                Secure &amp; Easy Payment
              </span>
            </div>
          </div>
        </div>

        <div className="inline-block w-fit rounded-tr-[32px] rounded-br-xl bg-[#0b0806]/90 border-t border-r border-[#FF6B00]/25 px-5 py-2.5 shadow-xl">
          <p
            className="text-xl xl:text-2xl text-white leading-tight -rotate-3"
            style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive" }}
          >
            Good Food <span className="pl-1">Good Mood!</span>
          </p>
        </div>
      </div>

      {/* RIGHT / FLOATING LOGIN CARD */}
      <div className="relative z-10 w-full lg:w-[42%] h-full flex items-center justify-center p-3 sm:p-5 lg:pr-9">
        <div className="w-full max-w-[400px] rounded-2xl bg-[#110c09]/92 border border-[#FF6B00]/45 shadow-[0_0_45px_rgba(255,107,0,0.16)] p-4 sm:p-5 backdrop-blur-md">
          {/* Header Logo + Title */}
          <div className="flex flex-col items-center text-center mb-3">
            <ChefHatLogo className="w-10 h-9 text-[#FF6B00] mb-1" />
            <h2 className="text-xl font-bold text-white tracking-tight leading-snug">
              Welcome Back!
            </h2>
            <p className="text-[11px] text-gray-300 mt-0.5">
              Login to your account and enjoy delicious food
            </p>
          </div>

          {/* Customer / Admin Switch */}
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              type="button"
              onClick={() => setSelectedTab('customer')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
                selectedTab === 'customer'
                  ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25'
                  : 'bg-[#1b1512] text-gray-300 border border-white/10 hover:border-white/25'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Customer</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedTab('admin')}
              className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer ${
                selectedTab === 'admin'
                  ? 'bg-[#FF6B00] text-white shadow-md shadow-[#FF6B00]/25'
                  : 'bg-[#1b1512] text-gray-300 border border-white/10 hover:border-white/25'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-2.5 rounded-lg bg-red-950/70 border border-red-500/40 px-3 py-1.5 text-[11px] text-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-2.5">
            <div className="relative">
              <Mail className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                aria-label="Email Address"
                className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#1b1512] border border-white/10 focus:border-[#FF6B00] focus:ring-1 focus:ring-[#FF6B00] outline-none text-xs text-white placeholder:text-gray-400 transition select-text"
              />
            </div>

            <div className="relative">
              <Lock className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                aria-label="Password"
                className="w-full pl-9 pr-9 py-2 rounded-xl bg-[#1b1512] border border-white/10 focus:border-[#FF6B00] focus:ring-1 focus:ring-[#FF6B00] outline-none text-xs text-white placeholder:text-gray-400 transition select-text"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <label className="flex items-center gap-1.5 cursor-pointer text-gray-300">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-white/20 bg-white text-[#FF6B00] accent-[#FF6B00] cursor-pointer"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-[#FF6B00] hover:text-[#ff8533] font-medium transition cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FF6B00] hover:bg-[#e86100] disabled:opacity-60 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-[#FF6B00]/25 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{loading ? 'Signing in...' : 'Login'}</span>
            </button>
          </form>

          <div className="relative flex items-center my-3">
            <div className="flex-grow border-t border-white/10" />
            <span className="mx-2.5 text-[10px] text-gray-400">or continue with</span>
            <div className="flex-grow border-t border-white/10" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOAuthLogin('google')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#1b1512] hover:bg-[#241c18] disabled:opacity-60 border border-white/10 hover:border-[#FF6B00]/50 text-[11px] font-medium text-white transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{oauthProvider === 'google' ? '...' : 'Google'}</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOAuthLogin('facebook')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#1b1512] hover:bg-[#241c18] disabled:opacity-60 border border-white/10 hover:border-[#FF6B00]/50 text-[11px] font-medium text-white transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="#1877F2">
                <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
              </svg>
              <span>{oauthProvider === 'facebook' ? '...' : 'Facebook'}</span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleOAuthLogin('apple')}
              className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl bg-[#1b1512] hover:bg-[#241c18] disabled:opacity-60 border border-white/10 hover:border-[#FF6B00]/50 text-[11px] font-medium text-white transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 shrink-0 fill-current text-white" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.87 6.1c.64-.78 1.07-1.86.95-2.94-.92.04-2.03.62-2.69 1.39-.58.67-1.1 1.76-.96 2.83 1.03.08 2.06-.5 2.7-1.28z" />
              </svg>
              <span>{oauthProvider === 'apple' ? '...' : 'Apple'}</span>
            </button>
          </div>

          <p className="text-center text-[11px] text-gray-300 mt-3">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="text-[#FF6B00] hover:text-[#ff8533] font-semibold transition cursor-pointer"
            >
              Sign Up
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}