import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Repeat2, LogIn, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getApiError } from '../utils/helpers';

const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(getApiError(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-50 px-4 py-12">
      <Link to="/" className="mb-8 flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
          <Repeat2 className="h-5 w-5" />
        </div>
        <span className="text-2xl font-extrabold tracking-tight text-stone-900">
          Skill<span className="text-brand-700">Swap</span>
        </span>
      </Link>

      <div className="card w-full max-w-md p-8 shadow-card">
        <h1 className="text-2xl font-bold text-stone-900">Sign in</h1>
        <p className="mt-1 text-sm text-stone-500">
          Welcome back! Continue your skill exchanges.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        {/* Demo Account Quick Fill */}
        <div className="mt-6 rounded-xl border border-stone-200/80 bg-stone-50 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
            Seeded Demo Accounts
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo('alice@skillswap.dev', 'password123')}
              className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-brand-300 hover:text-brand-700"
            >
              Alice (Java ↔ UI/UX)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('ben@skillswap.dev', 'password123')}
              className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-brand-300 hover:text-brand-700"
            >
              Ben (UI/UX ↔ Java)
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@skillswap.dev', 'admin1234')}
              className="rounded-lg border border-stone-200 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-brand-300 hover:text-brand-700"
            >
              Admin Panel
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-stone-600">
          New to SkillSwap?{' '}
          <Link
            to="/register"
            className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
          >
            Create an account
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;

