import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  Bell,
  ChevronDown,
  Command,
  CalendarDays,
  X,
  Check,
  CheckCheck,
  Trash2,
  Settings,
  FolderKanban,
  MessageSquare,
  Clock3,
  ArrowUpRight,
  Sparkles,
  Menu,
  CircleCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const notificationIcons = {
  task: Check,
  project: FolderKanban,
  message: MessageSquare,
  reminder: Clock3,
  report: Sparkles,
};

const iconStyles = {
  task: "bg-violet-500/15 text-violet-300",
  project: "bg-emerald-500/15 text-emerald-300",
  message: "bg-sky-500/15 text-sky-300",
  reminder: "bg-amber-500/15 text-amber-300",
  report: "bg-pink-500/15 text-pink-300",
};

const initialNotifications = [
  {
    id: 1,
    title: "New task assigned",
    description: "Sarah Chen assigned you a task in Website Redesign.",
    time: "10 minutes ago",
    category: "Tasks",
    iconKey: "task",
    unread: true,
    priority: "High",
    path: "/tasks",
  },
  {
    id: 2,
    title: "Project milestone reached",
    description: "Mobile Application has reached 75% completion.",
    time: "35 minutes ago",
    category: "Projects",
    iconKey: "project",
    unread: true,
    priority: "Normal",
    path: "/projects",
  },
  {
    id: 3,
    title: "New team comment",
    description: "Alex Morgan left a comment on your latest update.",
    time: "1 hour ago",
    category: "Messages",
    iconKey: "message",
    unread: true,
    priority: "Normal",
    path: "/team",
  },
  {
    id: 4,
    title: "Deadline approaching",
    description: "Your Dashboard UI project deadline is coming soon.",
    time: "3 hours ago",
    category: "Reminders",
    iconKey: "reminder",
    unread: false,
    priority: "High",
    path: "/calendar",
  },
  {
    id: 5,
    title: "Weekly report is ready",
    description: "Your workspace productivity report is now available.",
    time: "Yesterday",
    category: "Reports",
    iconKey: "report",
    unread: false,
    priority: "Normal",
    path: "/reports",
  },
];

const pageTitles = {
  "/": {
    title: "Dashboard",
    subtitle: "Your workspace at a glance",
  },
  "/projects": {
    title: "Projects",
    subtitle: "Manage and track your projects",
  },
  "/tasks": {
    title: "My Tasks",
    subtitle: "Stay on top of your work",
  },
  "/calendar": {
    title: "Calendar",
    subtitle: "Your schedule and upcoming events",
  },
  "/team": {
    title: "Team Members",
    subtitle: "Manage your people and collaboration",
  },
  "/reports": {
    title: "Reports & Analytics",
    subtitle: "Measure your workspace performance",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Manage your workspace preferences",
  },
};

/* =========================================
   LOAD NOTIFICATIONS
========================================= */

function loadNotifications() {
  try {
    const saved = localStorage.getItem("flowzen_notifications");

    if (!saved) return initialNotifications;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return initialNotifications;

    return parsed.map((item) => {
      const fallback = initialNotifications.find(
        (notification) => notification.id === item.id,
      );

      return {
        ...item,
        iconKey: item.iconKey || fallback?.iconKey || "task",
      };
    });
  } catch {
    return initialNotifications;
  }
}

/* =========================================
   DELETE CONFIRMATION TOAST
========================================= */

function showDeleteConfirmation({
  title,
  description,
  confirmLabel = "Delete",
  onConfirm,
}) {
  toast.custom(
    (t) => (
      <div className="w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#3A3C5C] bg-[#191A30] p-4 shadow-2xl shadow-black/40">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
            <Trash2 size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-bold text-white">{title}</h3>

            <p className="mt-1 break-words text-xs leading-5 text-[#A2A6C0]">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            className="rounded-lg border border-[#343653] px-4 py-2.5 text-xs font-bold text-[#A2A6C0] transition hover:bg-[#292B48] hover:text-white"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              toast.dismiss(t.id);
              onConfirm();
            }}
            className="flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600"
          >
            <Trash2 size={13} />
            {confirmLabel}
          </button>
        </div>
      </div>
    ),
    {
      duration: Infinity,
      position: "bottom-right",
    },
  );
}

