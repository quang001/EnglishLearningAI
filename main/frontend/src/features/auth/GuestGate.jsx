import { ArrowRight, LockKeyhole, UserPlus } from 'lucide-react';
import { useSettings } from '../settings/SettingsContext.jsx';
import { useAuth } from './AuthContext.jsx';

const gateCopy = {
  vi: {
    eyebrow: 'Private area',
    title: 'C\u1ea7n \u0111\u0103ng nh\u1eadp',
    description:
      'Ch\u1ee9c n\u0103ng n\u00e0y l\u01b0u d\u1eef li\u1ec7u c\u00e1 nh\u00e2n nh\u01b0 l\u1ecbch \u00f4n, h\u1ed9i tho\u1ea1i, b\u00ecnh lu\u1eadn ho\u1eb7c b\u1ed9 t\u1eeb ri\u00eang n\u00ean b\u1ea1n c\u1ea7n \u0111\u0103ng nh\u1eadp tr\u01b0\u1edbc.',
    login: '\u0110\u0103ng nh\u1eadp \u0111\u1ec3 ti\u1ebfp t\u1ee5c',
    register: 'T\u1ea1o t\u00e0i kho\u1ea3n'
  },
  en: {
    eyebrow: 'Private area',
    title: 'Sign in required',
    description:
      'This feature stores personal data such as review schedules, conversations, comments, or private sets, so you need to sign in first.',
    login: 'Sign in to continue',
    register: 'Create account'
  }
};

export function GuestGate({ view, children }) {
  const { isAuthenticated, requestLogin } = useAuth();
  const { language } = useSettings();
  const text = gateCopy[language] || gateCopy.vi;
  const publicViews = new Set(['dashboard', 'study', 'explore', 'coach', 'ranking']);

  if (isAuthenticated || publicViews.has(view)) {
    return children;
  }

  return (
    <section className="guest-gate glass-panel">
      <div className="guest-gate-inner">
        <div className="guest-gate-icon">
          <LockKeyhole size={30} aria-hidden="true" />
        </div>
        <p className="eyebrow">{text.eyebrow}</p>
        <h2>{text.title}</h2>
        <p>{text.description}</p>
        <div className="guest-gate-actions">
          <button type="button" onClick={() => requestLogin('login')} className="btn btn-dark">
            {text.login}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => requestLogin('register')} className="btn btn-ghost">
            <UserPlus size={17} aria-hidden="true" />
            {text.register}
          </button>
        </div>
      </div>
    </section>
  );
}
