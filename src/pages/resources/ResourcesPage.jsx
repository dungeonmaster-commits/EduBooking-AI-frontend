import { useState }        from 'react';
import { useQuery }        from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { motion }          from 'framer-motion';
import {
    Search, Filter, BookOpen, Monitor,
    Cpu, Users, Play, ExternalLink,
    Star, Clock, ChevronDown, X,
  } from 'lucide-react';

import { resourcesApi }  from '../../api';
import Card              from '../../components/ui/Card';
import Badge             from '../../components/ui/Badge';
import Button            from '../../components/ui/Button';
import Skeleton          from '../../components/ui/Skeleton';
import { formatCurrency, formatDuration } from '../../utils/format';

// ── Resource type icons ───────────────────────────────────────────────────────
const typeIcons = {
  COURSE:           { icon: BookOpen,  color: 'text-violet-400', bg: 'bg-violet-500/10' },
  LAB:              { icon: Cpu,       color: 'text-cyan-400',   bg: 'bg-cyan-500/10'   },
  HARDWARE:         { icon: Monitor,   color: 'text-amber-400',  bg: 'bg-amber-500/10'  },
  SEMINAR_HALL:     { icon: Users,     color: 'text-emerald-400',bg: 'bg-emerald-500/10'},
  YOUTUBE_VIDEO:    { icon: Play, color: 'text-rose-400',   bg: 'bg-rose-500/10' },
  YOUTUBE_PLAYLIST: { icon: Play, color: 'text-rose-400',   bg: 'bg-rose-500/10' },
  UDEMY_COURSE:     { icon: BookOpen,  color: 'text-orange-400', bg: 'bg-orange-500/10' },
  COURSERA_COURSE:  { icon: BookOpen,  color: 'text-blue-400',   bg: 'bg-blue-500/10'   },
  STUDY_MATERIAL:   { icon: BookOpen,  color: 'text-slate-400',  bg: 'bg-slate-500/10'  },
};

