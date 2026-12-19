import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeftRight, BookOpen } from 'lucide-react';
import api from '../api/client';
import { useSocket } from '../context/SocketContext';
import UserCard from '../components/UserCard';
import RequestModal from '../components/RequestModal';
import EmptyState, { LoadingSpinner } from '../components/EmptyState';

const TABS = [
  { id: 'all', label: 'All Matches' },
  { id: 'mutual', label: 'Mutual Swaps' },
  { id: 'they_teach_you', label: 'Can Teach Me' },
  { id: 'you_teach_them', label: 'I Can Teach' },
];

const MatchesPage = () => {
  const { onlineUserIds } = useSocket();
  const [filter, setFilter] = useState('all');
  const [matches, setMatches] = useState([]);
  const [needsSkills, setNeedsSkills] = useState(false);
  const [loading, setLoading] = useState(true);
  const [requestTarget, setRequestTarget] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/users/matches', { params: { filter } });
        setMatches(data.matches);
        setNeedsSkills(data.needsSkills);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-stone-900">
            <Sparkles className="h-6 w-6 text-brand-600" />
            Smart Matches
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Ranked automatically by complementary skills, shared interests, and partner ratings.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1 rounded-xl border border-stone-200 bg-white p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {needsSkills && (
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-amber-700" />
            <p className="text-sm text-amber-900">
              Add skills to both your <strong>Teach</strong> and <strong>Learn</strong> lists to
              unlock mutual swaps!
            </p>
          </div>
          <Link to="/profile" className="btn-secondary shrink-0 text-xs">
            Update Skills
          </Link>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Finding your best complementary matches..." />
      ) : matches.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map((m) => (
            <UserCard
              key={m.user._id}
              user={m.user}
              match={m}
              online={onlineUserIds.includes(m.user._id)}
              onRequest={(target, match) => setRequestTarget({ target, match })}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={ArrowLeftRight}
          title="No matches found in this category yet"
          description="Try switching to 'All Matches' or adding a few more skills you want to learn or teach."
          action={
            <Link to="/discover" className="btn-primary text-xs">
              Browse All Users
            </Link>
          }
        />
      )}

      <RequestModal
        open={Boolean(requestTarget)}
        onClose={() => setRequestTarget(null)}
        targetUser={requestTarget?.target}
        suggestedMatch={requestTarget?.match}
      />
    </div>
  );
};

export default MatchesPage;

