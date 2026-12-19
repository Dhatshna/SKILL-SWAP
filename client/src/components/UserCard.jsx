import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowLeftRight, Sparkles } from 'lucide-react';
import Avatar from './Avatar';
import StarRating from './StarRating';

const UserCard = ({ user, match, onRequest, online = false }) => {
  const isMutual = match?.matchType === 'mutual';

  return (
    <div
      className={`card group flex flex-col justify-between p-5 transition-all hover:-translate-y-0.5 hover:shadow-card ${
        isMutual ? 'ring-1 ring-brand-500/25' : ''
      }`}
    >
      <div>
        {/* Match Banner */}
        {match && match.score > 0 && (
          <div className="mb-3 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isMutual
                  ? 'bg-brand-700 text-white'
                  : 'bg-brand-50 text-brand-800 border border-brand-200'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {isMutual
                ? 'Mutual Match'
                : match.matchType === 'they_teach_you'
                ? 'Can teach you'
                : match.matchType === 'you_teach_them'
                ? 'Wants your skill'
                : 'Shared interests'}
            </span>
            <span className="text-xs font-bold text-stone-700">{match.score}% match</span>
          </div>
        )}

        {/* Header */}
        <div className="flex items-start gap-3.5">
          <Avatar src={user.avatar?.url} name={user.name} size="lg" online={online} />
          <div className="min-w-0 flex-1">
            <Link
              to={`/users/${user._id}`}
              className="block truncate text-base font-bold text-stone-900 transition-colors group-hover:text-brand-700"
            >
              {user.name}
            </Link>
            <p className="mt-0.5 line-clamp-2 text-xs text-stone-500">
              {user.headline || 'Ready to exchange skills on SkillSwap'}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
              <StarRating
                value={user.averageRating || 0}
                showValue
                count={user.reviewCount || 0}
              />
              {user.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {user.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Skills */}
        <div className="mt-4 space-y-2.5">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Teaches
            </p>
            <div className="flex flex-wrap gap-1.5">
              {user.skillsToTeach?.length > 0 ? (
                user.skillsToTeach.slice(0, 4).map((skill) => (
                  <span key={skill._id || skill.name} className="badge-teach">
                    {skill.name}
                  </span>
                ))
              ) : (
                <span className="text-xs italic text-stone-400">None listed yet</span>
              )}
            </div>
          </div>

          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Wants to learn
            </p>
            <div className="flex flex-wrap gap-1.5">
              {user.skillsToLearn?.length > 0 ? (
                user.skillsToLearn.slice(0, 4).map((skill) => (
                  <span key={skill._id || skill.name} className="badge-learn">
                    {skill.name}
                  </span>
                ))
              ) : (
                <span className="text-xs italic text-stone-400">None listed yet</span>
              )}
            </div>
          </div>
        </div>

        {/* Mutual swap explanation */}
        {isMutual && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand-50/70 px-3 py-2 text-xs font-medium text-brand-900">
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-brand-700" />
            <span className="truncate">
              You teach <strong>{match.suggestedOffer}</strong> ↔ They teach{' '}
              <strong>{match.suggestedRequest}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mt-5 flex items-center gap-2 border-t border-stone-100 pt-4">
        <Link to={`/users/${user._id}`} className="btn-secondary flex-1 py-2 text-xs">
          View Profile
        </Link>
        {onRequest && (
          <button
            onClick={() => onRequest(user, match)}
            className="btn-primary flex-1 py-2 text-xs"
          >
            Request Swap
          </button>
        )}
      </div>
    </div>
  );
};

export default UserCard;

