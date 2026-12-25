import { useMemo, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Filter,
  FolderKanban,
  ListTodo,
  PieChart as PieChartIcon,
  TrendingUp,
  Zap,
  AlertCircle,
} from "lucide-react";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = {
  completed: "#22C58B",
  progress: "#8B6CFF",
  review: "#F5B942",
  todo: "#64748B",
  primary: "#8B6CFF",
  secondary: "#38BDF8",
};

const STORAGE = {
  projects: "flowzen_projects",
  team: "flowzen_team_members",
};

function readStorage(key) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : [];
  } catch {
    return [];
  }
}

function getInitials(value = "") {
  if (!value) return "NA";

  return String(value)
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function normalizeStatus(status = "") {
  const value = String(status).toLowerCase().trim();

  if (["done", "completed", "complete"].includes(value)) return "Completed";

  if (["in progress", "in-progress", "progress", "active"].includes(value)) {
    return "In Progress";
  }

  if (["review", "in review", "in-review"].includes(value)) return "In Review";

  return "To Do";
}

function getTaskRecords(project) {
  if (Array.isArray(project.taskRecords)) return project.taskRecords;
  if (Array.isArray(project.tasks)) return project.tasks;

  const total = Number(project.tasks) || 0;
  const completed = Number(project.completed) || 0;

  return Array.from({ length: total }, (_, index) => ({
    id: `${project.id || project.name}-${index}`,
    status: index < completed ? "Done" : "To Do",
  }));
}

function getProjectProgress(project, tasks) {
  if (tasks.length > 0) {
    const completed = tasks.filter(
      (task) => normalizeStatus(task.status) === "Completed",
    ).length;

    return Math.round((completed / tasks.length) * 100);
  }

  return Math.min(100, Math.max(0, Number(project.progress) || 0));
}

function StatCard({ title, value, subtitle, icon: Icon, color, trend }) {
  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#7547FF]/50">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--text-secondary)]">
            {title}
          </p>
          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {value}
          </h3>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)]">
          {trend === "up" ? (
            <ArrowUpRight size={14} className="text-emerald-500" />
          ) : (
            <ArrowDownRight size={14} className="text-[var(--text-muted)]" />
          )}
          {subtitle}
        </span>
      </div>
    </div>
  );
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 className="font-heading text-base font-extrabold text-[var(--text-primary)]">
          {title}
        </h3>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
      {action}
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-[var(--border-color)] bg-[var(--card-bg)] px-4 py-3 shadow-xl">
      <p className="mb-2 text-xs font-bold text-[var(--text-primary)]">
        {label}
      </p>

      {payload.map((item) => (
        <div key={item.dataKey} className="flex items-center gap-2 py-1">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: item.color }}
          />
          <span className="text-xs text-[var(--text-secondary)]">
            {item.name}
          </span>
          <span className="ml-auto text-xs font-bold text-[var(--text-primary)]">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function Reports() {
  const [period, setPeriod] = useState("All time");
  const [reportType, setReportType] = useState("Overview");
  const [showFilters, setShowFilters] = useState(false);
  const [projectFilter, setProjectFilter] = useState("All projects");
  const [refreshKey, setRefreshKey] = useState(0);

  const theme = document.documentElement.dataset.theme || "dark";
  const chartGrid = theme === "light" ? "#E5E7EB" : "#30314D";
  const chartText = "var(--text-secondary)";

  const projects = useMemo(() => {
    return readStorage(STORAGE.projects).map((project) => {
      const tasks = getTaskRecords(project);

      return {
        ...project,
        reportTasks: tasks,
        totalTasks: tasks.length,
        completedTasks: tasks.filter(
          (task) => normalizeStatus(task.status) === "Completed",
        ).length,
        progress: getProjectProgress(project, tasks),
      };
    });
  }, [refreshKey]);

  const team = useMemo(() => readStorage(STORAGE.team), [refreshKey]);

  const allTasks = useMemo(
    () =>
      projects.flatMap((project) =>
        project.reportTasks.map((task) => ({
          ...task,
          projectName: project.name || project.title || "Untitled project",
        })),
      ),
    [projects],
  );

  const filteredProjects = useMemo(() => {
    if (projectFilter === "All projects") return projects;

    return projects.filter(
      (project) => (project.name || project.title) === projectFilter,
    );
  }, [projects, projectFilter]);

  const filteredTasks = useMemo(() => {
    if (projectFilter === "All projects") return allTasks;

    return allTasks.filter((task) => task.projectName === projectFilter);
  }, [allTasks, projectFilter]);

  const taskStats = useMemo(() => {
    const total = filteredTasks.length;

    const completed = filteredTasks.filter(
      (task) => normalizeStatus(task.status) === "Completed",
    ).length;

    const inProgress = filteredTasks.filter(
      (task) => normalizeStatus(task.status) === "In Progress",
    ).length;

    const review = filteredTasks.filter(
      (task) => normalizeStatus(task.status) === "In Review",
    ).length;

    const todo = filteredTasks.filter(
      (task) => normalizeStatus(task.status) === "To Do",
    ).length;

    return {
      total,
      completed,
      inProgress,
      review,
      todo,
      rate: total ? Math.round((completed / total) * 100) : 0,
    };
  }, [filteredTasks]);

  const statusData = useMemo(() => {
    const total = taskStats.total || 1;

    return [
      {
        name: "Completed",
        value: taskStats.completed,
        percentage: Math.round((taskStats.completed / total) * 100),
        color: COLORS.completed,
      },
      {
        name: "In Progress",
        value: taskStats.inProgress,
        percentage: Math.round((taskStats.inProgress / total) * 100),
        color: COLORS.progress,
      },
      {
        name: "In Review",
        value: taskStats.review,
        percentage: Math.round((taskStats.review / total) * 100),
        color: COLORS.review,
      },
      {
        name: "To Do",
        value: taskStats.todo,
        percentage: Math.round((taskStats.todo / total) * 100),
        color: COLORS.todo,
      },
    ].filter((item) => item.value > 0);
  }, [taskStats]);

  const projectChartData = useMemo(
    () =>
      filteredProjects.map((project) => ({
        name: project.name || project.title || "Untitled",
        completed: project.completedTasks,
        remaining: Math.max(0, project.totalTasks - project.completedTasks),
        total: project.totalTasks,
      })),
    [filteredProjects],
  );

  const teamPerformance = useMemo(
    () =>
      team.map((member) => {
        const memberName = member.name || "Unknown member";
        const initials = getInitials(memberName);

        const assignedTasks = allTasks.filter((task) => {
          const assignee =
            task.assignee ||
            task.assignedTo ||
            task.assigneeName ||
            task.member ||
            "";

          const assigneeId = task.assigneeId || "";

          return (
            String(assignee).toLowerCase() === memberName.toLowerCase() ||
            String(assignee).toLowerCase() === initials.toLowerCase() ||
            String(assigneeId) === String(member.id)
          );
        });

        const completed = assignedTasks.filter(
          (task) => normalizeStatus(task.status) === "Completed",
        ).length;

        const efficiency = assignedTasks.length
          ? Math.round((completed / assignedTasks.length) * 100)
          : 0;

        return {
          ...member,
          name: memberName,
          role:
            member.role ||
            member.position ||
            member.department ||
            "Team member",
          initials,
          assigned: assignedTasks.length,
          completed,
          efficiency,
        };
      }),
    [team, allTasks],
  );

  const overallEfficiency = useMemo(() => {
    const assigned = teamPerformance.reduce(
      (sum, member) => sum + member.assigned,
      0,
    );

    const completed = teamPerformance.reduce(
      (sum, member) => sum + member.completed,
      0,
    );

    return assigned ? Math.round((completed / assigned) * 100) : 0;
  }, [teamPerformance]);

  const projectNames = projects.map(
    (project) => project.name || project.title || "Untitled project",
  );

  const exportCSV = () => {
    const rows = [
      ["FLOWZEN PERFORMANCE REPORT"],
      ["Report type", reportType],
      ["Reporting range", period],
      [],
      ["PROJECT PERFORMANCE"],
      ["Project", "Total tasks", "Completed tasks", "Progress"],
      ...filteredProjects.map((project) => [
        project.name || project.title || "Untitled",
        project.totalTasks,
        project.completedTasks,
        `${project.progress}%`,
      ]),
      [],
      ["TASK DISTRIBUTION"],
      ["Status", "Tasks"],
      ["Completed", taskStats.completed],
      ["In Progress", taskStats.inProgress],
      ["In Review", taskStats.review],
      ["To Do", taskStats.todo],
      [],
      ["TEAM PERFORMANCE"],
      ["Name", "Role", "Assigned tasks", "Completed tasks", "Efficiency"],
      ...teamPerformance.map((member) => [
        member.name,
        member.role,
        member.assigned,
        member.completed,
        `${member.efficiency}%`,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => {
            const value = String(cell ?? "");
            return `"${value.replace(/"/g, '""')}"`;
          })
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "flowzen-performance-report.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const panelClass =
    "rounded-2xl border border-[var(--border-color)] bg-[var(--card-bg)]";

  const buttonClass =
    "rounded-xl border border-[var(--border-color)] bg-[var(--input-bg)] text-[var(--text-secondary)] transition hover:bg-[var(--card-hover)]";

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-[#8B6CFF]">Reports</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Reports & Analytics
          </h1>

          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Track your actual workspace performance and project progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              showFilters
                ? "border-[#7547FF]/50 bg-[#7547FF]/15 text-[#8B6CFF]"
                : `${buttonClass} px-4 py-2.5`
            }`}
          >
            <Filter size={16} />
            Filters
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7547FF]/20 transition hover:brightness-110"
          >
            <Download size={16} />
            Export Report
          </button>

          <button
            onClick={() => setRefreshKey((value) => value + 1)}
            className={`${buttonClass} px-3 py-2.5 text-sm font-semibold`}
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className={`${panelClass} flex flex-wrap items-end gap-4 p-4`}>
          <div>
            <label className="mb-2 block text-xs font-bold text-[var(--text-secondary)]">
              Project
            </label>

            <select
              value={projectFilter}
              onChange={(event) => setProjectFilter(event.target.value)}
              className="min-w-[220px] rounded-xl border border-[var(--border-color)] bg-[var(--input-bg)] px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none focus:border-[#7547FF]"
            >
              <option>All projects</option>
              {[...new Set(projectNames)].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setProjectFilter("All projects")}
            className="rounded-xl px-3 py-2.5 text-xs font-bold text-[#8B6CFF] transition hover:bg-[#7547FF]/10"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className={`${panelClass} flex gap-2 overflow-x-auto p-1.5`}>
        {["Overview", "Projects", "Team Performance"].map((type) => (
          <button
            key={type}
            onClick={() => setReportType(type)}
            className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-bold transition ${
              reportType === type
                ? "bg-gradient-to-r from-[#7547FF] to-[#5936D9] text-white shadow-lg shadow-[#7547FF]/20"
                : "text-[var(--text-secondary)] hover:bg-[var(--card-hover)] hover:text-[var(--text-primary)]"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Overview */}
      {reportType === "Overview" && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Tasks"
              value={taskStats.total}
              subtitle="Across selected projects"
              trend="up"
              icon={ListTodo}
              color="bg-[#7547FF]/15 text-[#8B6CFF]"
            />

            <StatCard
              title="Completed Tasks"
              value={taskStats.completed}
              subtitle={`${taskStats.rate}% completion rate`}
              trend="up"
              icon={CheckCircle2}
              color="bg-emerald-500/15 text-emerald-500"
            />

            <StatCard
              title="Active Projects"
              value={
                filteredProjects.filter((project) => project.progress < 100)
                  .length
              }
              subtitle={`${filteredProjects.length} projects total`}
              trend="up"
              icon={FolderKanban}
              color="bg-sky-500/15 text-sky-500"
            />

            <StatCard
              title="Team Efficiency"
              value={`${overallEfficiency}%`}
              subtitle={`${team.length} team members`}
              trend="up"
              icon={Zap}
              color="bg-amber-500/15 text-amber-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {[
              {
                title: "In Progress",
                value: taskStats.inProgress,
                icon: Clock3,
                color: "text-violet-500",
              },
              {
                title: "In Review",
                value: taskStats.review,
                icon: AlertCircle,
                color: "text-amber-500",
              },
              {
                title: "To Do",
                value: taskStats.todo,
                icon: ListTodo,
                color: "text-slate-500",
              },
              {
                title: "Completed",
                value: taskStats.completed,
                icon: CheckCircle2,
                color: "text-emerald-500",
              },
            ].map((item) => (
              <div
                key={item.title}
                className={`${panelClass} flex items-center gap-3 p-4`}
              >
                <item.icon size={19} className={item.color} />
                <div>
                  <p className="text-xl font-extrabold text-[var(--text-primary)]">
                    {item.value}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Project Performance */}
      {(reportType === "Overview" || reportType === "Projects") && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          <div className={`${panelClass} p-5 xl:col-span-3 sm:p-6`}>
            <SectionHeading
              title="Project Performance"
              description="Real progress calculated from project task records"
              action={
                <span className="rounded-lg bg-[#7547FF]/15 px-3 py-1.5 text-xs font-bold text-[#8B6CFF]">
                  {filteredProjects.length} Projects
                </span>
              }
            />

            <div className="space-y-6">
              {filteredProjects.map((project, index) => (
                <div key={project.id || project.name || index}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {project.name || project.title || "Untitled project"}
                      </p>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {project.completedTasks} of {project.totalTasks} tasks
                        completed
                      </p>
                    </div>

                    <span className="text-sm font-extrabold text-[var(--text-primary)]">
                      {project.progress}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--border-color)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#7547FF] to-[#A78BFA] transition-all duration-700"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              ))}

              {filteredProjects.length === 0 && (
                <p className="py-8 text-center text-sm text-[var(--text-secondary)]">
                  No projects found. Create a project to see its performance.
                </p>
              )}
            </div>
          </div>

          <div className={`${panelClass} p-5 xl:col-span-2 sm:p-6`}>
            <SectionHeading
              title="Task Distribution"
              description="Breakdown by current task status"
            />

            <div className="relative h-[230px]">
              {taskStats.total > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={66}
                        outerRadius={92}
                        paddingAngle={4}
                        stroke="none"
                      >
                        {statusData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          background: "var(--card-bg)",
                          border: "1px solid var(--border-color)",
                          borderRadius: "12px",
                          color: "var(--text-primary)",
                        }}
                        itemStyle={{ color: "var(--text-primary)" }}
                        labelStyle={{ color: "var(--text-secondary)" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-[var(--text-primary)]">
                      {taskStats.total}
                    </span>
                    <span className="mt-1 text-xs text-[var(--text-secondary)]">
                      Total tasks
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <PieChartIcon
                    size={32}
                    className="text-[var(--text-muted)]"
                  />
                  <p className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                    No task data
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Add tasks to your projects first.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              {[
                {
                  name: "Completed",
                  value: taskStats.completed,
                  color: COLORS.completed,
                },
                {
                  name: "In Progress",
                  value: taskStats.inProgress,
                  color: COLORS.progress,
                },
                {
                  name: "In Review",
                  value: taskStats.review,
                  color: COLORS.review,
                },
                { name: "To Do", value: taskStats.todo, color: COLORS.todo },
              ].map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: item.color }}
                  />
                  <span className="truncate text-xs text-[var(--text-secondary)]">
                    {item.name}
                  </span>
                  <span className="ml-auto text-xs font-bold text-[var(--text-primary)]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Project Task Chart */}
      {reportType === "Projects" && (
        <div className={`${panelClass} p-5 sm:p-6`}>
          <SectionHeading
            title="Completed vs Remaining Tasks"
            description="Task counts for each project"
          />

          <div className="h-[320px] w-full">
            {projectChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projectChartData}>
                  <defs>
                    <linearGradient
                      id="reportCompleted"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#7547FF"
                        stopOpacity={0.35}
                      />
                      <stop offset="100%" stopColor="#7547FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke={chartGrid}
                    strokeDasharray="4 4"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: chartText, fontSize: 11 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: chartText, fontSize: 11 }}
                  />

                  <Tooltip content={<CustomTooltip />} />

                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="Completed"
                    stroke="#8B6CFF"
                    strokeWidth={3}
                    fill="url(#reportCompleted)"
                  />

                  <Area
                    type="monotone"
                    dataKey="remaining"
                    name="Remaining"
                    stroke="#38BDF8"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-[var(--text-secondary)]">
                No project data available.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Team Performance */}
      {(reportType === "Overview" || reportType === "Team Performance") && (
        <div className={`${panelClass} p-5 sm:p-6`}>
          <SectionHeading
            title="Team Performance"
            description="Task contribution based on assigned project tasks"
            action={
              <span className="rounded-lg bg-[#7547FF]/15 px-3 py-1.5 text-xs font-bold text-[#8B6CFF]">
                {teamPerformance.length} Members
              </span>
            }
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  <th className="pb-4 pr-4">Team member</th>
                  <th className="pb-4 pr-4">Assigned tasks</th>
                  <th className="pb-4 pr-4">Completed</th>
                  <th className="pb-4 pr-4">Efficiency</th>
                  <th className="pb-4">Performance</th>
                </tr>
              </thead>

              <tbody>
                {teamPerformance.map((member, index) => (
                  <tr
                    key={member.id || member.email || member.name || index}
                    className="border-b border-[var(--border-color)] last:border-0"
                  >
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7547FF]/15 text-xs font-extrabold text-[#8B6CFF]">
                          {member.initials}
                        </div>

                        <div>
                          <p className="text-sm font-bold text-[var(--text-primary)]">
                            {member.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {member.role}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 pr-4 text-sm font-bold text-[var(--text-secondary)]">
                      {member.assigned}
                    </td>

                    <td className="py-4 pr-4 text-sm font-bold text-emerald-500">
                      {member.completed}
                    </td>

                    <td className="py-4 pr-4">
                      <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-xs font-bold text-emerald-500">
                        {member.assigned ? `${member.efficiency}%` : "—"}
                      </span>
                    </td>

                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-[var(--border-color)]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#7547FF] to-[#22C58B]"
                            style={{ width: `${member.efficiency}%` }}
                          />
                        </div>

                        <span className="text-xs font-bold text-[var(--text-secondary)]">
                          {member.assigned ? `${member.efficiency}%` : "N/A"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {teamPerformance.length === 0 && (
              <p className="py-10 text-center text-sm text-[var(--text-secondary)]">
                No team members found. Add members in the Team section.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Insights */}
      {reportType === "Overview" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#7547FF] to-[#4930B8] p-6 text-white shadow-lg shadow-[#7547FF]/15">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
            <div className="absolute -bottom-16 right-20 h-40 w-40 rounded-full bg-white/5" />

            <div className="relative">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <TrendingUp size={21} />
              </div>

              <p className="text-sm font-semibold text-white/75">
                Workspace productivity
              </p>

              <h3 className="mt-2 text-4xl font-extrabold">
                {taskStats.rate}%
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-white/75">
                Your workspace has completed {taskStats.completed} out of{" "}
                {taskStats.total} recorded tasks.
              </p>

              <div className="mt-6 flex items-center gap-2 text-xs font-bold text-white">
                <Activity size={15} />
                Based on current project task records
              </div>
            </div>
          </div>

          <div className={`${panelClass} p-6`}>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
                <Zap size={21} />
              </div>

              <div>
                <h3 className="font-heading text-base font-extrabold text-[var(--text-primary)]">
                  Key Insights
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Current workspace highlights
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    Task completion
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                    {taskStats.completed} tasks have been completed out of{" "}
                    {taskStats.total} recorded tasks.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    Tasks needing attention
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                    {taskStats.review} tasks are waiting for review and{" "}
                    {taskStats.todo} are still in the To Do stage.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-violet-500" />
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">
                    Team overview
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                    {team.length} team members are registered in your workspace.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-col items-center justify-between gap-2 border-t border-[var(--border-color)] pt-5 sm:flex-row">
        <p className="text-xs text-[var(--text-muted)]">
          FLOWZEN Analytics · Workspace data
        </p>

        <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <CalendarDays size={13} />
          Current workspace overview
        </p>
      </div>
    </div>
  );
}

export default Reports;
