import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  CheckCircle2,
  Users,
  Target,
  ArrowUpRight,
  Sparkles,
  ChevronRight,
  Settings2,
  X,
  RotateCcw,
  TrendingUp,
  Zap,
} from "lucide-react";

import ProjectOverview from "../../components/ui/ProjectOverview";
import TaskActivity from "../../components/ui/TaskActivity";
import ProductivityChart from "../../components/ui/ProductivityChart";

const defaultWidgets = {
  stats: true,
  productivity: true,
  weeklyGoal: true,
  insight: true,
  projects: true,
  activity: true,
  banner: true,
};

const widgetLabels = {
  stats: "Statistics Cards",
  productivity: "Productivity Chart",
  weeklyGoal: "Weekly Productivity Goal",
  insight: "Workspace Insight",
  projects: "Project Overview",
  activity: "Recent Activity",
  banner: "Progress Banner",
};

const readStorage = (key) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const getTaskStats = (projects) => {
  let total = 0;
  let completed = 0;

  projects.forEach((project) => {
    const tasks = project.taskRecords || [];

    if (tasks.length > 0) {
      total += tasks.length;
      completed += tasks.filter(
        (task) =>
          task.status === "Done" ||
          task.status === "Completed" ||
          task.completed === true,
      ).length;
    } else {
      total += Number(project.tasks) || 0;
      completed += Number(project.completed) || 0;
    }
  });

  return {
    total,
    completed,
    productivity: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
};

function Dashboard() {
  const navigate = useNavigate();

  const [widgets, setWidgets] = useState(defaultWidgets);
  const [showCustomize, setShowCustomize] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const dashboardData = useMemo(() => {
    const projects = readStorage("flowzen_projects");
    const team = readStorage("flowzen_team_members");
    const taskStats = getTaskStats(projects);

    return {
      projects,
      team,
      totalProjects: projects.length,
      completedTasks: taskStats.completed,
      totalTasks: taskStats.total,
      teamMembers: team.length,
      productivity: taskStats.productivity,
    };
  }, [refreshKey]);

  const statCards = [
    {
      title: "Total Projects",
      value: dashboardData.totalProjects,
      change: "LIVE",
      description: "in your workspace",
      icon: FolderKanban,
      iconBg: "bg-violet-500/15",
      iconColor: "text-violet-500",
    },
    {
      title: "Completed Tasks",
      value: dashboardData.completedTasks,
      change: `${dashboardData.totalTasks} total`,
      description: "tracked project tasks",
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/15",
      iconColor: "text-emerald-500",
    },
    {
      title: "Team Members",
      value: dashboardData.teamMembers,
      change: "LIVE",
      description: "in your team",
      icon: Users,
      iconBg: "bg-sky-500/15",
      iconColor: "text-sky-500",
    },
    {
      title: "Productivity",
      value: `${dashboardData.productivity}%`,
      change: dashboardData.totalTasks > 0 ? "LIVE" : "NO DATA",
      description: "task completion rate",
      icon: Target,
      iconBg: "bg-amber-500/15",
      iconColor: "text-amber-500",
    },
  ];

  const weeklyTarget = 50;
  const weeklyCompleted = Math.min(dashboardData.completedTasks, weeklyTarget);

  const weeklyProgress = Math.min(
    Math.round((weeklyCompleted / weeklyTarget) * 100),
    100,
  );

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
        ? "Good afternoon"
        : "Good evening";

  const toggleWidget = (key) => {
    setWidgets((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const resetWidgets = () => {
    setWidgets(defaultWidgets);
  };

  return (
    <div
      className="-mx-4 -my-6 min-h-[calc(100vh-76px)] space-y-7 px-4 py-7 transition-colors duration-300 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 lg:py-8"
      style={{
        backgroundColor: "var(--app-bg)",
        color: "var(--text-primary)",
      }}
    >
      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-40" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>

            <p
              className="text-[10px] font-bold uppercase tracking-[2px]"
              style={{ color: "var(--text-muted)" }}
            >
              {today}
            </p>
          </div>

          <h1
            className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            {greeting}
            <span className="ml-2 text-violet-500">✦</span>
          </h1>

          <p
            className="mt-2 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Here's what's happening with your workspace today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setRefreshKey((key) => key + 1)}
            className="flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition hover:border-violet-400/40 hover:text-violet-500"
            style={{
              borderColor: "var(--border-color)",
              backgroundColor: "var(--card-bg)",
              color: "var(--text-secondary)",
            }}
          >
            <RotateCcw size={14} />
            Refresh
          </button>

          <button
            onClick={() => setShowCustomize(true)}
            className="group flex items-center gap-2 rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 py-2.5 text-xs font-bold text-violet-500 transition hover:border-violet-500/50 hover:bg-violet-500/15"
          >
            <Settings2 size={15} className="transition group-hover:rotate-45" />
            Customize Dashboard
          </button>
        </div>
      </section>

      {/* Statistics */}
      {widgets.stats && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="group relative overflow-hidden rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/30"
                style={{
                  borderColor: "var(--border-color)",
                  backgroundColor: "var(--card-bg)",
                }}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-500/[0.05] blur-2xl transition group-hover:bg-violet-500/[0.12]" />

                <div className="relative flex items-start justify-between">
                  <div>
                    <p
                      className="text-xs font-semibold"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {stat.title}
                    </p>

                    <h3
                      className="mt-3 font-heading text-3xl font-extrabold tracking-tight"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {stat.value}
                    </h3>
                  </div>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}
                  >
                    <Icon size={21} />
                  </div>
                </div>

                <div className="relative mt-5 flex items-center gap-2">
                  <span className="flex items-center gap-1 rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] font-bold text-emerald-500">
                    <TrendingUp size={11} />
                    {stat.change}
                  </span>

                  <span
                    className="text-[10px] font-medium"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {stat.description}
                  </span>
                </div>

                <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-violet-500 to-indigo-400 transition-all duration-500 group-hover:w-full" />
              </div>
            );
          })}
        </section>
      )}

      {/* Productivity and Insights */}
      {(widgets.productivity || widgets.weeklyGoal || widgets.insight) && (
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          {widgets.productivity && (
            <div className="min-w-0 xl:col-span-2">
              <ProductivityChart />
            </div>
          )}

          {(widgets.weeklyGoal || widgets.insight) && (
            <div className="flex flex-col gap-5">
              {widgets.weeklyGoal && (
                <div className="group relative flex-1 overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-[#7044E9] via-[#5635C9] to-[#35247D] p-6 text-white shadow-xl shadow-violet-950/20">
                  <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[25px] border-white/[0.07]" />
                  <div className="absolute -bottom-16 -right-4 h-40 w-40 rounded-full border-[20px] border-white/[0.07]" />
                  <div className="absolute right-20 top-24 h-20 w-20 rounded-full bg-violet-300/10 blur-2xl" />

                  <div className="relative">
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10">
                        <Target size={21} />
                      </div>

                      <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-extrabold tracking-wider text-violet-100">
                        THIS WEEK
                      </span>
                    </div>

                    <p className="mt-6 text-xs font-semibold text-violet-100">
                      Weekly productivity goal
                    </p>

                    <div className="mt-1 flex items-end gap-2">
                      <h3 className="font-heading text-4xl font-extrabold">
                        {weeklyProgress}%
                      </h3>

                      <span className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-emerald-200">
                        <TrendingUp size={12} />
                        LIVE
                      </span>
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-white to-violet-200 shadow-lg shadow-white/20 transition-all duration-700"
                        style={{ width: `${weeklyProgress}%` }}
                      />
                    </div>

                    <div className="mt-3 flex justify-between text-[10px] font-medium text-violet-100">
                      <span>
                        {weeklyCompleted} of {weeklyTarget} tasks completed
                      </span>
                      <span>{weeklyProgress}%</span>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-white/15 pt-4 text-[10px] font-semibold text-violet-100">
                      <Zap size={13} />
                      {weeklyProgress >= 100
                        ? "You've reached your weekly goal!"
                        : "Keep going towards your weekly goal!"}
                    </div>
                  </div>
                </div>
              )}

              {widgets.insight && (
                <div
                  className="relative overflow-hidden rounded-2xl border p-5 transition hover:border-violet-500/25"
                  style={{
                    borderColor: "var(--border-color)",
                    backgroundColor: "var(--card-bg)",
                  }}
                >
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet-500/[0.08] blur-3xl" />

                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 text-violet-500">
                        <Sparkles size={17} />
                      </div>

                      <div>
                        <p
                          className="text-xs font-extrabold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          Workspace Insight
                        </p>

                        <p className="mt-0.5 text-[9px] font-semibold text-violet-500">
                          WORKSPACE OVERVIEW
                        </p>
                      </div>
                    </div>

                    <p
                      className="mt-4 text-xs leading-6"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {dashboardData.totalTasks > 0
                        ? `Your workspace has completed ${dashboardData.completedTasks} out of ${dashboardData.totalTasks} tracked tasks. Your current completion rate is ${dashboardData.productivity}%.`
                        : "Start adding tasks to your projects to see your workspace productivity insights here."}
                    </p>

                    <button
                      onClick={() => navigate("/reports")}
                      className="mt-3 flex items-center gap-1 text-[11px] font-bold text-violet-500 transition hover:gap-2 hover:text-violet-400"
                    >
                      View insights
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Projects and Activity */}
      {(widgets.projects || widgets.activity) && (
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          {widgets.projects && (
            <div
              className={`min-w-0 ${widgets.activity ? "xl:col-span-3" : "xl:col-span-5"}`}
            >
              <ProjectOverview key={refreshKey} />
            </div>
          )}

          {widgets.activity && (
            <div
              className={`min-w-0 ${widgets.projects ? "xl:col-span-2" : "xl:col-span-5"}`}
            >
              <TaskActivity key={refreshKey} />
            </div>
          )}
        </section>
      )}

      {/* Bottom Banner */}
      {widgets.banner && (
        <section
          className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-emerald-500/20 p-5 sm:flex-row sm:items-center sm:p-6"
          style={{ backgroundColor: "var(--card-bg)" }}
        >
          <div className="absolute -right-10 -top-14 h-40 w-40 rounded-full bg-emerald-500/[0.08] blur-3xl" />

          <div className="relative flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <h3
                className="text-sm font-extrabold"
                style={{ color: "var(--text-primary)" }}
              >
                {dashboardData.completedTasks > 0
                  ? "You're making great progress!"
                  : "Your workspace is ready!"}
              </h3>

              <p
                className="mt-1 text-xs"
                style={{ color: "var(--text-secondary)" }}
              >
                {dashboardData.completedTasks} tasks completed across your
                projects.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/reports")}
            className="relative flex items-center gap-2 self-start rounded-lg border border-emerald-500/20 bg-emerald-500/[0.08] px-3 py-2 text-xs font-bold text-emerald-500 transition hover:bg-emerald-500/15 sm:self-auto"
          >
            View reports
            <ArrowUpRight size={15} />
          </button>
        </section>
      )}

      {/* Customize Dashboard Modal */}
      {showCustomize && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
          onClick={() => setShowCustomize(false)}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border shadow-2xl shadow-black/50"
            style={{
              borderColor: "var(--border-color)",
              backgroundColor: "var(--card-bg)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="relative overflow-hidden border-b p-6 sm:p-7"
              style={{
                borderColor: "var(--border-color)",
                background:
                  "linear-gradient(135deg, rgba(117,71,255,0.16), var(--card-bg))",
              }}
            >
              <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full border-[22px] border-violet-500/[0.08]" />

              <div className="relative flex items-start justify-between">
                <div>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-500">
                    <Settings2 size={20} />
                  </div>

                  <h2
                    className="font-heading text-xl font-extrabold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    Customize Dashboard
                  </h2>

                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Choose which sections appear on your overview.
                  </p>
                </div>

                <button
                  onClick={() => setShowCustomize(false)}
                  className="rounded-xl border p-2 transition hover:bg-violet-500/10 hover:text-violet-500"
                  style={{
                    borderColor: "var(--border-color)",
                    color: "var(--text-secondary)",
                  }}
                  aria-label="Close customization"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="max-h-[55vh] space-y-2 overflow-y-auto p-5 sm:p-6">
              {Object.entries(widgetLabels).map(([key, label]) => (
                <label
                  key={key}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3.5 transition ${
                    widgets[key]
                      ? "border-violet-500/30 bg-violet-500/[0.08]"
                      : "hover:border-violet-500/30"
                  }`}
                  style={
                    widgets[key]
                      ? {}
                      : {
                          borderColor: "var(--border-color)",
                          backgroundColor: "var(--input-bg)",
                        }
                  }
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        widgets[key]
                          ? "bg-violet-500 shadow-lg shadow-violet-500/40"
                          : "bg-gray-400"
                      }`}
                    />

                    <span
                      className="text-xs font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {label}
                    </span>
                  </div>

                  <input
                    type="checkbox"
                    checked={widgets[key]}
                    onChange={() => toggleWidget(key)}
                    className="h-4 w-4 cursor-pointer accent-violet-500"
                  />
                </label>
              ))}
            </div>

            <div
              className="flex items-center justify-between border-t px-5 py-4 sm:px-6"
              style={{
                borderColor: "var(--border-color)",
                backgroundColor: "var(--input-bg)",
              }}
            >
              <button
                onClick={resetWidgets}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition hover:bg-violet-500/10 hover:text-violet-500"
                style={{ color: "var(--text-secondary)" }}
              >
                <RotateCcw size={14} />
                Reset
              </button>

              <button
                onClick={() => setShowCustomize(false)}
                className="rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-violet-900/30 transition hover:brightness-110"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
