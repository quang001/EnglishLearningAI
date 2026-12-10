import { ArrowRight, LockKeyhole, LogIn, Mail, UserRound, UserPlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSettings } from '../settings/SettingsContext.jsx';
import { useAuth } from './AuthContext.jsx';

const authCopy = {
  vi: {
    loginLabel: 'Login',
    registerLabel: 'Register',
    loginTitle: '\u0110\u0103ng nh\u1eadp',
    registerTitle: 'T\u1ea1o t\u00e0i kho\u1ea3n',
    loginIntro: 'Ti\u1ebfp t\u1ee5c l\u01b0u ti\u1ebfn \u0111\u1ed9, l\u1ecbch \u00f4n v\u00e0 b\u1ed9 t\u1eeb c\u00e1 nh\u00e2n.',
    registerIntro: 'T\u1ea1o h\u1ed3 s\u01a1 h\u1ecdc t\u1eadp \u0111\u1ec3 AI c\u00e1 nh\u00e2n h\u00f3a l\u1ed9 tr\u00ecnh cho b\u1ea1n.',
    name: 'T\u00ean hi\u1ec3n th\u1ecb',
    namePlaceholder: 'Nguy\u1ec5n V\u0103n A',
    email: 'Email',
    password: 'M\u1eadt kh\u1ea9u',
    submitting: '\u0110ang x\u1eed l\u00fd...',
    cooldown: 'Vui l\u00f2ng ch\u1edd {seconds}s',
    switchToLogin: '\u0110\u00e3 c\u00f3 t\u00e0i kho\u1ea3n? \u0110\u0103ng nh\u1eadp',
    switchToRegister: 'Ch\u01b0a c\u00f3 t\u00e0i kho\u1ea3n? \u0110\u0103ng k\u00fd',
    close: '\u0110\u00f3ng',
    badge: 'VocabAI'
  },
  en: {
    loginLabel: 'Login',
    registerLabel: 'Register',
    loginTitle: 'Sign in',
    registerTitle: 'Create account',
    loginIntro: 'Keep your progress, review schedule, and personal sets in sync.',
    registerIntro: 'Create a learning profile so AI can personalize your plan.',
    name: 'Display name',
    namePlaceholder: 'Nguyen Van A',
    email: 'Email',
    password: 'Password',
    submitting: 'Processing...',
    cooldown: 'Please wait {seconds}s',
    switchToLogin: 'Already have an account? Sign in',
    switchToRegister: 'No account yet? Register',
    close: 'Close',
    badge: 'VocabAI'
  }
};

export function AuthModal() {
  const { authOpen, authMode, setAuthMode, setAuthOpen, login, register } = useAuth();
  const { language } = useSettings();
  const text = authCopy[language] || authCopy.vi;
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!authOpen) return null;

  const isRegister = authMode === 'register';

  async function submit(event) {
    event.preventDefault();
    if (loading || cooldown > 0) return;

    setLoading(true);
    setError('');
    let nextCooldown = 2;
    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
    } catch (submitError) {
      setError(submitError.message);
      if (Number(submitError.retryAfterSeconds) > 0) {
        nextCooldown = Number(submitError.retryAfterSeconds);
      }
    } finally {
      setCooldown(nextCooldown);
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop auth-backdrop" onClick={(event) => event.target === event.currentTarget && setAuthOpen(false)}>
      <form onSubmit={submit} className="modal-box auth-modal-box">
        <button type="button" onClick={() => setAuthOpen(false)} className="auth-close" aria-label={text.close}>
          <X size={18} aria-hidden="true" />
        </button>

        <div className="auth-modal-hero">
          <span className="public-profile-kicker">{text.badge}</span>
          <div className="auth-orbit">
            <span className="auth-orbit-card primary">
              <LockKeyhole size={22} aria-hidden="true" />
            </span>
            <span className="auth-orbit-card secondary">
              {isRegister ? <UserPlus size={20} aria-hidden="true" /> : <LogIn size={20} aria-hidden="true" />}
            </span>
          </div>
          <h2>{isRegister ? text.registerTitle : text.loginTitle}</h2>
          <p>{isRegister ? text.registerIntro : text.loginIntro}</p>
        </div>

        <div className="auth-modal-content">
          <p className="eyebrow">{isRegister ? text.registerLabel : text.loginLabel}</p>

          {error && <div className="form-error">{error}</div>}

          {isRegister && (
            <label className="auth-field">
              <span>{text.name}</span>
              <div className="auth-input-shell">
                <UserRound size={17} aria-hidden="true" />
                <input
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  placeholder={text.namePlaceholder}
                  autoComplete="name"
                />
              </div>
            </label>
          )}

          <label className="auth-field">
            <span>{text.email}</span>
            <div className="auth-input-shell">
              <Mail size={17} aria-hidden="true" />
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                autoComplete="email"
              />
            </div>
          </label>

          <label className="auth-field">
            <span>{text.password}</span>
            <div className="auth-input-shell">
              <LockKeyhole size={17} aria-hidden="true" />
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
            </div>
          </label>

          <button type="submit" disabled={loading || cooldown > 0} className="btn auth-submit">
            <span>
              {loading
                ? text.submitting
                : cooldown > 0
                  ? text.cooldown.replace('{seconds}', cooldown)
                  : isRegister
                    ? text.registerTitle
                    : text.loginTitle}
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>

          <button type="button" onClick={() => setAuthMode(isRegister ? 'login' : 'register')} className="auth-switch">
            {isRegister ? text.switchToLogin : text.switchToRegister}
          </button>
        </div>
      </form>
    </div>
  );
}
