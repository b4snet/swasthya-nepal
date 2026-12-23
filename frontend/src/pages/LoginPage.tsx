import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthProvider';
import { useI18n } from '../i18n/I18nProvider';
import { Button, Input } from '../components/ui';
import { ApiError } from '../api/client';
import { BrandLandscape, BrandMark } from '../components/BrandLandscape';
import { Globe, ShieldCheck } from 'lucide-react';
import './login.css';

/**
 * Fetch the server environment (non-sensitive) to show a dev/staging indicator.
 * Never exposes secrets or debug flags — only the APP_ENV string.
 */
async function fetchEnvironment(): Promise<string> {
  try {
    const res = await fetch('/api/v1/health/env');
    if (!res.ok) return 'production';
    const json = await res.json();
    return json?.data?.environment ?? 'production';
  } catch {
    return 'production';
  }
}

export function LoginPage() {
  const { login, sessionExpiredReason, clearExpiredReason } = useAuth();
  const { t, locale, setLocale } = useI18n();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [appEnv, setAppEnv] = useState<string | null>(null);

  // Fetch environment on mount for dev/staging indicator.
  useEffect(() => {
    fetchEnvironment().then(setAppEnv);
  }, []);

  // Auto-dismiss the expired banner after 8 seconds.
  useEffect(() => {
    if (!sessionExpiredReason) return;
    const timer = setTimeout(clearExpiredReason, 8000);
    return () => clearTimeout(timer);
  }, [sessionExpiredReason, clearExpiredReason]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    clearExpiredReason();
    try {
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      const apiErr = err as ApiError;
      setError(
        apiErr.code === 'VALIDATION' ? t('login.validationError')
        : apiErr.code === 'RATE_LIMITED' ? t('login.rateLimited')
        : t('login.failed'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login">
      <aside className="login__story">
        <div className="login__story-brand"><BrandMark size={42} /><strong>Swasthya</strong></div>
        <div className="login__story-copy">
          <span className="login__story-eyebrow">{t('shell.brandSubtitle')}</span>
          <h2>{t('login.brandTitle')}</h2>
          <p>{t('login.brandDescription')}</p>
        </div>
        <BrandLandscape className="login__landscape" />
      </aside>
      <div className="login__form-panel">
        <button className="login__language" type="button" onClick={() => setLocale(locale === 'en' ? 'ne' : 'en')}>
          <Globe size={16} /> {locale === 'en' ? 'नेपाली' : 'English'}
        </button>
      <div className="login__card card">
        <div className="login__brand">
          <span className="login__access-label"><ShieldCheck size={15} /> {t('login.secure')}</span>
          <h1>{t('app.name')}</h1>
          <p className="login__subtitle">{t('login.subtitle')}</p>
          {appEnv && appEnv !== 'production' && (
            <span className="login__env-badge" data-testid="env-badge">
              {appEnv === 'local' ? 'Development' : appEnv.charAt(0).toUpperCase() + appEnv.slice(1)}
            </span>
          )}
        </div>

        {sessionExpiredReason && (
          <div className="alert alert--warning login__expired" role="alert" data-testid="session-expired-banner">
            {sessionExpiredReason === 'expired'
              ? t('login.sessionExpired')
              : t('login.sessionRevoked')}
          </div>
        )}

        <form onSubmit={onSubmit} className="stack" noValidate>
          <Input
            label={t('login.email')}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('login.emailPlaceholder')}
            required
          />
          <Input
            label={t('login.password')}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <div className="alert alert--danger" role="alert">
              {error}
            </div>
          )}
          <Button type="submit" full loading={submitting}>
            {t('login.signIn')}
          </Button>
          <p className="login__subtitle" style={{ textAlign: 'center', marginTop: 0 }}>
            <Link to="/forgot-password">Forgot password?</Link>
          </p>
        </form>
      </div>
      </div>
    </main>
  );
}
