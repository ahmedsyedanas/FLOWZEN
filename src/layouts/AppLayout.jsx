import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="h-screen overflow-hidden bg-[#111225]">
      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden h-screen w-[260px] overflow-hidden border-r border-[#292A45] bg-[#191A30] lg:block">
        <div className="h-full overflow-y-auto overflow-x-hidden">
          <Sidebar />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.button
              type="button"
              aria-label="Close sidebar"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-[3px]"
            />

            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="absolute inset-y-0 left-0 h-screen w-[280px] overflow-y-auto overflow-x-hidden border-r border-[#292A45] bg-[#191A30] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close menu"
                className="absolute right-3 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-xl border border-[#343653] bg-[#22243D] text-[#C4C8DE] transition hover:bg-[#303251] hover:text-white"
              >
                <X size={18} />
              </button>

              <Sidebar />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="h-screen overflow-y-auto overflow-x-hidden bg-[#111225] lg:ml-[260px]">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <div className="mx-auto min-h-[calc(100vh-76px)] w-full max-w-[1600px] bg-[#111225] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AppLayout;
