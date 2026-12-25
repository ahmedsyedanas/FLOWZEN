import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Clock3,
  Play,
  Pause,
  Square,
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  CalendarDays,
  Timer,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "flowzen_time_entries";
const TIMER_KEY = "flowzen_active_timer";
const PROJECTS_KEY = "flowzen_projects";

const todayString = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

const formatDuration = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const formatHours = (seconds) => `${(seconds / 3600).toFixed(1)}h`;

const getMonday = (date = new Date()) => {
  const result = new Date(date);
  const day = result.getDay();
  result.setDate(result.getDate() + (day === 0 ? 6 : day - 1));
  result.setHours(0, 0, 0, 0);
  return result;
};

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const initialEntries = [
  {
    id: 1,
    description: "Dashboard UI development",
    project: "Website Redesign",
    projectId: "",
    task: "Dashboard Components",
    date: todayString(),
    startTime: "09:00",
    duration: 5400,
    billable: true,
  },
  {
    id: 2,
    description: "API integration and testing",
    project: "Mobile App Development",
    projectId: "",
    task: "API Integration",
    date: todayString(),
    startTime: "11:30",
    duration: 3600,
    billable: true,
  },
];

function TimeTracking() {
  const [entries, setEntries] = useState(() =>
    readStorage(STORAGE_KEY, initialEntries),
  );

  const [activeTimer, setActiveTimer] = useState(() =>
    readStorage(TIMER_KEY, null),
  );

  const [now, setNow] = useState(Date.now());
  const [projects, setProjects] = useState(() => readStorage(PROJECTS_KEY, []));

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [form, setForm] = useState({
    description: "",
    project: "",
    projectId: "",
    task: "",
    date: todayString(),
    startTime: "09:00",
    duration: "60",
    billable: true,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      toast.error("Unable to save time entries. Storage may be full.");
    }
  }, [entries]);

  useEffect(() => {
    try {
      if (activeTimer) {
        localStorage.setItem(TIMER_KEY, JSON.stringify(activeTimer));
      } else {
        localStorage.removeItem(TIMER_KEY);
      }
    } catch {
      toast.error("Unable to save the active timer.");
    }
  }, [activeTimer]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
      setProjects(readStorage(PROJECTS_KEY, []));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const activeSeconds = activeTimer
    ? activeTimer.accumulated +
      (activeTimer.running
        ? Math.max(0, Math.floor((now - activeTimer.startedAt) / 1000))
        : 0)
    : 0;

  const weekStart = getMonday();

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + index);
      return date;
    });
  }, []);

  const todayEntries = entries.filter((entry) => entry.date === todayString());

  const todaySeconds = todayEntries.reduce(
    (total, entry) => total + Number(entry.duration || 0),
    0,
  );

  const weeklySeconds = entries
    .filter((entry) => {
      const date = new Date(`${entry.date}T12:00:00`);
      return (
        date >= weekStart &&
        date <=
          new Date(
            `${getDateKey(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6))}T23:59:59`,
          )
      );
    })
    .reduce((total, entry) => total + Number(entry.duration || 0), 0);

  const weeklyBillable = entries
    .filter((entry) => {
      const date = new Date(`${entry.date}T12:00:00`);
      return (
        date >= weekStart &&
        date <=
          new Date(
            `${getDateKey(new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6))}T23:59:59`,
          ) &&
        entry.billable
      );
    })
    .reduce((total, entry) => total + Number(entry.duration || 0), 0);

  const filteredEntries = [...entries]
    .filter((entry) => {
      const matchesSearch =
        entry.description.toLowerCase().includes(search.toLowerCase()) ||
        entry.project.toLowerCase().includes(search.toLowerCase()) ||
        entry.task.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Billable" && entry.billable) ||
        (filter === "Non-billable" && !entry.billable);

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) =>
      `${b.date} ${b.startTime}`.localeCompare(`${a.date} ${a.startTime}`),
    );

  const weekDayStats = weekDates.map((date) => {
    const key = getDateKey(date);
    const seconds = entries
      .filter((entry) => entry.date === key)
      .reduce((total, entry) => total + Number(entry.duration || 0), 0);

    return {
      date,
      seconds,
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
    };
  });

  const weekMaximum = Math.max(1, ...weekDayStats.map((day) => day.seconds));

  const openCreateModal = () => {
    setEditingEntry(null);
    setForm({
      description: "",
      project: projects[0]?.name || "",
      projectId: projects[0]?.id || "",
      task: "",
      date: todayString(),
      startTime: "09:00",
      duration: "60",
      billable: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setForm({
      description: entry.description,
      project: entry.project,
      projectId: entry.projectId || "",
      task: entry.task,
      date: entry.date,
      startTime: entry.startTime,
      duration: String(Math.round(entry.duration / 60)),
      billable: entry.billable,
    });
    setIsModalOpen(true);
  };

  const startTimer = () => {
    if (activeTimer) return;

    setActiveTimer({
      description: "",
      project: projects[0]?.name || "",
      projectId: projects[0]?.id || "",
      task: "",
      startedAt: Date.now(),
      accumulated: 0,
      running: true,
      billable: true,
    });

    toast.success("Timer started. Let's get productive!");
  };

  const pauseTimer = () => {
    if (!activeTimer || !activeTimer.running) return;

    const elapsed = Math.max(
      0,
      Math.floor((Date.now() - activeTimer.startedAt) / 1000),
    );

    setActiveTimer({
      ...activeTimer,
      accumulated: activeTimer.accumulated + elapsed,
      running: false,
      startedAt: null,
    });

    toast("Timer paused.", { icon: "⏸️" });
  };

  const resumeTimer = () => {
    if (!activeTimer || activeTimer.running) return;

    setActiveTimer({
      ...activeTimer,
      startedAt: Date.now(),
      running: true,
    });

    toast.success("Timer resumed.");
  };

  const stopTimer = () => {
    if (!activeTimer) return;

    const duration =
      activeTimer.accumulated +
      (activeTimer.running
        ? Math.max(0, Math.floor((Date.now() - activeTimer.startedAt) / 1000))
        : 0);

    if (duration > 0) {
      const date = new Date(activeTimer.startedAt || Date.now());
      const start = new Date(Date.now() - duration * 1000);

      const entry = {
        id: Date.now(),
        description: activeTimer.description.trim() || "Tracked work",
        project: activeTimer.project || "General",
        projectId: activeTimer.projectId || "",
        task: activeTimer.task || "General task",
        date: getDateKey(date),
        startTime: `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`,
        duration,
        billable: activeTimer.billable,
      };

      setEntries((current) => [entry, ...current]);
      toast.success("Time entry saved successfully.");
    } else {
      toast("Timer stopped. No time was recorded.", { icon: "ℹ️" });
    }

    setActiveTimer(null);
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.description.trim()) {
      toast.error("Please enter a description.");
      return;
    }

    if (!Number.isFinite(Number(form.duration)) || Number(form.duration) <= 0) {
      toast.error("Please enter a valid duration.");
      return;
    }

    const selectedProject = projects.find(
      (project) => String(project.id) === String(form.projectId),
    );

    const entry = {
      id: editingEntry?.id || Date.now(),
      ...form,
      project: selectedProject?.name || form.project || "General",
      projectId: form.projectId,
      duration: Number(form.duration) * 60,
      description: form.description.trim(),
      billable: Boolean(form.billable),
    };

    setEntries((current) =>
      editingEntry
        ? current.map((item) => (item.id === editingEntry.id ? entry : item))
        : [entry, ...current],
    );

    setIsModalOpen(false);
    setEditingEntry(null);

    toast.success(
      editingEntry
        ? "Time entry updated successfully."
        : "Time entry added successfully.",
    );
  };

  const deleteEntry = (id) => {
    setEntries((current) => current.filter((entry) => entry.id !== id));
    toast.success("Time entry deleted.");
  };

  const requestDeleteEntry = (entry) => {
    toast.custom(
      (t) => (
        <div className="w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#3A3C5C] bg-[#191A30] p-4 shadow-2xl shadow-black/40">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
              <Trash2 size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-white">
                Delete time entry?
              </h3>

              <p className="mt-1 break-words text-xs leading-5 text-[#A2A6C0]">
                Are you sure you want to delete{" "}
                <span className="font-bold text-white">
                  {entry.description}
                </span>
                ? This action cannot be undone.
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
                deleteEntry(entry.id);
              }}
              className="flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity,
        position: "bottom-right",
      },
    );
  };

  const updateTimerField = (field, value) => {
    setActiveTimer((current) =>
      current ? { ...current, [field]: value } : current,
    );
  };

  return (
    <div className="space-y-7 pb-10 text-[#F4F4FB]">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-[#9296B5]">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-[#C4C8DE]">Time Tracking</span>
          </div>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight">
            Time Tracking
          </h1>
          <p className="mt-1 text-sm text-[#9296B5]">
            Track your work hours and stay productive.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110"
        >
          <Plus size={18} />
          Add Time Entry
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Tracked Today",
            value: formatHours(
              todaySeconds + (activeTimer ? activeSeconds : 0),
            ),
            icon: Clock3,
            color: "bg-violet-500/15 text-violet-300",
          },
          {
            label: "This Week",
            value: formatHours(weeklySeconds),
            icon: CalendarDays,
            color: "bg-blue-500/15 text-blue-300",
          },
          {
            label: "Billable Hours",
            value: formatHours(weeklyBillable),
            icon: TrendingUp,
            color: "bg-emerald-500/15 text-emerald-300",
          },
          {
            label: "Time Entries",
            value: entries.length,
            icon: CheckCircle2,
            color: "bg-amber-500/15 text-amber-300",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5 shadow-lg shadow-black/10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#9296B5]">
                    {stat.label}
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold tracking-tight">
                    {stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Timer and summary */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <section className="relative overflow-hidden rounded-2xl border border-[#343052] bg-gradient-to-br from-[#252044] via-[#1D1D38] to-[#191A30] p-6 shadow-xl shadow-black/10 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                  <Timer size={20} />
                </span>

                <div>
                  <h2 className="font-heading text-lg font-extrabold">
                    Focus Timer
                  </h2>
                  <p className="text-xs text-[#9296B5]">
                    {activeTimer
                      ? "Your timer is active"
                      : "Ready when you are"}
                  </p>
                </div>
              </div>

              {activeTimer && (
                <span className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  {activeTimer.running ? "Recording" : "Paused"}
                </span>
              )}
            </div>

            <div className="my-9 text-center">
              <p className="font-mono text-5xl font-extrabold tracking-[0.08em] sm:text-6xl">
                {formatDuration(activeSeconds)}
              </p>

              <p className="mt-3 text-sm text-[#9296B5]">
                {activeTimer
                  ? activeTimer.description || "Work session in progress"
                  : "Start tracking your next task"}
              </p>
            </div>

            {activeTimer && (
              <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={activeTimer.description}
                  onChange={(e) =>
                    updateTimerField("description", e.target.value)
                  }
                  placeholder="What are you working on?"
                  className="rounded-xl border border-[#3A385C] bg-[#17172B]/70 px-4 py-3 text-sm text-white outline-none placeholder:text-[#777B9D] focus:border-violet-500"
                />

                <select
                  value={activeTimer.projectId}
                  onChange={(e) => {
                    const project = projects.find(
                      (item) => String(item.id) === e.target.value,
                    );

                    updateTimerField("projectId", e.target.value);
                    updateTimerField("project", project?.name || "");
                  }}
                  className="rounded-xl border border-[#3A385C] bg-[#17172B]/70 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option value="">General / No project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-3">
              {!activeTimer ? (
                <button
                  onClick={startTimer}
                  className="flex min-w-36 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110"
                >
                  <Play size={18} fill="currentColor" />
                  Start Timer
                </button>
              ) : (
                <>
                  {activeTimer.running ? (
                    <button
                      onClick={pauseTimer}
                      className="flex items-center justify-center gap-2 rounded-xl border border-amber-400/20 bg-amber-400/10 px-6 py-3.5 text-sm font-bold text-amber-300 transition hover:bg-amber-400/20"
                    >
                      <Pause size={17} />
                      Pause
                    </button>
                  ) : (
                    <button
                      onClick={resumeTimer}
                      className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-6 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
                    >
                      <Play size={17} fill="currentColor" />
                      Resume
                    </button>
                  )}

                  <button
                    onClick={stopTimer}
                    className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 px-6 py-3.5 text-sm font-bold text-rose-300 transition hover:bg-rose-400/20"
                  >
                    <Square size={16} fill="currentColor" />
                    Stop & Save
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Weekly overview */}
        <section className="rounded-2xl border border-[#292A45] bg-[#191A30] p-6 shadow-lg shadow-black/10">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-extrabold">
                Weekly Overview
              </h2>
              <p className="mt-1 text-xs text-[#9296B5]">
                Your tracked time this week
              </p>
            </div>

            <span className="rounded-lg bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-300">
              {formatHours(weeklySeconds)}
            </span>
          </div>

          <div className="flex h-48 items-end justify-between gap-2">
            {weekDayStats.map((day) => {
              const height = day.seconds
                ? Math.max(8, (day.seconds / weekMaximum) * 100)
                : 4;

              return (
                <div
                  key={getDateKey(day.date)}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                >
                  <span className="text-[10px] font-bold text-[#9296B5]">
                    {day.seconds ? formatHours(day.seconds) : "—"}
                  </span>

                  <div className="flex h-[115px] w-full items-end justify-center rounded-t-lg bg-[#252642]">
                    <div
                      style={{ height: `${height}%` }}
                      className={`w-full max-w-8 rounded-t-lg transition-all duration-500 ${
                        getDateKey(day.date) === todayString()
                          ? "bg-gradient-to-t from-[#5936D9] to-[#A78BFA]"
                          : "bg-gradient-to-t from-[#45407A] to-[#8170C9]"
                      }`}
                    />
                  </div>

                  <span
                    className={`text-xs font-bold ${
                      getDateKey(day.date) === todayString()
                        ? "text-violet-300"
                        : "text-[#9296B5]"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#292A45] pt-4">
            <span className="text-xs text-[#9296B5]">Weekly billable time</span>
            <span className="text-sm font-extrabold text-emerald-300">
              {formatHours(weeklyBillable)}
            </span>
          </div>
        </section>
      </div>

      {/* Time entries */}
      <section className="overflow-hidden rounded-2xl border border-[#292A45] bg-[#191A30] shadow-lg shadow-black/10">
        <div className="flex flex-col justify-between gap-4 border-b border-[#292A45] p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-lg font-extrabold">
              Time Entries
            </h2>
            <p className="mt-1 text-xs text-[#9296B5]">
              Review and manage your recorded work sessions.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777B9D]"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search entries..."
                className="w-full rounded-xl border border-[#343653] bg-[#22243D] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-[#777B9D] focus:border-violet-500 sm:w-52"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-[#343653] bg-[#22243D] px-3 py-2.5 text-sm text-[#D8DAEC] outline-none focus:border-violet-500"
            >
              <option>All</option>
              <option>Billable</option>
              <option>Non-billable</option>
            </select>
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#252642] text-[#9296B5]">
              <Clock3 size={25} />
            </div>

            <h3 className="text-sm font-bold">No time entries found</h3>

            <p className="mt-1 text-xs text-[#9296B5]">
              Start a timer or add a manual time entry.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-[#20213A]">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-[#9296B5]">
                  <th className="px-5 py-4">Description</th>
                  <th className="px-5 py-4">Project / Task</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Duration</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#292A45]">
                {filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition hover:bg-[#22243D]/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/10 text-violet-300">
                          <Clock3 size={17} />
                        </span>

                        <div>
                          <p className="text-sm font-bold text-[#F4F4FB]">
                            {entry.description}
                          </p>
                          <p className="mt-1 text-xs text-[#9296B5]">
                            Started at {entry.startTime}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-[#D8DAEC]">
                        {entry.project}
                      </p>
                      <p className="mt-1 text-xs text-[#9296B5]">
                        {entry.task}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#C4C8DE]">
                      {new Date(`${entry.date}T12:00:00`).toLocaleDateString(
                        "en-US",
                        { day: "numeric", month: "short", year: "numeric" },
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-mono text-sm font-bold text-white">
                        {formatDuration(entry.duration)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          entry.billable
                            ? "bg-emerald-500/10 text-emerald-300"
                            : "bg-[#343653] text-[#B9BDD5]"
                        }`}
                      >
                        {entry.billable ? "Billable" : "Non-billable"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEditModal(entry)}
                          title="Edit entry"
                          className="rounded-lg p-2 text-[#9296B5] transition hover:bg-violet-500/10 hover:text-violet-300"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => requestDeleteEntry(entry)}
                          title="Delete entry"
                          className="rounded-lg p-2 text-[#9296B5] transition hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#292A45] px-5 py-4">
          <p className="text-xs text-[#9296B5]">
            Showing {filteredEntries.length} of {entries.length} entries
          </p>

          <p className="text-xs font-bold text-[#C4C8DE]">
            Total:{" "}
            {formatHours(
              filteredEntries.reduce((sum, item) => sum + item.duration, 0),
            )}
          </p>
        </div>
      </section>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#343653] bg-[#191A30] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-xl font-extrabold">
                  {editingEntry ? "Edit Time Entry" : "Add Time Entry"}
                </h2>

                <p className="mt-1 text-xs text-[#9296B5]">
                  Record your work hours manually.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-[#9296B5] transition hover:bg-[#292A45] hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Description *
                </label>

                <input
                  required
                  autoFocus
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="What did you work on?"
                  className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none placeholder:text-[#777B9D] focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Project
                </label>

                <select
                  value={form.projectId}
                  onChange={(e) => {
                    const project = projects.find(
                      (item) => String(item.id) === e.target.value,
                    );

                    setForm({
                      ...form,
                      projectId: e.target.value,
                      project: project?.name || "",
                    });
                  }}
                  className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option value="">General / No project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Task
                </label>

                <input
                  value={form.task}
                  onChange={(e) => setForm({ ...form, task: e.target.value })}
                  placeholder="Task name (optional)"
                  className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none placeholder:text-[#777B9D] focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Date
                  </label>

                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-3 py-3 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Start Time
                  </label>

                  <input
                    type="time"
                    required
                    value={form.startTime}
                    onChange={(e) =>
                      setForm({ ...form, startTime: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-3 py-3 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Duration (min)
                  </label>

                  <input
                    type="number"
                    min="1"
                    required
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-3 py-3 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#343653] bg-[#22243D] p-4">
                <input
                  type="checkbox"
                  checked={form.billable}
                  onChange={(e) =>
                    setForm({ ...form, billable: e.target.checked })
                  }
                  className="h-4 w-4 accent-violet-500"
                />

                <span>
                  <span className="block text-sm font-bold text-[#F4F4FB]">
                    Billable time
                  </span>
                  <span className="mt-1 block text-xs text-[#9296B5]">
                    Mark this entry as billable work.
                  </span>
                </span>
              </label>

              <div className="flex justify-end gap-3 border-t border-[#292A45] pt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-[#343653] px-5 py-2.5 text-sm font-bold text-[#C4C8DE] transition hover:bg-[#292A45]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
                >
                  {editingEntry ? "Save Changes" : "Add Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TimeTracking;