const types    = ['ALL', 'COURSE', 'LAB', 'HARDWARE', 'SEMINAR_HALL', 'YOUTUBE_VIDEO', 'YOUTUBE_PLAYLIST', 'UDEMY_COURSE', 'COURSERA_COURSE'];
const levels   = ['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
const sortOpts = [
  { label: 'Newest',      value: 'createdAt'    },
  { label: 'Top Rated',   value: 'rating'       },
  { label: 'Most Popular',value: 'enrolledCount'},
  { label: 'Price',       value: 'price'        },
];

export default function ResourcesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters]   = useState(false);

  // Filters from URL params
  const search  = searchParams.get('search')  || '';
  const type    = searchParams.get('type')    || '';
  const level   = searchParams.get('level')   || '';
  const sortBy  = searchParams.get('sortBy')  || 'createdAt';
  const page    = parseInt(searchParams.get('page') || '1');

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.set('page', '1');
    setSearchParams(p);
  };

  const { data, isLoading } = useQuery({
    queryKey: ['resources', search, type, level, sortBy, page],
    queryFn:  () => resourcesApi.getAll({
      search:          search  || undefined,
      type:            type    || undefined,
      difficultyLevel: level   || undefined,
      sortBy,
      page,
      limit: 12,
    }),
    keepPreviousData: true,
  });

  const resources  = data?.data?.resources   || [];
  const pagination = data?.data?.pagination  || {};
  const hasFilters = !!(search || type || level);

  return (
    <div className="space-y-6">

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">
            Resources
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {pagination.total
              ? `${pagination.total} resources available`
              : 'Discover courses, labs, and more'}
          </p>
        </div>
      </div>

      {/* ── Search + Filter bar ──────────────────────────────────── */}
      <div className="flex gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            defaultValue={search}
            placeholder="Search resources..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') setParam('search', e.target.value);
            }}
            className="w-full bg-app-surface border border-app-border
              rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-300
              placeholder:text-slate-500 focus:outline-none
              focus:ring-2 focus:ring-violet-500/40 transition-all"
          />
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setParam('sortBy', e.target.value)}
            className="appearance-none bg-app-surface border border-app-border
              rounded-xl px-4 py-2.5 pr-8 text-sm text-slate-300
              focus:outline-none focus:ring-2 focus:ring-violet-500/40
              cursor-pointer"
          >
            {sortOpts.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
        </div>

        {/* Filter toggle */}
        <Button
          variant={showFilters ? 'primary' : 'secondary'}
          icon={<Filter className="w-4 h-4" />}
          onClick={() => setShowFilters(!showFilters)}
        >
          Filters {hasFilters && '•'}
        </Button>
      </div>

      {/* ── Filter panel ────────────────────────────────────────── */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{    opacity: 0, height: 0 }}
          className="glass-card rounded-2xl p-5 space-y-4"
        >
          {/* Type filter */}
          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">Type</p>
            <div className="flex flex-wrap gap-2">
              {types.map((t) => (
                <button
                  key={t}
                  onClick={() => setParam('type', t === 'ALL' ? '' : t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium
                    border transition-all ${
                    (t === 'ALL' ? !type : type === t)
                      ? 'border-violet-500/60 bg-violet-500/10 text-violet-300'
                      : 'border-app-border text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {t.replace(/_/g, ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Level filter */}
          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">Difficulty</p>
            <div className="flex gap-2">
              {levels.map((l) => (
                <button
                  key={l}
                  onClick={() => setParam('level', l === 'ALL' ? '' : l)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium
                    border transition-all ${
                    (l === 'ALL' ? !level : level === l)
                      ? 'border-cyan-500/60 bg-cyan-500/10 text-cyan-300'
                      : 'border-app-border text-slate-400 hover:border-slate-600'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Clear filters */}
          {hasFilters && (
            <button
              onClick={() => setSearchParams({})}
              className="flex items-center gap-1.5 text-xs text-rose-400
                hover:text-rose-300 transition-colors"
            >
              <X className="w-3.5 h-3.5" /> Clear all filters
            </button>
          )}
        </motion.div>
      )}

      {/* ── Resource grid ────────────────────────────────────────── */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton.Card key={i} />)}
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No resources found</p>
          <p className="text-slate-500 text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((resource, i) => (
            <ResourceCard key={resource.id} resource={resource} delay={i * 0.04} />
          ))}
        </div>
      )}

      {/* ── Pagination ───────────────────────────────────────────── */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="secondary" size="sm"
            disabled={!pagination.hasPrev}
            onClick={() => setParam('page', String(page - 1))}
          >
            Previous
          </Button>
          <span className="px-4 py-2 text-sm text-slate-400">
            {page} / {pagination.totalPages}
          </span>
          <Button
            variant="secondary" size="sm"
            disabled={!pagination.hasNext}
            onClick={() => setParam('page', String(page + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

// ── Resource Card ─────────────────────────────────────────────────────────────
const ResourceCard = ({ resource, delay }) => {
  const typeInfo = typeIcons[resource.type] || typeIcons.COURSE;
  const Icon     = typeInfo.icon;
  const isFree   = Number(resource.price) === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Link to={`/resources/${resource.id}`}>
        <Card hover animate={false} padding="none"
          className="overflow-hidden h-full flex flex-col"
        >
          {/* Thumbnail */}
          <div className="relative h-36 bg-gradient-to-br from-app-surface to-app-card">
            {resource.thumbnailUrl ? (
              <img
                src={resource.thumbnailUrl}
                alt={resource.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className={`w-14 h-14 rounded-2xl ${typeInfo.bg}
                  flex items-center justify-center`}>
                  <Icon className={`w-7 h-7 ${typeInfo.color}`} />
                </div>
              </div>
            )}

            {/* Price badge */}
            <div className="absolute top-3 right-3">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                isFree
                  ? 'bg-emerald-500/90 text-white'
                  : 'bg-app-bg/90 text-slate-200 border border-app-border'
              }`}>
                {isFree ? 'FREE' : formatCurrency(resource.price)}
              </span>
            </div>

            {/* External badge */}
            {resource.isExternal && (
              <div className="absolute top-3 left-3">
                <span className="flex items-center gap-1 px-2 py-1
                  rounded-lg bg-app-bg/90 border border-app-border
                  text-xs text-slate-400">
                  <ExternalLink className="w-3 h-3" />
                  {resource.externalPlatform}
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col flex-1">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="text-sm font-semibold text-slate-200 line-clamp-2 flex-1">
                {resource.title}
              </h3>
            </div>

            {resource.description && (
              <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                {resource.description}
              </p>
            )}

            {/* Tags */}
            {resource.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {resource.tags.slice(0, 3).map((tag) => (
                  <span key={tag}
                    className="px-2 py-0.5 rounded-md bg-app-surface
                      text-xs text-slate-500 border border-app-border">
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-auto pt-3
              border-t border-app-border">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                {resource.rating && (
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    {resource.rating.toFixed(1)}
                  </span>
                )}
                {resource.duration && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDuration(resource.duration)}
                  </span>
                )}
              </div>
              <Badge variant={resource.difficultyLevel} size="sm">
                {resource.difficultyLevel}
              </Badge>
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
};