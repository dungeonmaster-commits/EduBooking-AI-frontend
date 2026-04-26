import { useQuery }    from '@tanstack/react-query';
import { Link }        from 'react-router-dom';
import { motion }      from 'framer-motion';
import {
  Users, BookOpen, Calendar,
  TrendingUp, ArrowRight,
  UserCheck, AlertCircle,
} from 'lucide-react';
import Card        from '../../components/ui/Card';
import StatCard    from '../../components/ui/StatCard';
import Badge       from '../../components/ui/Badge';
import Skeleton    from '../../components/ui/Skeleton';
import Avatar      from '../../components/ui/Avatar';
import { formatRelative } from '../../utils/format';
import client      from '../../api/client';

export default function AdminDashboard() {
  const { data: statsData, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn:  () => client.get('/admin/stats'),
  });

  const { data: reportData } = useQuery({
    queryKey: ['admin-report'],
    queryFn:  () => client.get('/admin/reports/activity'),
  });

  const stats  = statsData?.data;
  const report = reportData?.data;

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-display font-bold text-slate-100">
          Admin Dashboard
        </h1>
        <p className="text-slate-400 text-sm mt-1">Platform overview</p>
      </div>

      {/* Stats */}
      {isLoading ? (
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton.Stat key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Users"
            value={stats?.users?.total || 0}
            icon={<Users />} color="violet" delay={0}
            trend={{ value: stats?.users?.newThisMonth, label: 'new this month' }}
            trendUp={true}
          />
          <StatCard title="Resources"
            value={stats?.resources?.total || 0}
            icon={<BookOpen />} color="cyan" delay={0.1}
          />
          <StatCard title="Total Bookings"
            value={stats?.bookings?.total || 0}
            icon={<Calendar />} color="amber" delay={0.2}
            trend={{ value: stats?.bookings?.newThisMonth, label: 'this month' }}
            trendUp={true}
          />
          <StatCard title="Completion Rate"
            value={`${stats?.progress?.completionRate || 0}%`}
            icon={<TrendingUp />} color="emerald" delay={0.3}
          />
        </div>
      )}

      {/* Detail grid */}
      <div className="grid grid-cols-3 gap-6">

        {/* Users by role */}
        <Card padding="md">
          <Card.Header>
            <div className="flex items-center justify-between">
              <Card.Title>Users by Role</Card.Title>
              <Link to="/admin/users"
                className="text-xs text-violet-400 hover:text-violet-300
                  flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </Card.Header>
          <div className="space-y-3">
            {[
              { role: 'STUDENT',    color: 'bg-slate-500',   count: stats?.users?.byRole?.STUDENT    || 0 },
              { role: 'INSTRUCTOR', color: 'bg-cyan-500',    count: stats?.users?.byRole?.INSTRUCTOR || 0 },
              { role: 'ADMIN',      color: 'bg-violet-500',  count: stats?.users?.byRole?.ADMIN      || 0 },
            ].map(({ role, color, count }) => (
              <div key={role} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                  <span className="text-sm text-slate-400">{role}</span>
                </div>
                <span className="text-sm font-medium text-slate-200">{count}</span>
              </div>
            ))}
            <div className="pt-2 border-t border-app-border flex justify-between text-xs text-slate-500">
              <span>Active: {stats?.users?.active}</span>
              <span>Inactive: {stats?.users?.inactive}</span>
            </div>
          </div>
        </Card>

        {/* Bookings by status */}
        <Card padding="md">
          <Card.Header>
            <div className="flex items-center justify-between">
              <Card.Title>Bookings Status</Card.Title>
              <Link to="/admin/bookings"
                className="text-xs text-violet-400 hover:text-violet-300
                  flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </Card.Header>
          <div className="space-y-2">
            {['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((s) => (
              <div key={s} className="flex items-center justify-between">
                <Badge variant={s} size="sm" dot>{s}</Badge>
                <span className="text-sm font-medium text-slate-200">
                  {stats?.bookings?.byStatus?.[s] || 0}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Community stats */}
        <Card padding="md">
          <Card.Header><Card.Title>Community</Card.Title></Card.Header>
          <div className="space-y-4">
            <div className="text-center p-4 rounded-xl bg-app-surface">
              <p className="text-3xl font-bold gradient-text">
                {stats?.community?.totalPosts || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Total Posts</p>
            </div>
            <div className="text-center p-4 rounded-xl bg-app-surface">
              <p className="text-3xl font-bold text-cyan-400">
                {stats?.community?.totalComments || 0}
              </p>
              <p className="text-xs text-slate-500 mt-1">Total Comments</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent users + top resources */}
      <div className="grid grid-cols-2 gap-6">

        {/* Recent users */}
        <Card padding="md">
          <Card.Header>
            <div className="flex items-center justify-between">
              <Card.Title>Recent Users</Card.Title>
              <Link to="/admin/users"
                className="text-xs text-violet-400 hover:text-violet-300">
                View all →
              </Link>
            </div>
          </Card.Header>
          <div className="space-y-3">
            {report?.recentUsers?.slice(0, 5).map((u) => (
              <div key={u.id} className="flex items-center gap-3">
                <Avatar
                  name={`${u.profile?.firstName} ${u.profile?.lastName}`}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-300 truncate">
                    {u.profile?.firstName} {u.profile?.lastName}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatRelative(u.createdAt)}
                  </p>
                </div>
                <Badge variant={u.role} size="sm">{u.role}</Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Top resources */}
        <Card padding="md">
          <Card.Header>
            <div className="flex items-center justify-between">
              <Card.Title>Top Resources</Card.Title>
              <Link to="/admin/resources"
                className="text-xs text-violet-400 hover:text-violet-300">
                View all →
              </Link>
            </div>
          </Card.Header>
          <div className="space-y-3">
            {report?.topResources?.map((r, i) => (
              <div key={r.id} className="flex items-center gap-3">
                <span className="text-lg font-bold text-slate-600 w-6">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-300 truncate">
                    {r.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {r.enrolledCount} enrolled
                  </p>
                </div>
                <Badge variant={r.type} size="sm">
                  {r.type?.replace(/_/g, ' ')}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}