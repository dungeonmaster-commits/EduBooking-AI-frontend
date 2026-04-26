import { useState }             from 'react';
import { useNavigate, Link }    from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Bell, Settings,
  User, LogOut, ChevronDown,
  Moon, Sun,
} from 'lucide-react';
import { cn }           from '../../utils/cn';
import { useAuthStore } from '../../store/auth.store';
import Avatar           from '../ui/Avatar';
import Badge            from '../ui/Badge';
import { authApi }      from '../../api';
import toast            from 'react-hot-toast';

const Navbar = ({ sidebarWidth }) => {
  const [searchQuery,    setSearchQuery]    = useState('');
  const [showUserMenu,   setShowUserMenu]   = useState(false);
  const [notifications,  setNotifications]  = useState(3); // mock
  const { user, clearAuth } = useAuthStore();
  const navigate            = useNavigate();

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

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/resources?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <motion.header
      animate={{ paddingLeft: sidebarWidth + 16 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="
        fixed top-0 right-0 left-0 z-30 h-16
        border-b border-app-border
        backdrop-blur-md bg-app-bg/80
        flex items-center pr-6 gap-4
      "
    >
      {/* ── Search ───────────────────────────────────────────────── */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md">
        <div className="relative">
          <Search className="
            absolute left-3 top-1/2 -translate-y-1/2
            w-4 h-4 text-slate-500
          " />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resources, posts..."
            className="
              w-full bg-app-surface border border-app-border
              rounded-xl pl-10 pr-4 py-2 text-sm
              text-slate-300 placeholder:text-slate-500
              focus:outline-none focus:ring-2 focus:ring-violet-500/40
              focus:border-violet-500/50 transition-all
            "
          />
          {/* Keyboard shortcut hint */}
          <kbd className="
            absolute right-3 top-1/2 -translate-y-1/2
            px-1.5 py-0.5 text-xs text-slate-600
            bg-app-card border border-app-border rounded
            hidden sm:block
          ">
            ⏎
          </kbd>
        </div>
      </form>

      <div className="flex items-center gap-2 ml-auto">
        {/* ── Notifications ─────────────────────────────────────── */}
        <button className="
          relative p-2 rounded-xl
          text-slate-400 hover:text-slate-200
          hover:bg-app-hover transition-all
        ">
          <Bell className="w-5 h-5" />
          {notifications > 0 && (
            <span className="
              absolute top-1.5 right-1.5
              w-2 h-2 rounded-full bg-violet-500
              ring-2 ring-app-bg
            " />
          )}
        </button>

        {/* ── User menu ─────────────────────────────────────────── */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="
              flex items-center gap-2.5 px-3 py-1.5
              rounded-xl border border-app-border
              hover:border-violet-600/40 hover:bg-app-hover
              transition-all duration-200
            "
          >
            <Avatar
              name={fullName}
              src={user?.profile?.avatarUrl}
              size="sm"
            />
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-slate-200 leading-none">
                {fullName?.split(' ')[0]}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 capitalize">
                {user?.role?.toLowerCase()}
              </p>
            </div>
            <ChevronDown className={cn(
              'w-4 h-4 text-slate-500 transition-transform duration-200',
              showUserMenu && 'rotate-180'
            )} />
          </button>

          {/* Dropdown */}
          <AnimatePresence>
            {showUserMenu && (
              <>
                {/* Backdrop */}
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowUserMenu(false)}
                />

                <motion.div
                  initial={{   opacity: 0, y: -8, scale: 0.95 }}
                  animate={{   opacity: 1, y: 0,  scale: 1    }}
                  exit={{      opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="
                    absolute right-0 top-full mt-2 w-52
                    glass-card rounded-xl shadow-card
                    border border-app-border z-50 overflow-hidden
                  "
                >
                  {/* User info header */}
                  <div className="px-4 py-3 border-b border-app-border">
                    <p className="text-sm font-medium text-slate-200">
                      {fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {user?.email}
                    </p>
                    <Badge
                      variant={user?.role}
                      size="sm"
                      className="mt-1.5"
                    >
                      {user?.role}
                    </Badge>
                  </div>

                  {/* Menu items */}
                  <div className="p-1.5 space-y-0.5">
                    {[
                      { icon: User,     label: 'Profile',   to: '/profile'  },
                      { icon: Settings, label: 'Settings',  to: '/settings' },
                    ].map(({ icon: Icon, label, to }) => (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setShowUserMenu(false)}
                        className="
                          flex items-center gap-2.5 px-3 py-2 rounded-lg
                          text-sm text-slate-400 hover:text-slate-200
                          hover:bg-app-hover transition-colors
                        "
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </Link>
                    ))}

                    <div className="border-t border-app-border my-1" />

                    <button
                      onClick={handleLogout}
                      className="
                        w-full flex items-center gap-2.5 px-3 py-2 rounded-lg
                        text-sm text-rose-400 hover:text-rose-300
                        hover:bg-rose-500/10 transition-colors
                      "
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.header>
  );
};

export default Navbar;