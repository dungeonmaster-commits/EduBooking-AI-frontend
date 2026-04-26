import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';

// Layouts
import AppLayout   from '../components/shared/AppLayout';
import AdminLayout from '../components/shared/AdminLayout';

// Auth pages
import LoginPage    from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

// App pages
import DashboardPage  from '../pages/dashboard/DashboardPage';
import ResourcesPage  from '../pages/resources/ResourcesPage';
import ResourceDetail from '../pages/resources/ResourceDetail';
import BookingsPage   from '../pages/bookings/BookingsPage';
import ProgressPage   from '../pages/progress/ProgressPage';
import CommunityPage  from '../pages/community/CommunityPage';
import PostDetail     from '../pages/community/PostDetail';
import MessagesPage   from '../pages/messaging/MessagePage';
import ProfilePage    from '../pages/profile/ProfilePage';

// Admin pages
import AdminDashboard  from '../pages/admin/AdminDashboard';
import AdminUsers      from '../pages/admin/AdminUsers';
import AdminResources  from '../pages/admin/AdminResources';
import AdminBookings   from '../pages/admin/AdminBookings';

// Guards
const PrivateRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuthStore();
  if (!isAuthenticated()) return <Navigate to="/login"    replace />;
  if (!isAdmin())         return <Navigate to="/dashboard" replace />;
  return children;
};

const PublicRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated());
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

export const router = createBrowserRouter([
  // Public routes
  {
    path:    '/login',
    element: <PublicRoute><LoginPage /></PublicRoute>,
  },
  {
    path:    '/register',
    element: <PublicRoute><RegisterPage /></PublicRoute>,
  },

  // Protected app routes
  {
    path:    '/',
    element: <PrivateRoute><AppLayout /></PrivateRoute>,
    children: [
      { index:   true,              element: <Navigate to="/dashboard" replace /> },
      { path:    'dashboard',       element: <DashboardPage /> },
      { path:    'resources',       element: <ResourcesPage /> },
      { path:    'resources/:id',   element: <ResourceDetail /> },
      { path:    'bookings',        element: <BookingsPage /> },
      { path:    'progress',        element: <ProgressPage /> },
      { path:    'community',       element: <CommunityPage /> },
      { path:    'community/:id',   element: <PostDetail /> },
      { path:    'messages',        element: <MessagesPage /> },
      { path:    'messages/:userId', element: <MessagesPage /> },
      { path:    'profile',         element: <ProfilePage /> },
    ],
  },

  // Admin routes
  {
    path:    '/admin',
    element: <AdminRoute><AdminLayout /></AdminRoute>,
    children: [
      { index: true,              element: <AdminDashboard /> },
      { path:  'users',           element: <AdminUsers /> },
      { path:  'resources',       element: <AdminResources /> },
      { path:  'bookings',        element: <AdminBookings /> },
    ],
  },
]);