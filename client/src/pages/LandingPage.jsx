import React from 'react';
import { Link } from 'react-router-dom';
import {
  Repeat2,
  Sparkles,
  MessageSquare,
  Calendar,
  ArrowRight,
  ArrowLeftRight,
  ShieldCheck,
  Star,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
              <Repeat2 className="h-5 w-5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-stone-900">
              Skill<span className="text-brand-700">Swap</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-primary">
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get started free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-800">
              <Sparkles className="h-3.5 w-3.5" />
              Zero money required — pure peer-to-peer learning
            </div>
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
              Teach what you know.{' '}
              <span className="text-brand-700">Learn what you love.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
              SkillSwap pairs people with complementary skills. Trade Java tutoring for UI/UX
              design critiques, Python lessons for conversational Spanish, or React help for
              acoustic guitar — all through real-time chat and scheduled sessions.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={user ? '/matches' : '/register'} className="btn-primary px-6 py-3 text-base">
                {user ? 'Explore your matches' : 'Start swapping skills'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/discover" className="btn-secondary px-6 py-3 text-base">
                Browse learners
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" />
                Smart complementary matching
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" />
                Real-time Socket.IO chat
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" />
                Verified partner reviews
              </span>
            </div>
          </div>

          {/* Visual Example Card */}
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-brand-100/60 via-amber-50/50 to-transparent blur-2xl" />
            <div className="relative space-y-4">
              <div className="card p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-3 py-1 text-xs font-semibold text-white">
                    <Sparkles className="h-3.5 w-3.5" />
                    96% Mutual Match
                  </span>
                  <span className="text-xs font-medium text-stone-400">Live example</span>
                </div>

                <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="rounded-xl border border-stone-200/80 bg-stone-50 p-4">
                    <p className="text-sm font-bold text-stone-900">Alice Johnson</p>
                    <p className="text-xs text-stone-500">Backend Engineer</p>
                    <div className="mt-3 space-y-1.5">
                      <span className="badge-teach">Teaches: Java</span>
                      <span className="badge-learn">Wants: UI/UX Design</span>
                    </div>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-700 shadow-sm">
                    <ArrowLeftRight className="h-5 w-5" />
                  </div>

                  <div className="rounded-xl border border-stone-200/80 bg-stone-50 p-4">
                    <p className="text-sm font-bold text-stone-900">Ben Carter</p>
                    <p className="text-xs text-stone-500">Product Designer</p>
                    <div className="mt-3 space-y-1.5">
                      <span className="badge-teach">Teaches: UI/UX Design</span>
                      <span className="badge-learn">Wants: Java</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl bg-brand-50 px-4 py-3 text-xs font-medium text-brand-900">
                  <span>Connected • Session scheduled for Thu, 6:00 PM</span>
                  <span className="flex items-center gap-1 font-bold text-amber-600">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    5.0
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="border-t border-stone-200/70 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">
              Everything you need to run a great skill swap
            </h2>
            <p className="mt-2.5 text-sm text-stone-600 sm:text-base">
              Built on the MERN stack with real-time messaging, intelligent matching, and full
              learning progress tracking.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Sparkles,
                title: 'Smart Matching',
                desc: 'Automatically surfaces partners who teach what you want and want what you teach.',
              },
              {
                icon: MessageSquare,
                title: 'Real-Time Chat',
                desc: 'Instant Socket.IO messaging with online presence, typing status, and read receipts.',
              },
              {
                icon: Calendar,
                title: 'Session Scheduling',
                desc: 'Book 1-on-1 online or in-person sessions, confirm times, and log completed hours.',
              },
              {
                icon: ShieldCheck,
                title: 'Reviews & Trust',
                desc: 'Transparent 5-star partner reviews paired with reporting tools and admin moderation.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-stone-200/80 bg-surface-50 p-6 transition-all hover:border-brand-200 hover:bg-white hover:shadow-soft"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-stone-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200/70 bg-surface-50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-stone-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-semibold text-stone-700">SkillSwap — Trade Knowledge, Grow Together</p>
          <p>Built with MongoDB, Express, React, Node.js, Socket.IO & Tailwind CSS</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

