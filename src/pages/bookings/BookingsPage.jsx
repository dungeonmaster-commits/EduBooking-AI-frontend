import { useState }      from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link }          from 'react-router-dom';
import { motion }        from 'framer-motion';
import {
  Calendar, Clock, MapPin,
  CheckCircle, XCircle, BookOpen,
} from 'lucide-react';
import { bookingsApi }   from '../../api';
import Card              from '../../components/ui/Card';
import Badge             from '../../components/ui/Badge';
import Button            from '../../components/ui/Button';
import Skeleton          from '../../components/ui/Skeleton';
import Modal             from '../../components/ui/Modal';
import { formatDateTime } from '../../utils/format';
import toast             from 'react-hot-toast';

const statusFilters = ['ALL', 'PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];

export default function BookingsPage() {
  const [filter,     setFilter]     = useState('ALL');
  const [cancelId,   setCancelId]   = useState(null);
  const [cancelNote, setCancelNote] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', filter],
    queryFn:  () => bookingsApi.getAll({
      status: filter === 'ALL' ? undefined : filter,
      limit:  20,
    }),
  });

  const cancelMutation = useMutation({
    mutationFn: () => bookingsApi.cancel(cancelId, { cancellationReason: cancelNote }),
    onSuccess:  () => {
      qc.invalidateQueries(['bookings']);
      setCancelId(null);
      toast.success('Booking cancelled');
    },
  });

  const bookings = data?.data?.bookings || [];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-100">
          My Bookings
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Manage your resource bookings
        </p>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusFilters.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium
              border transition-all ${
              filter === s
                ? 'border-violet-500/60 bg-violet-500/10 text-violet-300'
                : 'border-app-border text-slate-400 hover:border-slate-600'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Bookings list */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Skeleton.Card key={i} />)}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No bookings found</p>
          <Link to="/resources">
            <Button variant="secondary" size="sm" className="mt-4">
              Browse Resources
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking, i) => (
            <motion.div
              key={booking.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card padding="md" animate={false}>
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-violet-500/10
                    border border-violet-500/20 flex items-center
                    justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-violet-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/resources/${booking.resource?.id}`}
                          className="text-sm font-semibold text-slate-200
                            hover:text-violet-300 transition-colors"
                        >
                          {booking.resource?.title}
                        </Link>
                        <Badge variant={booking.resource?.type} size="sm" className="ml-2">
                          {booking.resource?.type?.replace(/_/g, ' ')}
                        </Badge>
                      </div>
                      <Badge variant={booking.status}>
                        {booking.status}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-4 mt-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDateTime(booking.startTime)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDateTime(booking.endTime)}
                      </span>
                      {booking.resource?.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {booking.resource.location}
                        </span>
                      )}
                    </div>

                    {booking.notes && (
                      <p className="text-xs text-slate-500 mt-2 italic">
                        "{booking.notes}"
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  {['PENDING', 'CONFIRMED'].includes(booking.status) && (
                    <Button
                      variant="danger" size="xs"
                      icon={<XCircle className="w-3.5 h-3.5" />}
                      onClick={() => setCancelId(booking.id)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Cancel modal */}
      <Modal
        isOpen={!!cancelId}
        onClose={() => setCancelId(null)}
        title="Cancel Booking"
        description="Are you sure you want to cancel this booking?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelId(null)}>
              Keep Booking
            </Button>
            <Button
              variant="danger"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              Yes, Cancel
            </Button>
          </>
        }
      >
        <div className="mt-2">
          <label className="text-sm text-slate-400 mb-1.5 block">
            Reason (optional)
          </label>
          <textarea
            value={cancelNote}
            onChange={(e) => setCancelNote(e.target.value)}
            rows={3}
            placeholder="Why are you cancelling?"
            className="w-full bg-app-surface border border-app-border
              rounded-xl px-3 py-2 text-sm text-slate-300
              placeholder:text-slate-500 resize-none
              focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          />
        </div>
      </Modal>
    </div>
  );
}