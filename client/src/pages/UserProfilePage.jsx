import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Clock,
  ArrowLeftRight,
  MessageSquare,
  Flag,
  Sparkles,
  ExternalLink,
  Star,
  ArrowLeft,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Avatar from '../components/Avatar';
import StarRating from '../components/StarRating';
import RequestModal from '../components/RequestModal';
import ReviewModal from '../components/ReviewModal';
import ReportModal from '../components/ReportModal';
import { LoadingSpinner } from '../components/EmptyState';
import { formatDate } from '../utils/helpers';

const UserProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const { onlineUserIds } = useSocket();

  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [match, setMatch] = useState(null);
  const [existingExchange, setExistingExchange] = useState(null);
  const [loading, setLoading] = useState(true);

  const [requestOpen, setRequestOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/users/${id}`);
      setProfile(data.user);
      setReviews(data.reviews);
      setMatch(data.match);
      setExistingExchange(data.existingExchange);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading profile..." />;
  if (!profile) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold text-stone-800">User not found</p>
        <Link to="/discover" className="btn-primary mt-4 text-xs">
          Back to Discover
        </Link>
      </div>
    );
  }

  const isMe = me && me._id === profile._id;
  const isOnline = onlineUserIds.includes(profile._id);

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(-1)} className="btn-ghost -ml-2 text-xs">
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      {/* Main Profile Card */}
      <div className="card p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar src={profile.avatar?.url} name={profile.name} size="xl" online={isOnline} />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-extrabold text-stone-900">{profile.name}</h1>
                {match?.matchType === 'mutual' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-700 px-2.5 py-0.5 text-xs font-semibold text-white">
                    <Sparkles className="h-3 w-3" />
                    {match.score}% Mutual Match
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-stone-600">
                {profile.headline || 'SkillSwap Member'}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-stone-500">
                <StarRating
                  value={profile.averageRating || 0}
                  showValue
                  count={profile.reviewCount || 0}
                />
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {profile.location}
                  </span>
                )}
                {profile.availability && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {profile.availability}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {!isMe && me && (
            <div className="flex flex-wrap items-center gap-2">
              {existingExchange?.status === 'accepted' ? (
                <Link to={`/chat?partner=${profile._id}`} className="btn-primary text-xs">
                  <MessageSquare className="h-4 w-4" />
                  Message Partner
                </Link>
              ) : existingExchange?.status === 'pending' ? (
                <Link to="/requests" className="btn-secondary text-xs">
                  Request Pending
                </Link>
              ) : (
                <button onClick={() => setRequestOpen(true)} className="btn-primary text-xs">
                  <ArrowLeftRight className="h-4 w-4" />
                  Request Swap
                </button>
              )}

              <button
                onClick={() => setReviewOpen(true)}
                className="btn-secondary text-xs"
              >
                <Star className="h-4 w-4" />
                Review
              </button>

              <button
                onClick={() =>
                  setReportTarget({
                    type: 'user',
                    id: profile._id,
                    label: profile.name,
                  })
                }
                className="btn-ghost text-xs text-stone-500 hover:text-rose-600"
                title="Report user"
              >
                <Flag className="h-4 w-4" />
              </button>
            </div>
          )}
          {isMe && (
            <Link to="/profile" className="btn-secondary text-xs">
              Edit My Profile
            </Link>
          )}
        </div>

        {/* Mutual Match Highlight */}
        {match?.matchType === 'mutual' && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-sm font-medium text-brand-900">
            <ArrowLeftRight className="h-4 w-4 shrink-0 text-brand-700" />
            <span>
              Complementary match: you can teach <strong>{match.suggestedOffer}</strong> while{' '}
              {profile.name.split(' ')[0]} teaches you <strong>{match.suggestedRequest}</strong>.
            </span>
          </div>
        )}

        {/* Bio */}
        {profile.bio && (
          <div className="mt-6 border-t border-stone-100 pt-5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-400">About</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-700">{profile.bio}</p>
          </div>
        )}

        {/* Interests & Links */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-stone-100 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-400">
              Interests:
            </span>
            {profile.interests?.length > 0 ? (
              profile.interests.map((interest) => (
                <span key={interest} className="badge-neutral">
                  {interest}
                </span>
              ))
            ) : (
              <span className="text-xs text-stone-400">None listed</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {['github', 'linkedin', 'website'].map((key) => {
              const url = profile.socialLinks?.[key];
              if (!url) return null;
              return (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold capitalize text-brand-700 hover:underline"
                >
                  {key}
                  <ExternalLink className="h-3 w-3" />
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-base font-bold text-stone-900">Skills to Teach</h2>
          <div className="mt-4 space-y-2.5">
            {profile.skillsToTeach?.length > 0 ? (
              profile.skillsToTeach.map((s) => (
                <div
                  key={s._id}
                  className="rounded-xl border border-brand-100 bg-brand-50/40 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-brand-950">{s.name}</span>
                    <span className="badge-teach">{s.level}</span>
                  </div>
                  {s.description && <p className="mt-1 text-xs text-stone-600">{s.description}</p>}
                </div>
              ))
            ) : (
              <p className="text-xs text-stone-400">No teaching skills listed yet.</p>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-base font-bold text-stone-900">Skills to Learn</h2>
          <div className="mt-4 space-y-2.5">
            {profile.skillsToLearn?.length > 0 ? (
              profile.skillsToLearn.map((s) => (
                <div
                  key={s._id}
                  className="rounded-xl border border-amber-100 bg-amber-50/40 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-amber-950">{s.name}</span>
                    <span className="badge-learn">Goal: {s.level}</span>
                  </div>
                  {s.description && <p className="mt-1 text-xs text-stone-600">{s.description}</p>}
                </div>
              ))
            ) : (
              <p className="text-xs text-stone-400">No learning goals listed yet.</p>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-stone-900">
            Reviews ({reviews.length})
          </h2>
          <StarRating value={profile.averageRating || 0} showValue count={profile.reviewCount} />
        </div>

        {reviews.length > 0 ? (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div key={rev._id} className="rounded-xl border border-stone-200/80 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={rev.reviewer?.avatar?.url} name={rev.reviewer?.name} size="sm" />
                    <div>
                      <p className="text-sm font-bold text-stone-900">{rev.reviewer?.name}</p>
                      <p className="text-[11px] text-stone-400">
                        {rev.skillExchanged} • {formatDate(rev.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StarRating value={rev.rating} />
                    {me && me._id !== rev.reviewer?._id && (
                      <button
                        onClick={() =>
                          setReportTarget({
                            type: 'review',
                            id: rev._id,
                            reportedUserId: rev.reviewer?._id,
                            label: `Review by ${rev.reviewer?.name}`,
                          })
                        }
                        className="text-stone-300 hover:text-rose-500"
                        title="Report review"
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 py-6 text-center text-sm text-stone-500">
            No reviews yet. Be the first to swap skills with {profile.name.split(' ')[0]}!
          </p>
        )}
      </div>

      <RequestModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        targetUser={profile}
        suggestedMatch={match}
        onSuccess={(ex) => setExistingExchange(ex)}
      />

      <ReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        reviewee={profile}
        exchangeId={existingExchange?._id}
        defaultSkill={match?.suggestedRequest}
        onSuccess={() => load()}
      />

      <ReportModal
        open={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType={reportTarget?.type || 'user'}
        targetId={reportTarget?.id || profile._id}
        reportedUserId={reportTarget?.reportedUserId || profile._id}
        targetLabel={reportTarget?.label}
      />
    </div>
  );
};

export default UserProfilePage;

