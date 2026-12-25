  import { useState } from "react";
  import { NavLink } from "react-router-dom";
  import {
    LayoutDashboard,
    FolderKanban,
    Files,
    CheckSquare,
    CalendarDays,
    Clock3,
    Users,
    BarChart3,
    Target,
    Settings,
    CircleHelp,
    Plus,
    ChevronDown,
    Zap,
    Search,
    Sparkles,
    MessageCircle,
    Crown,
    MoreHorizontal,
  } from "lucide-react";

  const mainMenu = [
    { name: "Overview", path: "/", icon: LayoutDashboard },
    { name: "Projects", path: "/projects", icon: FolderKanban },
    { name: "Documents", path: "/documents", icon: Files },
    { name: "My Tasks", path: "/tasks", icon: CheckSquare, count: "08" },
    { name: "Calendar", path: "/calendar", icon: CalendarDays },
    { name: "Time Tracking", path: "/time-tracking", icon: Clock3 },
  ];

  const manageMenu = [
    { name: "Team Members", path: "/team", icon: Users },
    { name: "Goals & OKRs", path: "/goals", icon: Target },
    { name: "Reports & Analytics", path: "/reports", icon: BarChart3 },
  ];

  function Sidebar() {
    const [workspaceOpen, setWorkspaceOpen] = useState(false);

    const navClass = ({ isActive }) =>
      `group flex min-h-[44px] w-full shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold transition-all duration-200 ${
        isActive
          ? "bg-gradient-to-r from-[#7547FF] via-[#7045F5] to-[#5936D9] text-white shadow-[0_5px_22px_rgba(117,71,255,0.30)]"
          : "text-[#C4C8DE] hover:bg-[#35304F] hover:text-white"
      }`;

    return (
      <div className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#191A30] px-4 py-4 text-white">
        {/* Background Effects */}
        <div className="pointer-events-none absolute -right-20 top-10 h-52 w-52 rounded-full bg-[#7547FF]/15 blur-[85px]" />
        <div className="pointer-events-none absolute -left-20 bottom-32 h-52 w-52 rounded-full bg-[#287BFF]/10 blur-[85px]" />

        {/* Header */}
        <div className="relative mb-5 flex shrink-0 items-center justify-between px-1">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-gradient-to-br from-[#A56BFF] via-[#7547FF] to-[#426BFF] shadow-[0_5px_22px_rgba(117,71,255,0.40)]">
              <Zap size={21} fill="white" strokeWidth={2.2} />
            </div>

            <div className="min-w-0">
              <h1 className="font-heading text-xl font-extrabold leading-none tracking-[1.5px] text-white">
                FLOWZEN
              </h1>
              <p className="mt-1.5 text-[9px] font-bold tracking-[2.2px] text-[#AEB4D0]">
                WORKSPACE OS
              </p>
            </div>
          </div>

          <button
            type="button"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#B8BED9] transition hover:bg-white/10 hover:text-white"
          >
            <MoreHorizontal size={19} />
          </button>
        </div>

        {/* Workspace */}
        <div className="relative mb-5 shrink-0">
          <button
            type="button"
            onClick={() => setWorkspaceOpen(!workspaceOpen)}
            className="flex h-[60px] w-full items-center gap-3 rounded-2xl border border-[#393957] bg-[#252640] px-3 text-left transition hover:border-[#805AFF] hover:bg-[#2D2D4B]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF9D59] to-[#FF4F9A] text-sm font-extrabold text-white">
              A
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold text-white">
                Acme Studio
              </p>
              <p className="mt-1 text-[10px] text-[#B8BED3]">Free workspace</p>
            </div>

            <ChevronDown
              size={16}
              className={`shrink-0 text-[#C2C5DB] transition-transform ${
                workspaceOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {workspaceOpen && (
            <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-xl border border-[#514578] bg-[#292943] p-2 shadow-2xl">
              <p className="px-3 py-2 text-[9px] font-bold uppercase tracking-widest text-[#B8BED3]">
                Your workspaces
              </p>

              <button
                type="button"
                onClick={() => setWorkspaceOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg bg-[#7547FF]/20 px-3 py-2.5 text-left text-xs font-semibold text-[#D8CCFF]"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#7547FF] text-white">
                  A
                </span>
                Acme Studio
                <span className="ml-auto h-2 w-2 rounded-full bg-[#A98AFF]" />
              </button>

              <button
                type="button"
                onClick={() => setWorkspaceOpen(false)}
                className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-[#C4C8DE] transition hover:bg-white/[0.08] hover:text-white"
              >
                <Plus size={15} />
                Create workspace
              </button>
            </div>
          )}
        </div>

        {/* Search */}
        <button
          type="button"
          className="mb-6 flex h-10 w-full shrink-0 items-center gap-3 rounded-xl border border-[#393957] bg-[#252640] px-3 text-[#C5CAE0] transition hover:border-[#805AFF] hover:bg-[#302E4D]"
        >
          <Search size={16} className="shrink-0" />
          <span className="flex-1 text-left text-[11px]">Quick search...</span>
          <kbd className="rounded-md border border-[#45405F] bg-[#34334D] px-1.5 py-0.5 text-[9px] font-bold text-white">
            ⌘ K
          </kbd>
        </button>

        {/* Scrollable Navigation */}
        <div className="relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden pr-1 pb-5 [scrollbar-width:thin] [scrollbar-color:#45405F_transparent]">
          <div className="mb-3 flex items-center justify-between px-3">
            <span className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#B4B9D2]">
              Workspace
            </span>
            <span className="text-[9px] font-semibold text-[#9299B9]">01</span>
          </div>

          <nav className="flex flex-col gap-2">
            {mainMenu.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/"}
                  className={navClass}
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={18}
                        className="shrink-0"
                        strokeWidth={isActive ? 2.5 : 1.9}
                      />

                      <span className="min-w-0 flex-1 truncate">{item.name}</span>

                      {item.count && (
                        <span
                          className={`shrink-0 rounded-md px-2 py-1 text-[9px] font-bold ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-[#41415D] text-[#E1E3F1]"
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Management */}
          <div className="mb-3 mt-9 flex items-center justify-between px-3">
            <span className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#B4B9D2]">
              Management
            </span>
            <span className="text-[9px] font-semibold text-[#9299B9]">02</span>
          </div>

          <nav className="flex flex-col gap-2">
            {manageMenu.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink key={item.name} to={item.path} className={navClass}>
                  <Icon size={18} className="shrink-0" strokeWidth={1.9} />
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="relative mt-3 shrink-0">
          {/* Upgrade Card */}
          <div className="relative mb-4 overflow-hidden rounded-2xl border border-[#7054BD]/40 bg-gradient-to-br from-[#4930A0] via-[#382A79] to-[#292D60] p-3.5">
            <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#A77AFF]/30 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-24 rounded-full bg-[#4385FF]/25 blur-2xl" />

            <div className="relative mb-2 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#FFD36B] to-[#FF8A39] text-white">
              <Crown size={16} fill="white" />
            </div>

            <p className="relative text-[12px] font-bold text-white">
              Unlock your potential
            </p>

            <p className="relative mt-1 text-[10px] leading-relaxed text-[#E0DDFB]">
              Upgrade your workspace and get more done with Flowzen Pro.
            </p>

            <button
              type="button"
              className="relative mt-2.5 flex h-9 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#A16BFF] to-[#6D63FF] text-[10px] font-bold text-white shadow-lg transition hover:brightness-110"
            >
              <Sparkles size={13} />
              Explore Pro
            </button>
          </div>

          {/* Bottom Navigation */}
          <div className="space-y-1 border-t border-[#292A45] pt-3">
            <NavLink to="/settings" className={navClass}>
              <Settings size={17} className="shrink-0" />
              <span>Settings</span>
            </NavLink>

            <button
              type="button"
              className="flex min-h-[43px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[12px] font-semibold text-[#C4C8DE] transition hover:bg-[#35304F] hover:text-white"
            >
              <CircleHelp size={17} className="shrink-0" />
              <span>Help & Support</span>
              <MessageCircle
                size={13}
                className="ml-auto shrink-0 text-[#AEB4D0]"
              />
            </button>
          </div>

          {/* Profile */}
          <div className="mt-3 flex items-center gap-3 border-t border-[#292A45] pt-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFB46B] to-[#F05DAB] text-xs font-extrabold text-white">
              SA
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#191A30] bg-[#35DBA0]" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-bold text-white">
                Syed Ahmed
              </p>
              <p className="mt-1 truncate text-[10px] text-[#C0C5DC]">
                Workspace Admin
              </p>
            </div>

            <button
              type="button"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#C4C8DE] transition hover:bg-white/10 hover:text-white"
            >
              <MoreHorizontal size={17} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  export default Sidebar;
