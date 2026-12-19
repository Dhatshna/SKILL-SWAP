import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Users,
  Flag,
  Star,
  ArrowLeftRight,
  Ban,
  CheckCircle2,
  Trash2,
  Search,
} from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import { LoadingSpinner } from '../components/EmptyState';
import { formatDate, getApiError } from '../utils/helpers';

const AdminPanelPage = () => {
  const toast = useToast();
  const [tab, setTab] = useState('users');
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, reportsRes, reviewsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users', { params: { q: search } }),
        api.get('/admin/reports'),
        api.get('/admin/reviews'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
      setReports(reportsRes.data.reports);
      setReviews(reviewsRes.data.reviews);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(loadAll, 200);
    return () => clearTimeout(t);
  }, [loadAll]);

  const handleToggleSuspend = async (u) => {
    const nextStatus = u.status === 'suspended' ? 'active' : 'suspended';
    try {
      await api.patch(`/admin/users/${u._id}`, { status: nextStatus });
      toast.success(`User ${nextStatus === 'suspended' ? 'suspended' : 'reactivated'}.`);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleToggleRole = async (u) => {
    const nextRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await api.patch(`/admin/users/${u._id}`, { role: nextRole });
      toast.success(`Updated role to ${nextRole}.`);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Permanently delete ${u.name}?`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      toast.info('User removed.');
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleReportAction = async (report, updates) => {
    try {
      await api.patch(`/admin/reports/${report._id}`, updates);
      toast.success('Report updated.');
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      toast.info('Review deleted.');
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-stone-900">
          <ShieldCheck className="h-6 w-6 text-brand-700" />
          Admin Moderation Panel
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Manage users, moderate reported content, and oversee platform health.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Users', value: stats.totalUsers || 0, sub: `${stats.suspendedUsers || 0} suspended`, icon: Users },
          { label: 'Active Swaps', value: stats.activeExchanges || 0, sub: `${stats.totalExchanges || 0} total exchanges`, icon: ArrowLeftRight },
          { label: 'Completed Sessions', value: stats.completedSessions || 0, sub: `${stats.totalReviews || 0} reviews`, icon: Star },
          { label: 'Pending Reports', value: stats.pendingReports || 0, sub: 'Require review', icon: Flag },
        ].map(({ label, value, sub, icon: Icon }) => (
          <div key={label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {label}
              </span>
              <Icon className="h-4 w-4 text-brand-700" />
            </div>
            <p className="mt-2.5 text-2xl font-extrabold text-stone-900">{value}</p>
            <p className="text-xs text-stone-500">{sub}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'users', label: `Users (${users.length})` },
          { id: 'reports', label: `Reports (${reports.length})` },
          { id: 'reviews', label: `Reviews (${reviews.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
              tab === t.id
                ? 'bg-brand-700 text-white shadow-sm'
                : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading admin data..." />
      ) : tab === 'users' ? (
        <div className="card overflow-hidden">
          <div className="border-b border-stone-200 p-4">
            <div className="relative max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                className="input pl-9"
                placeholder="Search users by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs font-semibold uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Skills</th>
                  <th className="px-5 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-stone-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar src={u.avatar?.url} name={u.name} size="sm" />
                        <div>
                          <p className="font-semibold text-stone-900">{u.name}</p>
                          <p className="text-xs text-stone-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => handleToggleRole(u)}
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          u.role === 'admin'
                            ? 'bg-indigo-100 text-indigo-800'
                            : 'bg-stone-100 text-stone-700'
                        }`}
                      >
                        {u.role}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-600">
                      {u.skillsToTeach?.length || 0} teach / {u.skillsToLearn?.length || 0} learn
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-500">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleToggleSuspend(u)}
                          className={`rounded-lg p-1.5 text-xs ${
                            u.status === 'suspended'
                              ? 'text-emerald-700 hover:bg-emerald-50'
                              : 'text-amber-700 hover:bg-amber-50'
                          }`}
                          title={u.status === 'suspended' ? 'Reactivate user' : 'Suspend user'}
                        >
                          {u.status === 'suspended' ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            <Ban className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete user"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === 'reports' ? (
        <div className="space-y-4">
          {reports.length === 0 ? (
            <div className="card p-10 text-center text-sm text-stone-500">
              No reports submitted yet. Everything looks great!
            </div>
          ) : (
            reports.map((rep) => (
              <div key={rep._id} className="card p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          rep.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : rep.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {rep.status}
                      </span>
                      <span className="badge-neutral capitalize">{rep.targetType}</span>
                      <span className="text-sm font-bold text-stone-900">{rep.reason}</span>
                    </div>
                    <p className="text-xs text-stone-600">
                      Reported <strong>{rep.reportedUser?.name}</strong> ({rep.reportedUser?.email})
                      by <strong>{rep.reporter?.name}</strong> on {formatDate(rep.createdAt)}
                    </p>
                    {rep.details && (
                      <p className="mt-2 rounded-xl bg-stone-50 px-3.5 py-2 text-xs text-stone-700">
                        {rep.details}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {rep.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleReportAction(rep, { status: 'resolved' })}
                          className="btn-primary py-1.5 text-xs"
                        >
                          Resolve
                        </button>
                        <button
                          onClick={() =>
                            handleReportAction(rep, { status: 'resolved', suspendUser: true })
                          }
                          className="btn-danger py-1.5 text-xs"
                        >
                          Resolve & Suspend
                        </button>
                        <button
                          onClick={() => handleReportAction(rep, { status: 'dismissed' })}
                          className="btn-secondary py-1.5 text-xs"
                        >
                          Dismiss
                        </button>
                      </>
                    )}
                    {rep.targetType === 'review' && rep.status === 'pending' && (
                      <button
                        onClick={() =>
                          handleReportAction(rep, {
                            status: 'resolved',
                            deleteReportedReview: true,
                          })
                        }
                        className="btn-secondary py-1.5 text-xs text-rose-600"
                      >
                        Delete Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="card flex items-start justify-between gap-4 p-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-stone-900">{r.reviewer?.name}</span>
                  <span className="text-xs text-stone-400">reviewed</span>
                  <span className="text-sm font-bold text-stone-900">{r.reviewee?.name}</span>
                  <span className="badge-teach">{r.skillExchanged}</span>
                  <StarRating value={r.rating} />
                </div>
                <p className="mt-1.5 text-xs text-stone-600">{r.comment}</p>
              </div>
              <button
                onClick={() => handleDeleteReview(r._id)}
                className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                title="Remove review"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPanelPage;

