import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { GoogleLogin, useGoogleOAuth } from '@react-oauth/google';
import { useAuth } from '../hook/useAuth';
import { GOOGLE_CLIENT_ID } from '../../../config/env';
import {
  ArrowRightIcon,
  EyeIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from './AuthIcons';

const COPY = {
  login: {
    title: 'Welcome back',
    subtitle: 'Log in to your dashboard',
    divider: 'or log in with email',
    button: 'Log in',
    switchText: 'No account?',
    switchLink: '/register',
    switchLabel: 'Register',
  },
  register: {
    title: 'Create your account',
    subtitle: 'Start monitoring in a minute',
    divider: 'or register with email',
    button: 'Register',
    switchText: 'Already registered?',
    switchLink: '/login',
    switchLabel: 'Log in',
  },
};

function GoogleSignInButton({ isSubmitting, onCredential, onError }) {
  const { scriptLoadedSuccessfully } = useGoogleOAuth();
  const containerRef = useRef(null);
  const [buttonWidth, setButtonWidth] = useState(320);

  // Keep Google's official button width matched to the card across mobile and desktop
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const updateWidth = () => {
      const next = Math.min(Math.max(Math.floor(el.clientWidth), 220), 384);
      setButtonWidth((prev) => (prev === next ? prev : next));
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`flex min-h-[44px] w-full items-center justify-center ${
        isSubmitting ? 'pointer-events-none opacity-60' : ''
      }`}
    >
      {scriptLoadedSuccessfully ? (
        <GoogleLogin
          key={buttonWidth}
          onSuccess={(response) => {
            if (!response?.credential || isSubmitting) return;
            onCredential(response.credential);
          }}
          onError={onError}
          theme="filled_black"
          text="continue_with"
          shape="rectangular"
          size="large"
          logo_alignment="left"
          width={buttonWidth}
        />
      ) : (
        <div
          aria-label="Loading Google sign-in"
          className="h-[40px] w-full animate-pulse rounded-md border border-white/10 bg-white/[0.04]"
        />
      )}
    </div>
  );
}

export default function AuthForm({ mode }) {
  const { isSubmitting, error, login, register, googleLogin, clearError } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');

  const isRegister = mode === 'register';
  const copy = COPY[mode];

  // Don't show an old error that belongs to the other form
  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (event) => {
    if (notice) setNotice('');
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setNotice('');
    if (isRegister) register(form);
    else login({ email: form.email, password: form.password });
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111216]/95 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold tracking-tight text-white">{copy.title}</h2>
        <p className="mt-1 text-sm text-zinc-400">{copy.subtitle}</p>
      </div>

      {GOOGLE_CLIENT_ID ? (
        <GoogleSignInButton
          isSubmitting={isSubmitting}
          onCredential={(credential) => {
            setNotice('');
            googleLogin(credential);
          }}
          onError={() => setNotice('Google sign-in was cancelled or unavailable.')}
        />
      ) : null}

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-zinc-500">{copy.divider}</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isRegister && (
          <div>
            <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-zinc-300">
              Name
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Your name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-[#F5B700] focus:outline-none focus:ring-1 focus:ring-[#F5B700]"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-zinc-300">
            Email
          </label>
          <div className="relative">
            <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={handleChange}
              required
              className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] py-2.5 pl-10 pr-3.5 text-sm text-white placeholder-zinc-500 transition focus:border-[#F5B700] focus:outline-none focus:ring-1 focus:ring-[#F5B700]"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="block text-xs font-medium text-zinc-300">
              Password
            </label>
            {!isRegister && (
              <button
                type="button"
                onClick={() =>
                  setNotice('Password reset is not available yet. Please contact your administrator.')
                }
                className="cursor-pointer text-xs font-medium text-[#F5B700] transition hover:text-[#fcd34d]"
              >
                Forgot password?
              </button>
            )}
          </div>
          <div className="relative">
            <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 8 characters"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
              className="w-full rounded-xl border border-white/10 bg-[#0A0B0E] py-2.5 pl-10 pr-10 text-sm text-white placeholder-zinc-500 transition focus:border-[#F5B700] focus:outline-none focus:ring-1 focus:ring-[#F5B700]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-500 transition hover:text-zinc-300"
            >
              <EyeIcon open={showPassword} className="h-4 w-4" />
            </button>
          </div>
          {isRegister && (
            <p className="mt-1.5 text-xs text-zinc-500">
              Minimum 8 characters with 1 number or symbol
            </p>
          )}
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}

        {notice && (
          <p className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#F5B700] px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-[#e5ab00] focus:outline-none focus:ring-2 focus:ring-[#F5B700] focus:ring-offset-2 focus:ring-offset-[#111216] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isSubmitting ? 'Please wait...' : copy.button}</span>
          {!isSubmitting && <ArrowRightIcon className="h-4 w-4" />}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-xs text-zinc-400">
          {copy.switchText}{' '}
          <Link to={copy.switchLink} className="font-medium text-[#F5B700] hover:underline">
            {copy.switchLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