/* =========================================
   TOPBAR
========================================= */

function Topbar({ onMenuClick }) {
  const [search, setSearch] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [filter, setFilter] = useState("All");
  const [notifications, setNotifications] = useState(loadNotifications);

  const notificationRef = useRef(null);
  const searchRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  const currentPage = pageTitles[location.pathname] || {
    title: "Workspace",
    subtitle: "Welcome to FLOWZEN",
  };

  const unreadCount = notifications.filter((item) => item.unread).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) =>
      filter === "Unread" ? item.unread : true,
    );
  }, [notifications, filter]);

  /* Persist notifications */

  useEffect(() => {
    try {
      localStorage.setItem(
        "flowzen_notifications",
        JSON.stringify(notifications),
      );
    } catch (error) {
      console.error("Unable to save notifications:", error);
      toast.error("Unable to save notifications. Storage may be full.");
    }
  }, [notifications]);

  /* Outside click and keyboard shortcuts */

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }

      if (event.key === "Escape") {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  /* Mark all as read */

  const markAllAsRead = () => {
    if (unreadCount === 0) return;

    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        unread: false,
      })),
    );

    toast.success("All notifications marked as read.");
  };

  /* Mark one as read */

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, unread: false } : item,
      ),
    );
  };

  /* Actual delete notification */

  const deleteNotification = (id) => {
    setNotifications((current) => current.filter((item) => item.id !== id));

    toast.success("Notification deleted.");
  };

  /* Request notification deletion */

  const requestDeleteNotification = (notification) => {
    showDeleteConfirmation({
      title: "Delete notification?",
      description: `Are you sure you want to delete "${notification.title}"? This action cannot be undone.`,
      confirmLabel: "Delete",
      onConfirm: () => deleteNotification(notification.id),
    });
  };

  /* Open notification */

  const openNotification = (notification) => {
    markAsRead(notification.id);
    setShowNotifications(false);
    navigate(notification.path);
  };

  /* Actual clear all */

  const clearAll = () => {
    setNotifications([]);
    setFilter("All");
    toast.success("All notifications cleared.");
  };

  /* Request clear all */

  const requestClearAll = () => {
    if (notifications.length === 0) return;

    const count = notifications.length;

    showDeleteConfirmation({
      title: "Clear all notifications?",
      description: `Are you sure you want to delete all ${count} notifications? This action cannot be undone.`,
      confirmLabel: "Clear All",
      onConfirm: clearAll,
    });
  };

  /* Search */

  const handleSearch = (event) => {
    if (event.key !== "Enter") return;

    const query = search.trim().toLowerCase();
    if (!query) return;

    const routes = [
      { keywords: ["dashboard", "overview", "home"], path: "/" },
      { keywords: ["project"], path: "/projects" },
      { keywords: ["task"], path: "/tasks" },
      { keywords: ["calendar", "schedule", "event"], path: "/calendar" },
      { keywords: ["team", "member", "people"], path: "/team" },
      { keywords: ["report", "analytics"], path: "/reports" },
      { keywords: ["setting", "preference"], path: "/settings" },
    ];

    const match = routes.find((route) =>
      route.keywords.some((keyword) => query.includes(keyword)),
    );

    if (match) {
      navigate(match.path);
      setSearch("");
      searchRef.current?.blur();
    }
  };

  const today = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <header className="sticky top-0 z-40 border-b border-[#292A45] bg-[#191A30]">
      <div className="flex h-[76px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left Section */}

        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <button
            onClick={onMenuClick}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#343653] bg-[#262841] text-[#C4C8DE] transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={19} />
          </button>

          <div className="min-w-0">
            <div className="hidden items-center gap-2 text-[11px] font-semibold text-[#8589A8] sm:flex">
              <span>Workspace</span>
              <span className="text-[#555875]">/</span>
              <span className="text-violet-300">{currentPage.title}</span>
            </div>

            <h2 className="truncate font-heading text-lg font-extrabold tracking-tight text-white sm:mt-1 sm:text-xl">
              {currentPage.title}
            </h2>

            <p className="hidden text-[11px] text-[#969AB5] md:block">
              {currentPage.subtitle}
            </p>
          </div>
        </div>

        {/* Right Section */}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Search */}

          <div className="hidden h-10 w-[210px] items-center gap-2 rounded-xl border border-[#343653] bg-[#262841] px-3 transition-all focus-within:border-violet-400/50 focus-within:bg-[#2B2D4B] focus-within:ring-4 focus-within:ring-violet-500/10 lg:flex xl:w-[260px]">
            <Search size={16} className="shrink-0 text-[#9A9DB8]" />

            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={handleSearch}
              placeholder="Search pages..."
              className="min-w-0 flex-1 bg-transparent text-xs font-medium text-white outline-none placeholder:text-[#8589A8]"
            />

            <kbd className="flex items-center gap-0.5 rounded-md border border-[#41435F] bg-[#30324D] px-1.5 py-1 text-[9px] font-bold text-[#A6AAC4]">
              <Command size={10} /> K
            </kbd>
          </div>

          {/* Date */}

          <div className="hidden h-10 items-center gap-2 rounded-xl border border-[#343653] bg-[#262841] px-3 text-xs font-semibold text-[#D4D6E6] transition hover:border-violet-400/40 sm:flex">
            <CalendarDays size={15} className="text-violet-300" />
            {today}
            <ChevronDown size={13} className="text-[#8589A8]" />
          </div>

          {/* Notifications */}

          <div className="relative" ref={notificationRef}>
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setShowNotifications((current) => !current)}
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-200 ${
                showNotifications
                  ? "border-violet-400/40 bg-violet-500/20 text-violet-200"
                  : "border-[#343653] bg-[#262841] text-[#C4C8DE] hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white"
              }`}
              aria-label="Notifications"
              aria-expanded={showNotifications}
            >
              <motion.div
                animate={
                  unreadCount > 0 ? { rotate: [0, -12, 12, -8, 8, 0] } : {}
                }
                transition={{
                  duration: 0.7,
                  repeat: unreadCount > 0 ? Infinity : 0,
                  repeatDelay: 5,
                }}
              >
                <Bell size={19} />
              </motion.div>

              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[#191A30] bg-rose-500 px-1 text-[9px] font-extrabold text-white shadow-lg shadow-rose-500/20">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 top-[54px] z-50 w-[min(390px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#343653] bg-[#20213A] shadow-2xl shadow-black/40"
                >
                  {/* Notification Header */}

                  <div className="relative overflow-hidden bg-gradient-to-br from-[#7547FF] via-[#6540E8] to-[#4930B5] px-5 pb-5 pt-5 text-white">
                    <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[20px] border-white/10" />
                    <div className="absolute -bottom-12 right-20 h-24 w-24 rounded-full bg-white/10 blur-xl" />

                    <div className="relative flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-extrabold">
                            Notifications
                          </h3>
                          <Sparkles size={15} className="text-violet-200" />
                        </div>

                        <p className="mt-1 text-[11px] text-violet-100">
                          Stay updated with your workspace
                        </p>
                      </div>

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
                        aria-label="Close notifications"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="relative mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-white/15 px-2.5 py-1.5 text-[11px] font-bold">
                          {unreadCount} unread
                        </span>

                        <span className="text-[11px] text-violet-100">
                          {notifications.length} total
                        </span>
                      </div>

                      <button
                        onClick={markAllAsRead}
                        disabled={unreadCount === 0}
                        className="flex items-center gap-1.5 text-[10px] font-bold text-white transition hover:text-violet-200 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <CheckCheck size={14} />
                        Mark all read
                      </button>
                    </div>
                  </div>

                  {/* Filters */}

                  <div className="flex items-center justify-between border-b border-[#343653] px-4 py-3">
                    <div className="flex items-center gap-1 rounded-lg bg-[#17182D] p-1">
                      {["All", "Unread"].map((item) => (
                        <button
                          key={item}
                          onClick={() => setFilter(item)}
                          className={`rounded-md px-3 py-1.5 text-[10px] font-bold transition ${
                            filter === item
                              ? "bg-[#7547FF] text-white shadow-md shadow-violet-900/30"
                              : "text-[#A0A4BF] hover:text-white"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={requestClearAll}
                      disabled={notifications.length === 0}
                      className="flex items-center gap-1 text-[10px] font-semibold text-[#969AB5] transition hover:text-rose-300 disabled:opacity-40"
                    >
                      <Trash2 size={12} />
                      Clear all
                    </button>
                  </div>

                  {/* Notification List */}

                  <div className="max-h-[390px] overflow-y-auto p-2">
                    {filteredNotifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                          <Bell size={23} />
                        </div>

                        <p className="text-sm font-extrabold text-white">
                          All caught up!
                        </p>

                        <p className="mt-1 text-xs text-[#969AB5]">
                          {filter === "Unread"
                            ? "You have no unread notifications."
                            : "Your notifications will appear here."}
                        </p>
                      </div>
                    ) : (
                      filteredNotifications.map((item) => {
                        const Icon = notificationIcons[item.iconKey] || Bell;

                        return (
                          <motion.div
                            layout
                            key={item.id}
                            className={`group relative mb-1 flex gap-3 rounded-xl border border-transparent p-3 transition hover:border-[#343653] hover:bg-white/[0.04] ${
                              item.unread ? "bg-violet-500/[0.07]" : ""
                            }`}
                          >
                            <button
                              onClick={() => openNotification(item)}
                              className="flex min-w-0 flex-1 gap-3 text-left"
                            >
                              <div
                                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                  iconStyles[item.iconKey] ||
                                  "bg-violet-500/15 text-violet-300"
                                }`}
                              >
                                <Icon size={17} />

                                {item.unread && (
                                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#20213A] bg-violet-400" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <p
                                    className={`text-xs ${
                                      item.unread
                                        ? "font-extrabold text-white"
                                        : "font-bold text-[#D0D2E2]"
                                    }`}
                                  >
                                    {item.title}
                                  </p>

                                  {item.priority === "High" && (
                                    <span className="shrink-0 rounded-md bg-rose-500/15 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-rose-300">
                                      High
                                    </span>
                                  )}
                                </div>

                                <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-[#A0A4BF]">
                                  {item.description}
                                </p>

                                <div className="mt-2 flex items-center gap-2">
                                  <span className="text-[9px] font-semibold text-[#8589A8]">
                                    {item.time}
                                  </span>

                                  <span className="h-1 w-1 rounded-full bg-[#555875]" />

                                  <span className="text-[9px] font-semibold text-violet-300">
                                    {item.category}
                                  </span>
                                </div>
                              </div>
                            </button>

                            <div className="flex shrink-0 flex-col items-center gap-1">
                              {!item.unread && (
                                <span className="mt-1 text-emerald-400">
                                  <CircleCheck size={13} />
                                </span>
                              )}

                              <button
                                onClick={() => requestDeleteNotification(item)}
                                title="Delete notification"
                                aria-label="Delete notification"
                                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#777C9A] opacity-100 transition hover:bg-rose-500/15 hover:text-rose-300 sm:opacity-0 sm:group-hover:opacity-100"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })
                    )}
                  </div>

                  {/* Footer */}

                  <div className="flex items-center justify-between border-t border-[#343653] bg-[#1B1C32] px-4 py-3">
                    <span className="text-[10px] font-medium text-[#8589A8]">
                      FLOWZEN notification center
                    </span>

                    <button
                      onClick={() => {
                        setShowNotifications(false);
                        navigate("/settings");
                      }}
                      className="flex items-center gap-1 text-[10px] font-bold text-violet-300 transition hover:text-violet-200"
                    >
                      <Settings size={12} />
                      Preferences
                      <ArrowUpRight size={11} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile */}

          <button
            onClick={() => navigate("/settings")}
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-violet-300/20 bg-gradient-to-br from-[#865BFF] to-[#5936D9] text-xs font-extrabold text-white shadow-lg shadow-violet-900/30 transition hover:scale-105 hover:shadow-violet-500/30 sm:flex"
            title="Account settings"
          >
            AA
          </button>
        </div>
      </div>
    </header>
  );
}

export default Topbar;
