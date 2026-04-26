import { useState }      from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link }          from 'react-router-dom';
import { motion }        from 'framer-motion';
import {
  Heart, MessageCircle, Eye,
  Plus, Search, Tag, Send,
} from 'lucide-react';
import { communityApi }  from '../../api';
import { useAuthStore }  from '../../store/auth.store';
import Card              from '../../components/ui/Card';
import Button            from '../../components/ui/Button';
import Avatar            from '../../components/ui/Avatar';
import Badge             from '../../components/ui/Badge';
import Modal             from '../../components/ui/Modal';
import Input             from '../../components/ui/Input';
import Skeleton          from '../../components/ui/Skeleton';
import { formatRelative } from '../../utils/format';
import toast             from 'react-hot-toast';
import { useForm }       from 'react-hook-form';
import { zodResolver }   from '@hookform/resolvers/zod';
import { z }             from 'zod';

const postSchema = z.object({
  title:   z.string().min(5,  'Title must be at least 5 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  tags:    z.string().optional(),
});

export default function CommunityPage() {
  const { user }       = useAuthStore();
  const [search, setSearch]   = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['posts', search],
    queryFn:  () => communityApi.getPosts({
      search: search || undefined,
      limit: 20,
      sortBy: 'createdAt',
    }),
  });

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(postSchema),
  });

  const createMutation = useMutation({
    mutationFn: (data) => communityApi.createPost({
      ...data,
      tags: data.tags ? data.tags.split(',').map((t) => t.trim()) : [],
    }),
    onSuccess: () => {
      qc.invalidateQueries(['posts']);
      setShowCreate(false);
      reset();
      toast.success('Post created!');
    },
  });

  const likeMutation = useMutation({
    mutationFn: (id) => communityApi.likePost(id),
    onSuccess:  () => qc.invalidateQueries(['posts']),
  });

  const posts = data?.data?.posts || [];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-100">
            Community
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Share knowledge, ask questions
          </p>
        </div>
        <Button
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowCreate(true)}
        >
          New Post
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2
          w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search posts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-app-surface border border-app-border
            rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-300
            placeholder:text-slate-500 focus:outline-none
            focus:ring-2 focus:ring-violet-500/40 transition-all"
        />
      </div>

      {/* Posts */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <Skeleton.Card key={i} />)}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16">
          <MessageCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No posts yet</p>
          <Button size="sm" className="mt-4"
            onClick={() => setShowCreate(true)}>
            Be the first to post
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post, i) => (
            <motion.div key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card padding="md" hover animate={false}>
                {/* Author row */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar
                      name={`${post.user?.profile?.firstName} ${post.user?.profile?.lastName}`}
                      src={post.user?.profile?.avatarUrl}
                      size="sm"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-300">
                        {post.user?.profile?.firstName} {post.user?.profile?.lastName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatRelative(post.createdAt)}
                        {post.isEdited && ' · edited'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <Link to={`/community/${post.id}`}>
                  <h3 className="text-base font-semibold text-slate-200
                    hover:text-violet-300 transition-colors mb-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-400 line-clamp-3">
                    {post.content}
                  </p>
                </Link>

                {/* Tags */}
                {post.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {post.tags.map((tag) => (
                      <span key={tag} className="flex items-center gap-1
                        px-2 py-0.5 rounded-md bg-app-surface
                        border border-app-border text-xs text-slate-500">
                        <Tag className="w-3 h-3" />{tag}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-4 mt-4 pt-3
                  border-t border-app-border">
                  <button
                    onClick={() => likeMutation.mutate(post.id)}
                    className="flex items-center gap-1.5 text-xs
                      text-slate-500 hover:text-rose-400 transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    {post.likesCount}
                  </button>
                  <Link to={`/community/${post.id}`}
                    className="flex items-center gap-1.5 text-xs
                      text-slate-500 hover:text-violet-400 transition-colors">
                    <MessageCircle className="w-4 h-4" />
                    {post.commentsCount}
                  </Link>
                  <span className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Eye className="w-4 h-4" />
                    {post.viewsCount}
                  </span>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create post modal */}
      <Modal
        isOpen={showCreate}
        onClose={() => { setShowCreate(false); reset(); }}
        title="Create Post"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowCreate(false)}>
              Cancel
            </Button>
            <Button
              loading={createMutation.isPending}
              onClick={handleSubmit((d) => createMutation.mutate(d))}
              icon={<Send className="w-4 h-4" />}
            >
              Publish Post
            </Button>
          </>
        }
      >
        <div className="space-y-4 mt-2">
          <Input
            label="Title"
            placeholder="What's on your mind?"
            error={errors.title?.message}
            required
            {...register('title')}
          />
          <div>
            <label className="text-sm font-medium text-slate-300 mb-1.5 block">
              Content <span className="text-rose-400">*</span>
            </label>
            <textarea
              rows={6}
              placeholder="Share your knowledge, question, or experience..."
              className="w-full bg-app-surface border border-app-border
                rounded-xl px-4 py-3 text-sm text-slate-300
                placeholder:text-slate-500 resize-none
                focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              {...register('content')}
            />
            {errors.content && (
              <p className="text-xs text-rose-400 mt-1">
                ⚠ {errors.content.message}
              </p>
            )}
          </div>
          <Input
            label="Tags"
            placeholder="nodejs, react, career (comma separated)"
            icon={<Tag className="w-4 h-4" />}
            hint="Separate tags with commas"
            {...register('tags')}
          />
        </div>
      </Modal>
    </div>
  );
}