import { useState }   from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, ToggleLeft, ToggleRight, BookOpen } from 'lucide-react';
import Badge    from '../../components/ui/Badge';
import Button   from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import { formatCurrency, formatDate } from '../../utils/format';
import toast    from 'react-hot-toast';
import client   from '../../api/client';

export default function AdminResources() {
  const [search, setSearch] = useState('');
  const [page,   setPage]   = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-resources', search, page],
    queryFn:  () => client.get('/admin/resources', {
      params: { search: search || undefined, page, limit: 15 }
    }),
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => client.patch(`/admin/resources/${id}/toggle`),
    onSuccess:  () => { qc.invalidateQueries(['admin-resources']); toast.success('Resource updated'); },
  });

  const resources  = data?.data?.resources  || [];
  const pagination = data?.data?.pagination || {};

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-100">
        Resource Management
      </h1>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input type="text" placeholder="Search resources..."
          value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-full bg-app-surface border border-app-border
            rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-300
            placeholder:text-slate-500 focus:outline-none
            focus:ring-2 focus:ring-violet-500/40"
        />
      </div>

      <div className="glass-card rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-app-border">
            <tr>
              {['Resource', 'Type', 'Price', 'Enrolled', 'Status', 'Actions'].map((h) => (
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
                  {[...Array(6)].map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <Skeleton className="h-4 w-full" />
                    </td>
                  ))}
                </tr>
              ))
            ) : resources.map((r) => (
              <tr key={r.id} className="hover:bg-app-hover transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-violet-500/10
                      flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4 text-violet-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200 line-clamp-1">
                        {r.title}
                      </p>
                      {r.isExternal && (
                        <p className="text-xs text-slate-500">{r.externalPlatform}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="default" size="sm">
                    {r.type?.replace(/_/g, ' ')}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-sm text-slate-300">
                  {Number(r.price) === 0 ? (
                    <span className="text-emerald-400 font-medium">FREE</span>
                  ) : formatCurrency(r.price)}
                </td>
                <td className="px-4 py-3 text-sm text-slate-400">
                  {r.enrolledCount}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={r.isAvailable ? 'success' : 'danger'} size="sm" dot>
                    {r.isAvailable ? 'Available' : 'Unavailable'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <Button variant="secondary" size="xs"
                    icon={r.isAvailable
                      ? <ToggleRight className="w-4 h-4 text-emerald-400" />
                      : <ToggleLeft  className="w-4 h-4 text-slate-500" />
                    }
                    loading={toggleMutation.isPending}
                    onClick={() => toggleMutation.mutate(r.id)}
                  >
                    {r.isAvailable ? 'Disable' : 'Enable'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3
            border-t border-app-border">
            <span className="text-xs text-slate-500">
              {pagination.total} resources · Page {page} of {pagination.totalPages}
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