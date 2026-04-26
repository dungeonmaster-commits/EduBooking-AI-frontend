import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (date) =>
  format(new Date(date), 'MMM dd, yyyy');

export const formatDateTime = (date) =>
  format(new Date(date), 'MMM dd, yyyy • hh:mm a');

export const formatRelative = (date) =>
  formatDistanceToNow(new Date(date), { addSuffix: true });

export const formatCurrency = (amount, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency })
    .format(amount);

export const formatDuration = (minutes) => {
  if (!minutes) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
};