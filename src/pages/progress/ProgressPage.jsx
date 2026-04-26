import { useState }      from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link }          from 'react-router-dom';
import { motion }        from 'framer-motion';
import {
  TrendingUp, Clock, CheckCircle,
  BookOpen, XCircle, BarChart2, Award,
} from 'lucide-react';
import { progressApi }   from '../../api';
import Card              from '../../components/ui/Card';
import Badge             from '../../components/ui/Badge';
import Button            from '../../components/ui/Button';
import ProgressBar       from '../../components/ui/ProgressBar';
import StatCard          from '../../components/ui/StatCard';
import Skeleton          from '../../components/ui/Skeleton';
import { formatRelative, formatDuration } from '../../utils/format';
import toast             from 'react-hot-toast';

const filters = ['ALL', 'IN_PROGRESS', 'COMPLETED', 'NOT_STARTED', 'DROPPED'];

export default function ProgressPage() {
  const [filter, setFilter] = useState('ALL');
  const qc = useQueryClient();

  const { data: statsData } = useQuery({
    queryKey: ['progress-stats'],
    queryFn:  () => progressApi.getStats(),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['progress', filter],
    queryFn:  () => progressApi.getAll({
      status: filter === 'ALL' ? undefined : filter,
      limit: 20,
      sortBy: 'lastAccessedAt',
    }),
  });

  const completeMutation = useMutation({
    mutationFn: (resourceId) => progressApi.complete(resourceId),
    onSuccess:  () => {
      qc.invalidateQueries(['progress']);
      qc.invalidateQueries(['progress-stats']);
      toast.success('Marked as completed! 🎉');
    },
  });

  const stopMutation = useMutation({
    mutationFn: (resourceId) => progressApi.stop(resourceId),
    onSuccess:  () => {
      qc.invalidateQueries(['progress']);
      qc.invalidateQueries(['progress-stats']);
      toast.success('Removed from tracking');
    },
  });

  const stats    = statsData?.data;
  const progress = data?.data?.progress || [];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-100">
          Learning Progress
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Track your learning journey
        </p>
      </div>

      {/* Stats row */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Tracked"  value={stats.overview.totalTracked}
            icon={<BookOpen />}    color="violet" delay={0}   />
          <StatCard title="Completed"      value={stats.overview.completed}
            icon={<CheckCircle />} color="emerald" delay={0.1} />
          <StatCard title="In Progress"    value={stats.overview.inProgress}
            icon={<TrendingUp />}  color="cyan"   delay={0.2} />
          <StatCard title="Hours Learned"  value={stats.time.totalHours}
            icon={<Clock />}       color="amber"  delay={0.3} />
        </div>
      )}

      {/* Completion rate */}
      {stats && (
        <Card padding="md">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-violet-400" />
              <span className="font-medium text-slate-200">Overall Completion Rate</span>
            </div>
            <span className="text-2xl font-bold gradient-text">
              {stats.overview.completionRate}%
            </span>
          </div>
          <ProgressBar value={stats.overview.completionRate} size="lg" animated />
          <div className="flex gap-6 mt-3 text-xs text-slate-500">
            <span>Avg Progress: {stats.time.averagePercentage}%</span>
            <span>Total Time: {stats.time.totalHours}h</span>
          </div>
        </Card>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium
              border transition-all ${filter === f
                ? 'border-violet-500/60 bg-violet-500/10 text-violet-300'
                : 'border-app-border text-slate-400 hover:border-slate-600'
            }`}
          >
            {f.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Progress list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Skeleton.Card key={i} />)}
        </div>
      ) : progress.length === 0 ? (
        <div className="text-center py-16">
          <BarChart2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No progress records</p>
          <Link to="/resources">
            <Button variant="secondary" size="sm" className="mt-4">
              Start Learning
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {progress.map((item, i) => (
            <motion.div key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card padding="md" animate={false}>
                <div className="flex items-center gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-violet-500/10
                    border border-violet-500/20 flex items-center
                    justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-violet-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <Link to={`/resources/${item.resource?.id}`}
                        className="text-sm font-semibold text-slate-200
                          hover:text-violet-300 transition-colors truncate">
                        {item.resource?.title}
                      </Link>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge variant={item.status} size="sm">
                          {item.status?.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs font-medium text-slate-400">
                          {Math.round(item.percentage)}%
                        </span>
                      </div>
                    </div>

                    <ProgressBar value={item.percentage} size="sm" animated={false} />

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex gap-4 text-xs text-slate-500">
                        <span>{formatRelative(item.lastAccessedAt)}</span>
                        {item.timeSpentMins > 0 && (
                          <span>{item.timeSpentMins} mins</span>
                        )}
                        {item.sessionCount > 0 && (
                          <span>{item.sessionCount} sessions</span>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {item.status !== 'COMPLETED' && (
                          <Button variant="success" size="xs"
                            icon={<CheckCircle className="w-3.5 h-3.5" />}
                            loading={completeMutation.isPending}
                            onClick={() => completeMutation.mutate(item.resource?.id)}
                          >
                            Complete
                          </Button>
                        )}
                        <Button variant="danger" size="xs"
                          icon={<XCircle className="w-3.5 h-3.5" />}
                          onClick={() => stopMutation.mutate(item.resource?.id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}