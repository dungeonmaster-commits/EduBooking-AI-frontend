import { Outlet, useLocation, Link } from 'react-router-dom';
import { motion }                    from 'framer-motion';
import { NavLink }                   from 'react-router-dom';
import {
  LayoutDashboard, Users,
  BookOpen, Calendar,
  CreditCard, ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '../../utils/cn';

const adminNav = [
  { to: '/admin',           icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/admin/users',     icon: Users,            label: 'Users'               },
  { to: '/admin/resources', icon: BookOpen,         label: 'Resources'           },
  { to: '/admin/bookings',  icon: Calendar,         label: 'Bookings'            },
];

const AdminLayout = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-app-bg">
      {/* Admin top bar */}
      <header className="
        fixed top-0 left-0 right-0 z-40 h-16
        bg-app-surface border-b border-app-border
        flex items-center px-6 gap-4
        backdrop-blur-md
      ">
        {/* Back to app */}
        <Link
          to="/dashboard"
          className="
            flex items-center gap-2 text-sm text-slate-400
            hover:text-violet-400 transition-colors mr-4
          "
        >
          <ArrowLeft className="w-4 h-4" />
          Back to App
        </Link>

        <div className="flex items-center gap-2">
          <div className="
            w-7 h-7 rounded-lg
            bg-gradient-to-br from-violet-600 to-violet-400
            flex items-center justify-center
          ">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-slate-200">Admin Panel</span>
        </div>

        {/* Admin nav */}
        <nav className="flex items-center gap-1 ml-8">
          {adminNav.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm',
                'transition-all duration-200 font-medium',
                isActive
                  ? 'bg-violet-600/20 text-violet-300'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-app-hover'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Admin content */}
      <main className="pt-16">
        <motion.div
          key={location.pathname}
          initial={{  opacity: 0, y: 8 }}
          animate={{  opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="p-6 max-w-7xl mx-auto"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
};

export default AdminLayout;