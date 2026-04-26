import { useState }              from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion }                from 'framer-motion';
import {
  ArrowLeft, Star, Clock, Users, BookOpen,
  ExternalLink, Play, Calendar, CheckCircle,
  Tag, Award, BarChart2,
} from 'lucide-react';
import { resourcesApi, bookingsApi, progressApi } from '../../api';
import Button      from '../../components/ui/Button';
import Badge       from '../../components/ui/Badge';
import Card        from '../../components/ui/Card';
import Avatar      from '../../components/ui/Avatar';
import Modal       from '../../components/ui/Modal';
import Skeleton    from '../../components/ui/Skeleton';
import ProgressBar from '../../components/ui/ProgressBar';
import { formatCurrency, formatDuration, formatDate } from '../../utils/format';
import toast       from 'react-hot-toast';

export default function ResourceDetail() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const qc          = useQueryClient();
  const [showBook,  setShowBook]  = useState(false);
  const [startTime, setStartTime] = useState('');
  const [endTime,   setEndTime]   = useState('');
  const [notes,     setNotes]     = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['resource', id],
    queryFn:  () => resourcesApi.getById(id),
  });

  const { data: myProgress } = useQuery({
    queryKey: ['progress', id],
    queryFn:  () => progressApi.getByResource(id),
    retry:    false,
  });

  const resource = data?.data;
  const progress = myProgress?.data;

  // Start tracking
  const trackMutation = useMutation({
    mutationFn: () => progressApi.start({ resourceId: id }),
    onSuccess:  () => {
      qc.invalidateQueries(['progress', id]);
      toast.success('Started tracking this resource!');
    },
  });

  // Create booking
  const bookMutation = useMutation({
    mutationFn: () => bookingsApi.create({ resourceId: id, startTime, endTime, notes }),
    onSuccess:  () => {
      setShowBook(false);
      toast.success('Booking created successfully!');
      navigate('/bookings');
    },
  });

  // Rate resource
  const [rating, setRating] = useState(0);
  const rateMutation = useMutation({
    mutationFn: (r) => resourcesApi.rate(id, { rating: r }),
    onSuccess:  () => {
      qc.invalidateQueries(['resource', id]);
      toast.success('Rating submitted!');
    },
  });

  if (isLoading) return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full rounded-2xl" />
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2"><Skeleton.Card /></div>
        <Skeleton.Card />
      </div>
    </div>
  );

  if (!resource) return (
    <div className="text-center py-20">
      <p className="text-slate-400">Resource not found</p>
      <Button variant="ghost" onClick={() => navigate('/resources')} className="mt-4">
        Go back
      </Button>
    </div>
  );

  const isFree        = Number(resource.price) === 0;
  const isPhysical    = ['LAB', 'HARDWARE', 'SEMINAR_HALL'].includes(resource.type);
  const isExternal    = resource.isExternal;
  const alreadyTracking = !!progress;

  return (
    <div className="space-y-6">

      {/* ── Back button ─────────────────────────────────────────── */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-400
          hover:text-slate-200 transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Resources
      </button>

      {/* ── Hero section ────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-2xl overflow-hidden"
      >
        {/* Banner */}
        <div className="relative h-48 bg-gradient-to-br from-violet-900/40 to-cyan-900/20">
          {resource.thumbnailUrl && (
            <img src={resource.thumbnailUrl} alt={resource.title}
              className="w-full h-full object-cover opacity-30" />
          )}
          <div className="absolute inset-0 flex items-end p-6">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <Badge variant={resource.type} size="sm">
                  {resource.type?.replace(/_/g, ' ')}
                </Badge>
                <Badge variant={resource.difficultyLevel} size="sm">
                  {resource.difficultyLevel}
                </Badge>
                {isExternal && (
                  <Badge variant="cyan" size="sm">
                    {resource.externalPlatform}
                  </Badge>
                )}
              </div>
              <h1 className="text-2xl font-display font-bold text-white">
                {resource.title}
              </h1>
            </div>
            <div className="text-right">
              <p className={`text-2xl font-bold ${isFree ? 'text-emerald-400' : 'text-white'}`}>
                {isFree ? 'FREE' : formatCurrency(resource.price)}
              </p>
            </div>
          </div>
        </div>

        {/* Meta row */}
        <div className="p-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-6 text-sm text-slate-400">
            {resource.rating && (
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span className="font-medium text-slate-200">
                  {resource.rating.toFixed(1)}
                </span>
                <span>({resource.totalRatings})</span>
              </span>
            )}
            {resource.duration && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {formatDuration(resource.duration)}
              </span>
            )}
            {resource.enrolledCount > 0 && (
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                {resource.enrolledCount} enrolled
              </span>
            )}
            {resource.capacity && (
              <span className="flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4" />
                Capacity: {resource.capacity}
              </span>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            {isExternal && resource.externalUrl && (
              <Button
                variant="secondary" size="sm"
                icon={<ExternalLink className="w-4 h-4" />}
                onClick={() => window.open(resource.externalUrl, '_blank')}
              >
                Open on {resource.externalPlatform}
              </Button>
            )}

            {!alreadyTracking ? (
              <Button
                size="sm"
                icon={<Play className="w-4 h-4" />}
                loading={trackMutation.isPending}
                onClick={() => trackMutation.mutate()}
              >
                Start Learning
              </Button>
            ) : (
              <Button variant="secondary" size="sm"
                icon={<CheckCircle className="w-4 h-4 text-emerald-400" />}
              >
                Tracking
              </Button>
            )}

            {isPhysical && (
              <Button
                size="sm"
                icon={<Calendar className="w-4 h-4" />}
                onClick={() => setShowBook(true)}
              >
                Book Now
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Main content grid ────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-6">

        {/* Left — description + ratings */}
        <div className="col-span-2 space-y-6">

          {/* Description */}
          {resource.description && (
            <Card padding="md">
              <Card.Header>
                <Card.Title>About this Resource</Card.Title>
              </Card.Header>
              <p className="text-slate-400 text-sm leading-relaxed">
                {resource.description}
              </p>

              {/* Tags */}
              {resource.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-app-border">
                  <Tag className="w-4 h-4 text-slate-500" />
                  {resource.tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 rounded-lg
                      bg-app-surface border border-app-border
                      text-xs text-slate-400">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* My progress */}
          {progress && (
            <Card padding="md">
              <Card.Header>
                <Card.Title>My Progress</Card.Title>
              </Card.Header>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant={progress.status}>
                    {progress.status?.replace('_', ' ')}
                  </Badge>
                  <span className="text-sm font-medium text-slate-300">
                    {Math.round(progress.percentage)}%
                  </span>
                </div>
                <ProgressBar value={progress.percentage} showLabel={false} />
                <div className="flex gap-4 text-xs text-slate-500">
                  <span>{progress.timeSpentMins} mins spent</span>
                  <span>{progress.sessionCount} sessions</span>
                </div>
              </div>
            </Card>
          )}

          {/* Ratings */}
          {resource.ratings?.length > 0 && (
            <Card padding="md">
              <Card.Header>
                <Card.Title>Reviews</Card.Title>
              </Card.Header>
              <div className="space-y-4">
                {resource.ratings.map((r) => (
                  <div key={r.id} className="flex gap-3">
                    <Avatar
                      name={`${r.user?.profile?.firstName} ${r.user?.profile?.lastName}`}
                      src={r.user?.profile?.avatarUrl}
                      size="sm"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-300">
                          {r.user?.profile?.firstName}
                        </span>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${
                              i < r.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-600'
                            }`} />
                          ))}
                        </div>
                      </div>
                      {r.review && (
                        <p className="text-xs text-slate-400 mt-1">{r.review}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right — instructor + rate */}
        <div className="space-y-4">

          {/* Instructor */}
          {resource.instructor?.profile && (
            <Card padding="md">
              <Card.Header>
                <Card.Title className="text-base">Instructor</Card.Title>
              </Card.Header>
              <div className="flex items-center gap-3">
                <Avatar
                  name={`${resource.instructor.profile.firstName} ${resource.instructor.profile.lastName}`}
                  src={resource.instructor.profile.avatarUrl}
                  size="md"
                />
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    {resource.instructor.profile.firstName}{' '}
                    {resource.instructor.profile.lastName}
                  </p>
                  <Badge variant="INSTRUCTOR" size="sm" className="mt-1">
                    Instructor
                  </Badge>
                </div>
              </div>
            </Card>
          )}

          {/* Rate this resource */}
          <Card padding="md">
            <Card.Header>
              <Card.Title className="text-base">Rate this Resource</Card.Title>
            </Card.Header>
            <div className="flex gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} onClick={() => setRating(s)}>
                  <Star className={`w-6 h-6 transition-colors ${
                    s <= rating
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-slate-600 hover:text-amber-400'
                  }`} />
                </button>
              ))}
            </div>
            <Button
              fullWidth size="sm" variant="secondary"
              disabled={!rating}
              loading={rateMutation.isPending}
              onClick={() => rateMutation.mutate(rating)}
            >
              Submit Rating
            </Button>
          </Card>

          {/* Target audience */}
          {(resource.branch?.length > 0 || resource.semester?.length > 0) && (
            <Card padding="md">
              <Card.Header>
                <Card.Title className="text-base">Target Audience</Card.Title>
              </Card.Header>
              {resource.branch?.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-slate-500 mb-1.5">Branches</p>
                  <div className="flex flex-wrap gap-1.5">
                    {resource.branch.map((b) => (
                      <Badge key={b} variant="default" size="sm">{b}</Badge>
                    ))}
                  </div>
                </div>
              )}
              {resource.semester?.length > 0 && (
                <div>
                  <p className="text-xs text-slate-500 mb-1.5">Semesters</p>
                  <div className="flex flex-wrap gap-1.5">
                    {resource.semester.map((s) => (
                      <Badge key={s} variant="cyan" size="sm">Sem {s}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* ── Booking Modal ────────────────────────────────────────── */}
      <Modal
        isOpen={showBook}
        onClose={() => setShowBook(false)}
        title="Book this Resource"
        description={resource.title}
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowBook(false)}>
              Cancel
            </Button>
            <Button
              loading={bookMutation.isPending}
              disabled={!startTime || !endTime}
              onClick={() => bookMutation.mutate()}
            >
              Confirm Booking
            </Button>
          </>
        }
      >
        <div className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-slate-400 mb-1.5 block">
                Start Time
              </label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-app-surface border border-app-border
                  rounded-xl px-3 py-2 text-sm text-slate-300
                  focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              />
            </div>
            <div>
              <label className="text-sm text-slate-400 mb-1.5 block">
                End Time
              </label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-app-surface border border-app-border
                  rounded-xl px-3 py-2 text-sm text-slate-300
                  focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              />
            </div>
          </div>
          <div>
            <label className="text-sm text-slate-400 mb-1.5 block">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Any special requirements..."
              className="w-full bg-app-surface border border-app-border
                rounded-xl px-3 py-2 text-sm text-slate-300
                placeholder:text-slate-500 resize-none
                focus:outline-none focus:ring-2 focus:ring-violet-500/40"
            />
          </div>
          {!isFree && (
            <div className="flex items-center justify-between p-3
              rounded-xl bg-violet-500/10 border border-violet-500/20">
              <span className="text-sm text-slate-300">Total Amount</span>
              <span className="font-bold text-violet-300">
                {formatCurrency(resource.price)}
              </span>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}