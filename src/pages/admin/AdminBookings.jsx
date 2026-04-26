import { useState }   from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle, XCircle } from 'lucide-react';
import Badge    from '../../components/ui/Badge';
import Button   from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import { formatDateTime } from '../../utils/format';
import toast    from 'react-hot-toast';
import client   from '../../api/client';

export default function AdminBookings() {
  const [status, setStatus] = useState('');
  const [page,   setPage]   = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings', status, page],
    queryFn:  () => client.get('/admin/bookings', {
      params: { status: status || undefined, page, limit: 15 }
    }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) =>
      client.patch(`/admin/bookings/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries(['admin-bookings']);
      toast.success('Booking updated');
    },
  });

  const bookings   = data?.data?.bookings   || [];
  const pagination = data?.data?.pagination || {};

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-100">
        Booking Management
      </h1>

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap">
        {['', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'].map((s) => (
          <button key={s} onClick={() => { setStatus(s); setPage(1); }}
            className={`px-3 py-2 rounded-xl text-sm border transition-all ${
              status === s
                ? 'border-violet-500/60 bg-violet-500/10 text-violet-300'
                : 'border-app-border text-slate-400 hover:border-slate-600'
            }`}
          >
            {s || 'ALL'}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-app-border">
            <tr>
              {['Student', 'Resource', 'Time', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs
                  font-medium text-slate-500 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-app-border">
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  {[...Array(5)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : bookings.map((b) => (
              <tr key={b.id} className="hover:bg-app-hover transition-colors">
                <td className="px-4 py-3">
                  <p className="text-sm font-medium text-slate-200">
                    {b.user?.profile?.firstName} {b.user?.profile?.lastName}
                  </p>
                  <p className="text-xs text-slate-500">{b.user?.email}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-slate-300 line-clamp-1">
                    {b.resource?.title}
                  </p>
                  <Badge variant={b.resource?.type} size="sm" className="mt-1">
                    {b.resource?.type?.replace(/_/g, ' ')}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  <p>{formatDateTime(b.startTime)}</p>
                  <p>{formatDateTime(b.endTime)}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={b.status} dot>{b.status}</Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {b.status === 'PENDING' && (
                      <Button variant="success" size="xs"
                        icon={<CheckCircle className="w-3.5 h-3.5" />}
                        loading={statusMutation.isPending}
                        onClick={() => statusMutation.mutate({ id: b.id, status: 'CONFIRMED' })}
                      >
                        Confirm
                      </Button>
                    )}
                    {['PENDING', 'CONFIRMED'].includes(b.status) && (
                      <Button variant="danger" size="xs"
                        icon={<XCircle className="w-3.5 h-3.5" />}
                        onClick={() => statusMutation.mutate({ id: b.id, status: 'CANCELLED' })}
                      >
                        Cancel
                      </Button>
                    )}
                    {b.status === 'CONFIRMED' && (
                      <Button variant="secondary" size="xs"
                        icon={<Calendar className="w-3.5 h-3.5" />}
                        onClick={() => statusMutation.mutate({ id: b.id, status: 'COMPLETED' })}
                      >
                        Complete
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3
            border-t border-app-border">
            <span className="text-xs text-slate-500">
              {pagination.total} bookings · Page {page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="xs"
                disabled={!pagination.hasPrev}
                onClick={() => setPage(page - 1)}>Previous</Button>
              <Button variant="ghost" size="xs"
                disabled={!pagination.hasNext}
                onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}