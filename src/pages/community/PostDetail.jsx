import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Heart, Send,
  Tag, Eye, Trash2, MessageCircle
} from 'lucide-react';
import { communityApi } from '../../api';
import { useAuthStore } from '../../store/auth.store';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Skeleton from '../../components/ui/Skeleton';
import { formatRelative } from '../../utils/format';
import toast from 'react-hot-toast';

export default function PostDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const qc       = useQueryClient();
  const [comment, setComment] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['post', id],
    queryFn:  () => communityApi.getPostById(id),
  });

  const addCommentMutation = useMutation({
    mutationFn: () => communityApi.addComment(id, { content: comment }),
    onSuccess:  () => {
      qc.invalidateQueries(['post', id]);
      setComment('');
      toast.success('Comment added!');
    },
  });

  const likePostMutation = useMutation({
    mutationFn: () => communityApi.likePost(id),
    onSuccess:  () => qc.invalidateQueries(['post', id]),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (cid) => communityApi.deleteComment(id, cid),
    onSuccess:  () => qc.invalidateQueries(['post', id]),
  });

  const post = data?.data;

  const fullName = (post?.user?.profile?.firstName || '') + ' ' + (post?.user?.profile?.lastName || '');

  if (isLoading) return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton.Card />
      <Skeleton.Card />
    </div>
  );

  if (!post) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Post not found</p>
    </div>
  );

  const handleMessageClick = () => {
    const otherId = post.user && post.user.id;
    if (otherId) navigate('/messages/' + otherId);
  };

  const handleCommentLike = (cid) => {
    const commentId = cid;
    communityApi.likeComment(id, commentId)
      .then(() => qc.invalidateQueries(['post', id]))
      .catch(() => {});
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">

      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400 hover:text-slate-200 transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Community
      </button>

      {/* Post */}
      <Card padding="md">

        {/* Author row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar
              name={fullName}
              src={post.user && post.user.profile && post.user.profile.avatarUrl}
              size="md"
            />
            <div>
              <p className="font-medium text-slate-200">{fullName}</p>
              <p className="text-xs text-slate-500">
                {formatRelative(post.createdAt)}
              </p>
            </div>
          </div>

          {/* Message button */}
          {post.user && post.user.id !== user.id && (
            <button
              onClick={handleMessageClick}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium hover:bg-violet-500/20 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Message
            </button>
          )}
        </div>

        {/* Title */}
        <h1 className="text-xl font-display font-bold text-slate-100 mb-3">
          {post.title}
        </h1>

        {/* Content */}
        <p className="text-slate-300 leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-app-surface border border-app-border text-xs text-slate-500"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-app-border">
          <button
            onClick={() => likePostMutation.mutate()}
            className={post.isLiked
              ? 'flex items-center gap-2 text-sm text-rose-400'
              : 'flex items-center gap-2 text-sm text-slate-500 hover:text-rose-400 transition-colors'
            }
          >
            <Heart className={post.isLiked ? 'w-4 h-4 fill-rose-400' : 'w-4 h-4'} />
            {post.likesCount} likes
          </button>

          <span className="flex items-center gap-2 text-sm text-slate-500">
            <Eye className="w-4 h-4" />
            {post.viewsCount} views
          </span>
        </div>
      </Card>

      {/* Comments */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-200">
          Comments ({post.comments ? post.comments.length : 0})
        </h2>

        {/* Add comment */}
        <div className="flex gap-3">
          <Avatar name={user && user.profile ? user.profile.firstName : 'User'} size="sm" />
          <div className="flex-1 flex gap-2">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={2}
              placeholder="Add a comment..."
              className="flex-1 bg-app-surface border border-app-border rounded-xl px-4 py-2.5 text-sm text-slate-300 placeholder:text-slate-500 resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
            <Button
              size="sm"
              icon={<Send className="w-4 h-4" />}
              disabled={!comment.trim()}
              loading={addCommentMutation.isPending}
              onClick={() => addCommentMutation.mutate()}
            />
          </div>
        </div>

        {/* Comment list */}
        {post.comments && post.comments.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <div className="flex gap-3">
              <Avatar
                name={c.user && c.user.profile ? c.user.profile.firstName : 'User'}
                src={c.user && c.user.profile ? c.user.profile.avatarUrl : null}
                size="sm"
              />
              <div className="flex-1 glass-card rounded-xl p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-300">
                      {c.user && c.user.profile ? c.user.profile.firstName : ''}{' '}
                      {c.user && c.user.profile ? c.user.profile.lastName : ''}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatRelative(c.createdAt)}
                    </span>
                    {c.isEdited && (
                      <span className="text-xs text-slate-600">edited</span>
                    )}
                  </div>
                  {c.user && c.user.id === user.id && (
                    <button
                      onClick={() => deleteCommentMutation.mutate(c.id)}
                      className="text-slate-600 hover:text-rose-400 transition-colors p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-400 mt-1">{c.content}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}