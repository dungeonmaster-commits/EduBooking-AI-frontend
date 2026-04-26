import { useQuery }        from '@tanstack/react-query';
import { motion }          from 'framer-motion';
import { Link }            from 'react-router-dom';
import {
  BookOpen, Calendar, TrendingUp,
  Users, ArrowRight, Clock, Star,
} from 'lucide-react';
import { progressApi }   from '../../api';
import { authApi }       from '../../api';
import { useAuthStore }  from '../../store/auth.store';
import StatCard          from '../../components/ui/StatCard';
import Card              from '../../components/ui/Card';
import Badge             from '../../components/ui/Badge';
import ProgressBar       from '../../components/ui/ProgressBar';
import Skeleton          from '../../components/ui/Skeleton';
import Avatar            from '../../components/ui/Avatar';
import { formatRelative, formatDuration } from '../../utils/format';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const firstName = user?.profile?.firstName || 'there';

  // Fetch learning stats
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['progress-stats'],
    queryFn:  () => progressApi.getStats(),
  });

  // Fetch recent progress
  const { data: progressData, isLoading: progressLoading } = useQuery({
    queryKey: ['my-progress'],
    queryFn:  () => progressApi.getAll({ limit: 5, sortBy: 'lastAccessedAt' }),
  });

  const stats    = statsData?.data;
  const progress = progressData?.data?.progress || [];

  return (
    <div className="space-y-6">

      {/* ── Header ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">
            Good {getTimeOfDay()}, {firstName} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Here's your learning overview for today
          </p>
        </div>
        <Link
          to="/resources"
          className="flex items-center gap-2 px-4 py-2 rounded-xl
            bg-violet-600/20 border border-violet-600/30
            text-violet-300 text-sm font-medium
            hover:bg-violet-600/30 transition-all"
        >
          Browse Resources <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>

      {/* ── Stat cards ──────────────────────────────────────────── */}
      {statsLoading ? (
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton.Stat key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Resources"
            value={stats?.overview?.totalTracked || 0}
            icon={<BookOpen />}
            color="violet"
            delay={0}
          />
          <StatCard
            title="Completed"
            value={stats?.overview?.completed || 0}
            icon={<TrendingUp />}
            color="emerald"
            delay={0.1}
          />
          <StatCard
            title="In Progress"
            value={stats?.overview?.inProgress || 0}
            icon={<Clock />}
            color="cyan"
            delay={0.2}
          />
          <StatCard
            title="Hours Learned"
            value={stats?.time?.totalHours || 0}
            icon={<Star />}
            color="amber"
            delay={0.3}
          />
        </div>
      )}

      {/* ── Main content ────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-6">

        {/* Recent Progress — 2/3 width */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-200">
              Continue Learning
            </h2>
            <Link
              to="/progress"
              className="text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              View all →
            </Link>
          </div>

          {progressLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => <Skeleton.Card key={i} />)}
            </div>
          ) : progress.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-3">
              {progress.map((item, i) => (
                <ProgressCard key={item.id} item={item} delay={i * 0.05} />
              ))}
            </div>
          )}
        </div>

        {/* Quick stats sidebar — 1/3 width */}
        <div className="space-y-4">

          {/* Completion rate */}
          <Card padding="md">
            <Card.Header>
              <Card.Title className="text-base">Completion Rate</Card.Title>
            </Card.Header>
            <div className="space-y-4">
              <div className="text-center">
                <span className="text-4xl font-bold gradient-text">
                  {stats?.overview?.completionRate || 0}%
                </span>
              </div>
              <ProgressBar
                value={stats?.overview?.completionRate || 0}
                variant="violet"
                size="lg"
                animated
              />
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2 rounded-lg bg-app-surface">
                  <p className="text-lg font-bold text-emerald-400">
                    {stats?.overview?.completed || 0}
                  </p>
                  <p className="text-xs text-slate-500">Completed</p>
                </div>
                <div className="p-2 rounded-lg bg-app-surface">
                  <p className="text-lg font-bold text-violet-400">
                    {stats?.overview?.inProgress || 0}
                  </p>
                  <p className="text-xs text-slate-500">In Progress</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Quick links */}
          <Card padding="md">
            <Card.Header>
              <Card.Title className="text-base">Quick Actions</Card.Title>
            </Card.Header>
            <div className="space-y-2">
              {[
                { to: '/resources', icon: BookOpen,  label: 'Browse Resources',  color: 'text-violet-400' },
                { to: '/bookings',  icon: Calendar,  label: 'My Bookings',       color: 'text-cyan-400'   },
                { to: '/community', icon: Users,     label: 'Community Feed',    color: 'text-emerald-400'},
                { to: '/progress',  icon: TrendingUp,label: 'Learning Progress', color: 'text-amber-400'  },
              ].map(({ to, icon: Icon, label, color }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-3 p-2.5 rounded-xl
                    hover:bg-app-hover transition-colors group"
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                  <span className="text-sm text-slate-400 group-hover:text-slate-200 transition-colors">
                    {label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 ml-auto
                    group-hover:text-slate-400 transition-colors" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ── Sub components ────────────────────────────────────────────────────────────

const ProgressCard = ({ item, delay }) => (
  <motion.div
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay }}
  >
    <Link to={`/resources/${item.resource?.id}`}>
      <Card hover padding="md" animate={false}
        className="flex items-center gap-4"
      >
        {/* Thumbnail */}
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br
          from-violet-600/20 to-cyan-600/20 border border-app-border
          flex items-center justify-center shrink-0"
        >
          <BookOpen className="w-5 h-5 text-violet-400" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-200 truncate">
              {item.resource?.title}
            </p>
            <Badge variant={item.status} size="sm">
              {item.status?.replace('_', ' ')}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {formatRelative(item.lastAccessedAt)}
            {item.resource?.duration && ` · ${formatDuration(item.resource.duration)}`}
          </p>
          <ProgressBar
            value={item.percentage}
            size="sm"
            className="mt-2"
          />
        </div>

        <span className="text-xs font-medium text-slate-400 shrink-0">
          {Math.round(item.percentage)}%
        </span>
      </Card>
    </Link>
  </motion.div>
);

const EmptyState = () => (
  <Card padding="lg" className="text-center">
    <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
    <p className="text-slate-400 font-medium">No resources yet</p>
    <p className="text-slate-500 text-sm mt-1">
      Browse resources and start learning
    </p>
    <Link
      to="/resources"
      className="inline-flex items-center gap-2 mt-4 px-4 py-2
        rounded-xl bg-violet-600/20 border border-violet-600/30
        text-violet-300 text-sm hover:bg-violet-600/30 transition-all"
    >
      Browse Resources <ArrowRight className="w-4 h-4" />
    </Link>
  </Card>
);

// Helper
const getTimeOfDay = () => {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
};