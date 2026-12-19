import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarPlus,
  Video,
  MapPin,
  Clock,
  Check,
  X,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import SessionModal from '../components/SessionModal';
import EmptyState, { LoadingSpinner } from '../components/EmptyState';
import { formatDateTime, getApiError } from '../utils/helpers';

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const SessionsPage = () => {
  const { user, refreshUser } = useAuth();
  const { socket } = useSocket();
  const toast = useToast();

  const [tab, setTab] = useState('upcoming');
  const [sessions, setSessions] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const [sessRes, partRes] = await Promise.all([
        api.get('/sessions'),
        api.get('/exchanges/partners'),
      ]);
      setSessions(sessRes.data.sessions);
      setPartners(partRes.data.partners);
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
    socket.on('session:updated', refresh);
    return () => socket.off('session:updated', refresh);
  }, [socket, load]);

  const handleAction = async (id, action) => {
    try {
      await api.patch(`/sessions/${id}`, { action });
      const labels = {
        confirm: 'Session confirmed!',
        decline: 'Session declined.',
        cancel: 'Session cancelled.',
        complete: 'Session marked completed! Learning hours updated.',
      };
      toast.success(labels[action] || 'Session updated.');
      load();
      if (action === 'complete') refreshUser();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const upcoming = sessions.filter((s) => s.status === 'confirmed');
  const pending = sessions.filter((s) => s.status === 'pending');
  const completed = sessions.filter((s) => s.status === 'completed');
  const cancelled = sessions.filter((s) => ['cancelled', 'declined'].includes(s.status));

  const map = { upcoming, pending, completed, cancelled };
  const list = map[tab] || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
            Learning Sessions
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Schedule, confirm, and track your 1-on-1 skill exchange sessions.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          disabled={partners.length === 0}
          className="btn-primary"
          title={partners.length === 0 ? 'Accept a swap request first' : ''}
        >
          <CalendarPlus className="h-4 w-4" />
          Schedule Session
        </button>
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
                : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
            }`}
          >
            {t.label}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                tab === t.id ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-700'
              }`}
            >
              {map[t.id].length}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading sessions..." />
      ) : list.length > 0 ? (
        <div className="space-y-4">
          {list.map((s) => {
            const isOrganizer = s.organizer?._id === user?._id;
            const other = isOrganizer ? s.partner : s.organizer;
            const amTeaching = s.teacher?._id === user?._id;

            return (
              <div key={s._id} className="card p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-4">
                    <Avatar src={other?.avatar?.url} name={other?.name} size="lg" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-stone-900">{s.title}</h3>
                        <span className={amTeaching ? 'badge-teach' : 'badge-learn'}>
                          {amTeaching ? 'Teaching' : 'Learning'}: {s.skillTopic}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-stone-600">
                        Partner:{' '}
                        <Link
                          to={`/users/${other?._id}`}
                          className="font-semibold text-stone-900 hover:text-brand-700"
                        >
                          {other?.name}
                        </Link>
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-500">
                        <span className="inline-flex items-center gap-1 font-medium text-stone-700">
                          <Calendar className="h-3.5 w-3.5 text-brand-700" />
                          {formatDateTime(s.scheduledAt)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {s.durationMinutes} min
                        </span>
                        <span className="inline-flex items-center gap-1 capitalize">
                          {s.mode === 'online' ? (
                            <Video className="h-3.5 w-3.5" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5" />
                          )}
                          {s.mode}
                        </span>
                      </div>

                      {s.meetingLinkOrLocation && (
                        <div className="mt-2">
                          {s.meetingLinkOrLocation.startsWith('http') ? (
                            <a
                              href={s.meetingLinkOrLocation}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                            >
                              Join Meeting Link
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-stone-600">
                              Location: <strong>{s.meetingLinkOrLocation}</strong>
                            </span>
                          )}
                        </div>
                      )}

                      {s.notes && (
                        <p className="mt-2 rounded-xl bg-stone-50 px-3 py-2 text-xs text-stone-600">
                          {s.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    {s.status === 'pending' && !isOrganizer && (
                      <>
                        <button
                          onClick={() => handleAction(s._id, 'confirm')}
                          className="btn-primary py-2 text-xs"
                        >
                          <Check className="h-4 w-4" />
                          Confirm
                        </button>
                        <button
                          onClick={() => handleAction(s._id, 'decline')}
                          className="btn-secondary py-2 text-xs text-rose-600"
                        >
                          <X className="h-4 w-4" />
                          Decline
                        </button>
                      </>
                    )}
                    {s.status === 'confirmed' && (
                      <button
                        onClick={() => handleAction(s._id, 'complete')}
                        className="btn-primary py-2 text-xs"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Mark Completed
                      </button>
                    )}
                    {['pending', 'confirmed'].includes(s.status) && (
                      <button
                        onClick={() => handleAction(s._id, 'cancel')}
                        className="btn-ghost py-2 text-xs text-stone-500 hover:text-rose-600"
                      >
                        Cancel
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
          icon={Calendar}
          title={`No ${tab} sessions`}
          description={
            partners.length === 0
              ? 'Accept a skill exchange request first so you can schedule learning sessions.'
              : 'Schedule a 1-on-1 session with one of your active swap partners.'
          }
          action={
            partners.length > 0 ? (
              <button onClick={() => setModalOpen(true)} className="btn-primary text-xs">
                <CalendarPlus className="h-4 w-4" />
                Schedule Session
              </button>
            ) : (
              <Link to="/matches" className="btn-primary text-xs">
                Find Swap Partners
              </Link>
            )
          }
        />
      )}

      <SessionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        partners={partners}
        onSuccess={() => {
          setTab('pending');
          load();
        }}
      />
    </div>
  );
};

export default SessionsPage;

