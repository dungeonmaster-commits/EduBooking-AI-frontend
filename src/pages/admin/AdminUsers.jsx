import { useState }     from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Shield, UserX, UserCheck } from 'lucide-react';
import Badge    from '../../components/ui/Badge';
import Button   from '../../components/ui/Button';
import Avatar   from '../../components/ui/Avatar';
import Skeleton from '../../components/ui/Skeleton';
import { formatDate } from '../../utils/format';
import { useAuthStore } from '../../store/auth.store';
import toast    from 'react-hot-toast';
import client   from '../../api/client';

export default function AdminUsers() {
  const { user: me } = useAuthStore();
  const [search, setSearch]   = useState('');
  const [role,   setRole]     = useState('');
  const [page,   setPage]     = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search, role, page],
    queryFn:  () => client.get('/admin/users', {
      params: { search: search || undefined, role: role || undefined, page, limit: 15 }
    }),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }) => client.patch(`/admin/users/${id}/role`, { role }),
    onSuccess:  () => { qc.invalidateQueries(['admin-users']); toast.success('Role updated'); },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }) => client.patch(
      `/admin/users/${id}/${active ? 'deactivate' : 'activate'}`
    ),
    onSuccess: () => { qc.invalidateQueries(['admin-users']); toast.success('User updated'); },
  });

  const users      = data?.data?.users      || [];
  const pagination = data?.data?.pagination || {};

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-slate-100">
        User Management
      </h1>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input type="text" placeholder="Search users..."
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full bg-app-surface border border-app-border
              rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-300
              placeholder:text-slate-500 focus:outline-none
              focus:ring-2 focus:ring-violet-500/40"
          />
        </div>
        {['', 'STUDENT', 'INSTRUCTOR', 'ADMIN'].map((r) => (
          <button key={r} onClick={() => { setRole(r); setPage(1); }}
            className={`px-3 py-2 rounded-xl text-sm border transition-all ${
              role === r
                ? 'border-violet-500/60 bg-violet-500/10 text-violet-300'
                : 'border-app-border text-slate-400 hover:border-slate-600'
            }`}
          >
            {r || 'ALL'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-app-border">
            <tr>
              {['User', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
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
            ) : users.map((u) => (
              <tr key={u.id} className="hover:bg-app-hover transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={`${u.profile?.firstName} ${u.profile?.lastName}`}
                      src={u.profile?.avatarUrl} size="sm"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-200">
                        {u.profile?.firstName} {u.profile?.lastName}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={u.role} size="sm">{u.role}</Badge>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={u.isActive ? 'success' : 'danger'} size="sm" dot>
                    {u.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {formatDate(u.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {u.id !== me?.id && (
                      <>
                        {u.role !== 'INSTRUCTOR' && (
                          <Button variant="secondary" size="xs"
                            icon={<Shield className="w-3.5 h-3.5" />}
                            onClick={() => roleMutation.mutate({
                              id: u.id,
                              role: u.role === 'STUDENT' ? 'INSTRUCTOR' : 'STUDENT'
                            })}
                          >
                            {u.role === 'STUDENT' ? 'Make Instructor' : 'Make Student'}
                          </Button>
                        )}
                        <Button
                          variant={u.isActive ? 'danger' : 'success'}
                          size="xs"
                          icon={u.isActive
                            ? <UserX className="w-3.5 h-3.5" />
                            : <UserCheck className="w-3.5 h-3.5" />
                          }
                          onClick={() => toggleMutation.mutate({
                            id: u.id, active: u.isActive
                          })}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3
            border-t border-app-border">
            <span className="text-xs text-slate-500">
              {pagination.total} users · Page {page} of {pagination.totalPages}
            </span>
            <div className="flex gap-2">
              <Button variant="ghost" size="xs"
                disabled={!pagination.hasPrev}
                onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <Button variant="ghost" size="xs"
                disabled={!pagination.hasNext}
                onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}