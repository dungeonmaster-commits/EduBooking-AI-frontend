import { useState, useEffect } from 'react';
import { Outlet, useLocation }  from 'react-router-dom';
import { motion }               from 'framer-motion';
import Sidebar                  from './Sidebar';
import Navbar                   from './Navbar';

// Page transition variants
const pageVariants = {
  initial:  { opacity: 0, y: 8  },
  animate:  { opacity: 1, y: 0  },
  exit:     { opacity: 0, y: -8 },
};

const AppLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();

  const sidebarWidth = sidebarCollapsed ? 72 : 240;

  return (
    <div className="min-h-screen bg-app-bg">
      {/* Sidebar */}
      <Sidebar onCollapse={setSidebarCollapsed} />

      {/* Main content area */}
      <motion.div
        animate={{ paddingLeft: sidebarWidth }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="min-h-screen"
      >
        {/* Navbar */}
        <Navbar sidebarWidth={sidebarWidth} />

        {/* Page content */}
        <main className="pt-16 min-h-screen">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="p-6 max-w-7xl mx-auto"
          >
            <Outlet />
          </motion.div>
        </main>
      </motion.div>
    </div>
  );
};

export default AppLayout;