import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Check,
  X,
  MessageSquare,
  Star,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import ReviewModal from '../components/ReviewModal';
import EmptyState, { LoadingSpinner } from '../components/EmptyState';
import { formatTimeAgo, getApiError } from '../utils/helpers';

const TABS = [
  { id: 'received', label: 'Received' },
  { id: 'sent', label: 'Sent' },
  { id: 'active', label: 'Active Swaps' },
  { id: 'history', label: 'Completed / Past' },
];

const RequestsPage = () => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();

  const [tab, setTab] = useState('received');
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewCtx, setReviewCtx] = useState(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/exchanges');
      setExchanges(data.exchanges);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => load();
    socket.on('exchange:new', refresh);
    socket.on('exchange:updated', refresh);
    return () => {
      socket.off('exchange:new', refresh);
      socket.off('exchange:updated', refresh);
    };
  }, [socket, load]);

  const handleAction = async (id, action) => {
    try {
      await api.patch(`/exchanges/${id}/respond`, { action });
      const labels = {
        accept: 'Exchange request accepted! You can now chat and schedule sessions.',
        reject: 'Request declined.',
        cancel: 'Exchange cancelled.',
        complete: 'Swap marked completed! Leave a review for your partner.',
      };
      toast.success(labels[action] || 'Updated.');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const received = exchanges.filter(
    (e) => e.status === 'pending' && e.recipient?._id === user?._id
  );
  const sent = exchanges.filter(
    (e) => e.status === 'pending' && e.sender?._id === user?._id
  );
  const active = exchanges.filter((e) => e.status === 'accepted');
  const history = exchanges.filter((e) =>
    ['completed', 'rejected', 'cancelled'].includes(e.status)
  );

  const listMap = { received, sent, active, history };
  const currentList = listMap[tab] || [];

  const counts = {
    received: received.length,
    sent: sent.length,
    active: active.length,
    history: history.length,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
          Exchange Requests
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Accept, decline, and track your skill swap partnerships.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
              tab === t.id
                ? 'bg-brand-700 text-white shadow-sm'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            {t.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                tab === t.id ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-700'
              }`}
            >
              {counts[t.id]}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading exchange requests..." />
      ) : currentList.length > 0 ? (
        <div className="space-y-4">
          {currentList.map((ex) => {
            const isSender = ex.sender?._id === user?._id;
            const other = isSender ? ex.recipient : ex.sender;
            const youTeach = isSender ? ex.offeredSkill : ex.requestedSkill;
            const youLearn = isSender ? ex.requestedSkill : ex.offeredSkill;

            return (
              <div key={ex._id} className="card p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <Avatar src={other?.avatar?.url} name={other?.name} size="lg" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/users/${other?._id}`}
                          className="text-base font-bold text-stone-900 hover:text-brand-700"
                        >
                          {other?.name}
                        </Link>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                            ex.status === 'accepted'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ex.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : ex.status === 'completed'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {ex.status}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span className="badge-teach">You teach: {youTeach}</span>
                        <ArrowLeftRight className="h-3.5 w-3.5 text-stone-400" />
                        <span className="badge-learn">You learn: {youLearn}</span>
                      </div>

                      {ex.message && (
                        <p className="mt-2.5 max-w-2xl rounded-xl bg-stone-50 px-3.5 py-2 text-xs leading-relaxed text-stone-600">
                          “{ex.message}”
                        </p>
                      )}

                      <p className="mt-2 flex items-center gap-1 text-[11px] text-stone-400">
                        <Clock className="h-3 w-3" />
                        {formatTimeAgo(ex.updatedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    {ex.status === 'pending' && !isSender && (
                      <>
                        <button
                          onClick={() => handleAction(ex._id, 'accept')}
                          className="btn-primary py-2 text-xs"
                        >
                          <Check className="h-4 w-4" />
                          Accept
                        </button>
                        <button
                          onClick={() => handleAction(ex._id, 'reject')}
                          className="btn-secondary py-2 text-xs text-rose-600 hover:bg-rose-50"
                        >
                          <X className="h-4 w-4" />
                          Decline
                        </button>
                      </>
                    )}

                    {ex.status === 'pending' && isSender && (
                      <button
                        onClick={() => handleAction(ex._id, 'cancel')}
                        className="btn-secondary py-2 text-xs text-stone-600"
                      >
                        Cancel Request
                      </button>
                    )}

                    {ex.status === 'accepted' && (
                      <>
                        <Link
                          to={`/chat?partner=${other?._id}`}
                          className="btn-primary py-2 text-xs"
                        >
                          <MessageSquare className="h-4 w-4" />
                          Open Chat
                        </Link>
                        <button
                          onClick={() => handleAction(ex._id, 'complete')}
                          className="btn-secondary py-2 text-xs"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          Mark Completed
                        </button>
                      </>
                    )}

                    {['accepted', 'completed'].includes(ex.status) && (
                      <button
                        onClick={() =>
                          setReviewCtx({
                            reviewee: other,
                            exchangeId: ex._id,
                            defaultSkill: youLearn,
                          })
                        }
                        className="btn-ghost py-2 text-xs text-amber-700 hover:bg-amber-50"
                      >
                        <Star className="h-4 w-4" />
                        Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={ArrowLeftRight}
          title={`No ${tab} requests`}
          description="Explore Smart Matches or Discover learners to start proposing new skill swaps."
          action={
            <Link to="/matches" className="btn-primary text-xs">
              Explore Smart Matches
            </Link>
          }
        />
      )}

      <ReviewModal
        open={Boolean(reviewCtx)}
        onClose={() => setReviewCtx(null)}
        reviewee={reviewCtx?.reviewee}
        exchangeId={reviewCtx?.exchangeId}
        defaultSkill={reviewCtx?.defaultSkill}
      />
    </div>
  );
};

export default RequestsPage;

