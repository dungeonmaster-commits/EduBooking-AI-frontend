import { useState }   from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, ToggleLeft, ToggleRight, BookOpen, Plus } from 'lucide-react';
import { useForm }  from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z }        from 'zod';
import Badge    from '../../components/ui/Badge';
import Button   from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import Modal    from '../../components/ui/Modal';
import Input    from '../../components/ui/Input';
import { formatCurrency } from '../../utils/format';
import toast    from 'react-hot-toast';
import client   from '../../api/client';

// ── Validation ────────────────────────────────────────────────────────────────
const resourceSchema = z.object({
  title:          z.string().min(3, 'Title must be at least 3 characters'),
  description:    z.string().optional(),
  type:           z.enum([
    'COURSE','LAB','HARDWARE','SEMINAR_HALL',
    'YOUTUBE_VIDEO','YOUTUBE_PLAYLIST',
    'UDEMY_COURSE','COURSERA_COURSE','STUDY_MATERIAL'
  ]),
  difficultyLevel: z.enum(['BEGINNER','INTERMEDIATE','ADVANCED']).default('BEGINNER'),
  price:          z.coerce.number().min(0).default(0),
  capacity:       z.coerce.number().int().positive().optional().or(z.literal('')),
  location:       z.string().optional(),
  duration:       z.coerce.number().int().positive().optional().or(z.literal('')),
  tags:           z.string().optional(),
  branch:         z.string().optional(),
  semester:       z.string().optional(),
  externalUrl:    z.string().url().optional().or(z.literal('')),
});

export default function AdminResources() {
  const [search,     setSearch]     = useState('');
  const [page,       setPage]       = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-resources', search, page],
    queryFn:  () => client.get('/admin/resources', {
      params: { search: search || undefined, page, limit: 15 }
    }),
  });

  const toggleMutation = useMutation({
    mutationFn: (id) => client.patch(`/admin/resources/${id}/toggle`),
    onSuccess:  () => {
      qc.invalidateQueries(['admin-resources']);
      toast.success('Resource updated');
    },
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(resourceSchema),
    defaultValues: { type: 'COURSE', difficultyLevel: 'BEGINNER', price: 0 },
  });

  const createMutation = useMutation({
    mutationFn: (data) => client.post('/resources', {
      ...data,
      tags:     data.tags     ? data.tags.split(',').map((t) => t.trim()).filter(Boolean)     : [],
      branch:   data.branch   ? data.branch.split(',').map((b) => b.trim()).filter(Boolean)   : [],
      semester: data.semester ? data.semester.split(',').map((s) => parseInt(s.trim())).filter(Boolean) : [],
      capacity:    data.capacity || undefined,
      duration:    data.duration || undefined,
      externalUrl: data.externalUrl || undefined,
      isExternal:  !!data.externalUrl,
    }),
    onSuccess: () => {
      qc.invalidateQueries(['admin-resources']);
      setShowCreate(false);
      reset();
      toast.success('Resource created!');
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to create resource');
    },
  });

  const resources  = data?.data?.resources  || [];
  const pagination = data?.data?.pagination || {};

  return (
    <div className="space-y-6">
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-slate-100">
          Resource Management
        </h1>
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreate(true)}
        >
          Create Resource
        </Button>
      </div>

      {/* ── Search ──────────────────────────────────────────────── */}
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

      {/* ── Table ───────────────────────────────────────────────── */}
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
            ) : resources.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center">
                  <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No resources found</p>
                  <Button size="sm" className="mt-3"
                    onClick={() => setShowCreate(true)}>
                    Create First Resource
                  </Button>
                </td>
              </tr>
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
                  {Number(r.price) === 0
                    ? <span className="text-emerald-400 font-medium">FREE</span>
                    : formatCurrency(r.price)
                  }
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
                      : <ToggleLeft  className="w-4 h-4 text-slate-500"   />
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

        {/* Pagination */}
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

      {/* ── Create Resource Modal ────────────────────────────────── */}
      <Modal
        isOpen={showCreate}
        onClose={() => { setShowCreate(false); reset(); }}
        title="Create Resource"
        description="Add a new resource to the platform"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => { setShowCreate(false); reset(); }}>
              Cancel
            </Button>
            <Button
              loading={createMutation.isPending}
              onClick={handleSubmit((d) => createMutation.mutate(d))}
              icon={<Plus className="w-4 h-4" />}
            >
              Create Resource
            </Button>
          </>
        }
      >
        <div className="space-y-4 mt-2 max-h-[60vh] overflow-y-auto pr-1">

          <Input
            label="Title" required
            placeholder="e.g. Node.js Fundamentals Lab"
            error={errors.title?.message}
            {...register('title')}
          />

          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">
              Description
            </label>
            <textarea rows={3}
              placeholder="Describe the resource..."
              className="w-full bg-app-surface border border-app-border
                rounded-xl px-4 py-2.5 text-sm text-slate-300
                placeholder:text-slate-500 resize-none
                focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              {...register('description')}
            />
          </div>

          {/* Type + Difficulty */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                Type <span className="text-rose-400">*</span>
              </label>
              <select
                className="w-full bg-app-surface border border-app-border
                  rounded-xl px-3 py-2.5 text-sm text-slate-300
                  focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                {...register('type')}
              >
                {['COURSE','LAB','HARDWARE','SEMINAR_HALL',
                  'YOUTUBE_VIDEO','YOUTUBE_PLAYLIST',
                  'UDEMY_COURSE','COURSERA_COURSE','STUDY_MATERIAL'
                ].map((t) => (
                  <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-300 mb-1.5 block">
                Difficulty
              </label>
              <select
                className="w-full bg-app-surface border border-app-border
                  rounded-xl px-3 py-2.5 text-sm text-slate-300
                  focus:outline-none focus:ring-2 focus:ring-violet-500/40"
                {...register('difficultyLevel')}
              >
                {['BEGINNER','INTERMEDIATE','ADVANCED'].map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Price + Duration */}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Price (INR)" type="number"
              placeholder="0 for free"
              error={errors.price?.message}
              {...register('price')}
            />
            <Input
              label="Duration (minutes)" type="number"
              placeholder="e.g. 120"
              {...register('duration')}
            />
          </div>

          {/* Capacity + Location */}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Capacity" type="number"
              placeholder="For labs/halls only"
              {...register('capacity')}
            />
            <Input
              label="Location"
              placeholder="Room 101, Lab B..."
              {...register('location')}
            />
          </div>

          <Input
            label="Tags"
            placeholder="nodejs, react, backend (comma separated)"
            hint="Separate with commas"
            {...register('tags')}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Target Branches"
              placeholder="CSE, IT, ECE (comma separated)"
              {...register('branch')}
            />
            <Input
              label="Target Semesters"
              placeholder="3, 4, 5 (comma separated)"
              {...register('semester')}
            />
          </div>

          <Input
            label="External URL"
            placeholder="https://youtube.com/... (optional)"
            hint="For external resources like YouTube, Udemy"
            error={errors.externalUrl?.message}
            {...register('externalUrl')}
          />
        </div>
      </Modal>
    </div>
  );
}