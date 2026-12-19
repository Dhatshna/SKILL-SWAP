import React, { useState, useEffect, useCallback } from 'react';
import { Search, SlidersHorizontal, Compass, X } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import UserCard from '../components/UserCard';
import RequestModal from '../components/RequestModal';
import EmptyState, { LoadingSpinner } from '../components/EmptyState';
import { SKILL_CATEGORIES, PROFICIENCY_LEVELS } from '../utils/helpers';

const DiscoverPage = () => {
  const { user } = useAuth();
  const { onlineUserIds } = useSocket();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const [query, setQuery] = useState('');
  const [skillType, setSkillType] = useState('all');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);

  const [requestTarget, setRequestTarget] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/users/discover', {
        params: {
          q: query,
          skillType,
          category,
          level,
          minRating,
          sort,
          page,
          limit: 12,
        },
      });
      setUsers(data.users);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [query, skillType, category, level, minRating, sort, page]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 250);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const clearFilters = () => {
    setQuery('');
    setSkillType('all');
    setCategory('');
    setLevel('');
    setMinRating(0);
    setSort('rating');
    setPage(1);
  };

  const hasActiveFilters = query || category || level || minRating > 0 || skillType !== 'all';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-stone-900">
          Discover Learners & Mentors
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Search and filter the SkillSwap community by skill, category, proficiency, or rating.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="card p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              className="input pl-10"
              placeholder="Search skills (e.g. Java, UI/UX Design, Python), names, or interests..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              className="input w-auto"
              value={skillType}
              onChange={(e) => {
                setSkillType(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Skills</option>
              <option value="teach">Offers to Teach</option>
              <option value="learn">Wants to Learn</option>
            </select>

            <select
              className="input w-auto"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Categories</option>
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="input w-auto"
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any Level</option>
              {PROFICIENCY_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>

            <select
              className="input w-auto"
              value={minRating}
              onChange={(e) => {
                setMinRating(Number(e.target.value));
                setPage(1);
              }}
            >
              <option value={0}>Any Rating</option>
              <option value={4}>4+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
            </select>

            <select
              className="input w-auto"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="rating">Top Rated</option>
              <option value="active">Most Active</option>
              <option value="newest">Newest</option>
            </select>

            {hasActiveFilters && (
              <button onClick={clearFilters} className="btn-ghost text-xs text-rose-600">
                <X className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Showing <strong>{users.length}</strong> of <strong>{pagination.total}</strong> members
          </span>
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <LoadingSpinner label="Searching SkillSwap community..." />
      ) : users.length > 0 ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {users.map((u) => (
              <UserCard
                key={u._id}
                user={u}
                match={u.match}
                online={onlineUserIds.includes(u._id)}
                onRequest={user ? (target, match) => setRequestTarget({ target, match }) : null}
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                className="btn-secondary py-1.5 text-xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="px-3 text-xs font-medium text-stone-600">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                className="btn-secondary py-1.5 text-xs"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={Compass}
          title="No matching members found"
          description="Try broadening your search keywords or clearing a filter to explore more learners and teachers."
          action={
            <button onClick={clearFilters} className="btn-primary text-xs">
              Clear Filters
            </button>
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

export default DiscoverPage;

