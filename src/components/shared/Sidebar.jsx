import { useState }              from 'react';
import { NavLink, useNavigate }  from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, Calendar,
  TrendingUp, Users, MessageSquare,
  User, Settings, LogOut, ChevronLeft,
  ChevronRight, Zap, GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import { cn }            from '../../utils/cn';
import { useAuthStore }  from '../../store/auth.store';
import Avatar            from '../ui/Avatar';
import Button            from '../ui/Button';
import toast             from 'react-hot-toast';
import { authApi }       from '../../api';

// ── Nav items ─────────────────────────────────────────────────────────────────
const studentNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/resources', icon: BookOpen,        label: 'Resources'  },
  { to: '/bookings',  icon: Calendar,        label: 'Bookings'   },
  { to: '/progress',  icon: TrendingUp,      label: 'Progress'   },
  { to: '/community', icon: Users,           label: 'Community'  },
  { to: '/messages',  icon: MessageSquare,   label: 'Messages'   },
];

const bottomNavItems = [
  { to: '/profile',   icon: User,            label: 'Profile'    },
];

const adminNavItems = [
  { to: '/admin',           icon: ShieldCheck,     label: 'Admin Panel' },
];

// ── Single nav link ───────────────────────────────────────────────────────────
const NavItem = ({ to, icon: Icon, label, collapsed }) => (
  <NavLink
    to={to}
    end={to === '/dashboard' || to === '/admin'}
    className={({ isActive }) => cn(
      'flex items-center gap-3 px-3 py-2.5 rounded-xl',
      'transition-all duration-200 group relative',
      isActive
        ? 'bg-violet-600/20 text-violet-300 border border-violet-600/30'
        : 'text-slate-400 hover:text-slate-200 hover:bg-app-hover border border-transparent'
    )}
  >
    {({ isActive }) => (
      <>
        <Icon className={cn(
          'w-5 h-5 shrink-0 transition-colors',
          isActive ? 'text-violet-400' : 'text-slate-500 group-hover:text-slate-300'
        )} />

        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{   opacity: 0, width: 0   }}
              animate={{   opacity: 1, width: 'auto' }}
              exit={{      opacity: 0, width: 0   }}
              transition={{ duration: 0.2 }}
              className="text-sm font-medium whitespace-nowrap overflow-hidden"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Active indicator dot */}
        {isActive && (
          <motion.div
            layoutId="activeIndicator"
            className="absolute right-3 w-1.5 h-1.5 rounded-full bg-violet-400"
          />
        )}

        {/* Tooltip when collapsed */}
        {collapsed && (
          <div className="
            absolute left-full ml-3 px-2.5 py-1.5 rounded-lg
            bg-app-card border border-app-border text-slate-200
            text-sm whitespace-nowrap pointer-events-none
            opacity-0 group-hover:opacity-100 transition-opacity
            z-50 shadow-card
          ">
            {label}
          </div>
        )}
      </>
    )}
  </NavLink>
);

// ── Sidebar ───────────────────────────────────────────────────────────────────
const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const { user, clearAuth }       = useAuthStore();
  const navigate                  = useNavigate();

  const fullName = user?.profile
    ? `${user.profile.firstName} ${user.profile.lastName}`
    : user?.email;

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) await authApi.logout(refreshToken);
    } catch { /* ignore */ } finally {
      clearAuth();
      navigate('/login');
      toast.success('Logged out successfully');
    }
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="
        fixed left-0 top-0 h-full z-40
        bg-app-surface border-r border-app-border
        flex flex-col overflow-hidden
      "
    >
      {/* ── Logo ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-app-border">
        <div className="
          w-9 h-9 rounded-xl shrink-0
          bg-gradient-to-br from-violet-600 to-cyan-500
          flex items-center justify-center shadow-glow-violet
        ">
          <GraduationCap className="w-5 h-5 text-white" />
        </div>

        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{   opacity: 0 }}
              animate={{   opacity: 1 }}
              exit={{      opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <span className="font-display font-bold text-lg gradient-text whitespace-nowrap">
                EduBooking
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Main nav ──────────────────────────────────────────────── */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
        {studentNavItems.map((item) => (
          <NavItem key={item.to} {...item} collapsed={collapsed} />
        ))}

        {/* Admin link — only for admins */}
        {user?.role === 'ADMIN' && (
          <>
            <div className="my-2 border-t border-app-border" />
            {adminNavItems.map((item) => (
              <NavItem key={item.to} {...item} collapsed={collapsed} />
            ))}
          </>
        )}
      </nav>

      {/* ── Bottom section ────────────────────────────────────────── */}
      <div className="px-3 pb-4 space-y-1 border-t border-app-border pt-3">
        {bottomNavItems.map((item) => (
          <NavItem key={item.to} {...item} collapsed={collapsed} />
        ))}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="
            w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
            text-slate-400 hover:text-rose-400 hover:bg-rose-500/10
            transition-all duration-200 group border border-transparent
          "
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{   opacity: 0, width: 0   }}
                animate={{   opacity: 1, width: 'auto' }}
                exit={{      opacity: 0, width: 0   }}
                className="text-sm font-medium whitespace-nowrap overflow-hidden"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* User info */}
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{   opacity: 0 }}
              animate={{   opacity: 1 }}
              exit={{      opacity: 0 }}
              className="
                flex items-center gap-2.5 px-3 py-2.5
                rounded-xl bg-app-card border border-app-border mt-2
              "
            >
              <Avatar
                name={fullName}
                src={user?.profile?.avatarUrl}
                size="sm"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">
                  {fullName}
                </p>
                <p className="text-xs text-slate-500 capitalize">
                  {user?.role?.toLowerCase()}
                </p>
              </div>
              <Zap className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Collapse toggle ───────────────────────────────────────── */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="
          absolute -right-3 top-20
          w-6 h-6 rounded-full
          bg-app-surface border border-app-border
          flex items-center justify-center
          text-slate-400 hover:text-violet-400
          transition-colors shadow-card z-50
        "
      >
        {collapsed
          ? <ChevronRight className="w-3.5 h-3.5" />
          : <ChevronLeft  className="w-3.5 h-3.5" />
        }
      </button>
    </motion.aside>
  );
};

export default Sidebar;