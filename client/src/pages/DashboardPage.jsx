import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Calendar,
  Clock,
  Star,
  Sparkles,
  MessageSquare,
  ArrowRight,
  Bell,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/EmptyState';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import { formatDateTime, formatTimeAgo } from '../utils/helpers';

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <LoadingSpinner label="Loading your dashboard..." />;

  const stats = data?.stats || {};
  const profileNeedsSkills =
    (stats.skillsTeachingCount || 0) === 0 || (stats.skillsLearningCount || 0) === 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Track your active skill exchanges, sessions, and learning momentum.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/matches" className="btn-primary">
            <Sparkles className="h-4 w-4" />
            Find Matches
          </Link>
          <Link to="/sessions" className="btn-secondary">
            <Calendar className="h-4 w-4" />
            Sessions
          </Link>
        </div>
      </div>

      {/* Onboarding Nudge */}
      {profileNeedsSkills && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50/70 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-brand-950">
                Complete your skills profile to unlock Smart Matches
              </h3>
              <p className="mt-0.5 text-xs text-brand-800">
                Add at least one skill you can teach and one skill you want to learn.
              </p>
            </div>
          </div>
          <Link to="/profile" className="btn-primary shrink-0 text-xs">
            Add Skills
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Alerts Bar */}
      {(stats.pendingReceived > 0 || stats.unreadMessages > 0) && (
        <div className="flex flex-wrap gap-3">
          {stats.pendingReceived > 0 && (
            <Link
              to="/requests"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Bell className="h-4 w-4 text-amber-600" />
              {stats.pendingReceived} pending swap request{stats.pendingReceived > 1 ? 's' : ''}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
          {stats.unreadMessages > 0 && (
            <Link
              to="/chat"
              className="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2 text-xs font-semibold text-brand-900 hover:bg-brand-100"
            >
              <MessageSquare className="h-4 w-4 text-brand-700" />
              {stats.unreadMessages} unread message{stats.unreadMessages > 1 ? 's' : ''}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Active Swaps',
            value: stats.activeExchanges || 0,
            sub: `${stats.completedExchanges || 0} completed`,
            icon: ArrowLeftRight,
            accent: 'bg-brand-50 text-brand-700',
          },
          {
            label: 'Sessions Completed',
            value: stats.completedSessions || 0,
            sub: `${stats.upcomingSessionsCount || 0} upcoming`,
            icon: Calendar,
            accent: 'bg-sky-50 text-sky-700',
          },
          {
            label: 'Hours Learned / Taught',
            value: `${stats.hoursLearned || 0}h / ${stats.hoursTaught || 0}h`,
            sub: `${((stats.hoursLearned || 0) + (stats.hoursTaught || 0)).toFixed(1)}h total`,
            icon: Clock,
            accent: 'bg-amber-50 text-amber-700',
          },
          {
            label: 'Partner Rating',
            value: stats.averageRating > 0 ? stats.averageRating.toFixed(1) : 'New',
            sub: `${stats.reviewCount || 0} review${stats.reviewCount === 1 ? '' : 's'}`,
            icon: Star,
            accent: 'bg-emerald-50 text-emerald-700',
          },
        ].map(({ label, value, sub, icon: Icon, accent }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {label}
              </span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-stone-900">{value}</p>
            <p className="mt-0.5 text-xs text-stone-500">{sub}</p>
          </div>
        ))}
      </div>

      {/* Main Grid: Activity Chart & Upcoming Sessions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Learning Progress Chart */}
        <div className="card p-6 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-stone-900">Learning Activity</h2>
              <p className="text-xs text-stone-500">Hours learned vs. taught over the last 6 weeks</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-stone-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-600" />
                Taught
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Learned
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.weeklyActivity || []} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0efed" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: '#78716c', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#78716c', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e7e5e4',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="taught" name="Hours Taught" fill="#0d9488" radius={[6, 6, 0, 0]} />
                <Bar dataKey="learned" name="Hours Learned" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Sessions */}
        <div className="card flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">Upcoming Sessions</h2>
            <Link to="/sessions" className="text-xs font-semibold text-brand-700 hover:underline">
              View all
            </Link>
          </div>

          {data?.upcomingSessions?.length > 0 ? (
            <div className="space-y-3">
              {data.upcomingSessions.map((session) => {
                const partner =
                  session.organizer?._id === user?._id ? session.partner : session.organizer;
                return (
                  <div
                    key={session._id}
                    className="rounded-xl border border-stone-200/80 bg-stone-50/70 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-stone-900">{session.title}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          session.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {session.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600">
                      with <strong>{partner?.name}</strong> • {session.skillTopic}
                    </p>
                    <p className="mt-1.5 flex items-center gap-1 text-xs text-stone-500">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDateTime(session.scheduledAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-stone-200 py-8 text-center">
              <Calendar className="h-8 w-8 text-stone-300" />
              <p className="mt-2 text-sm font-medium text-stone-600">No upcoming sessions</p>
              <Link to="/sessions" className="mt-2 text-xs font-semibold text-brand-700 hover:underline">
                Schedule one now
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Top Matches & Recent Reviews */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Matches */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">Top Smart Matches</h2>
            <Link to="/matches" className="text-xs font-semibold text-brand-700 hover:underline">
              See all matches
            </Link>
          </div>
          {data?.topMatches?.length > 0 ? (
            <div className="space-y-3">
              {data.topMatches.map((m) => (
                <Link
                  key={m.user._id}
                  to={`/users/${m.user._id}`}
                  className="flex items-center gap-3.5 rounded-xl border border-stone-200/80 p-3.5 transition-all hover:border-brand-300 hover:bg-brand-50/30"
                >
                  <Avatar src={m.user.avatar?.url} name={m.user.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-stone-900">{m.user.name}</p>
                      <span className="shrink-0 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-800">
                        {m.score}%
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      {m.matchType === 'mutual'
                        ? `You teach ${m.suggestedOffer} ↔ They teach ${m.suggestedRequest}`
                        : m.user.headline || 'Great complementary match'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-stone-500">
              Add skills to your profile to see smart matches here.
            </p>
          )}
        </div>

        {/* Recent Reviews */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">Recent Reviews</h2>
            <Link to="/profile" className="text-xs font-semibold text-brand-700 hover:underline">
              View profile
            </Link>
          </div>
          {data?.recentReviews?.length > 0 ? (
            <div className="space-y-3">
              {data.recentReviews.map((r) => (
                <div key={r._id} className="rounded-xl border border-stone-200/80 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Avatar src={r.reviewer?.avatar?.url} name={r.reviewer?.name} size="xs" />
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{r.reviewer?.name}</p>
                        <p className="text-[11px] text-stone-400">
                          {r.skillExchanged} • {formatTimeAgo(r.createdAt)}
                        </p>
                      </div>
                    </div>
                    <StarRating value={r.rating} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">{r.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-stone-500">
              Complete an exchange to receive reviews from learning partners.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

