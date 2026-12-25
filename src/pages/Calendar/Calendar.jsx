import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Clock3,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  CalendarCheck,
  ListTodo,
  Users,
  FolderKanban,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "flowzen_calendar_events";
const PROJECTS_KEY = "flowzen_projects";
const TASKS_KEY = "flowzen_tasks";

const today = new Date();

const initialEvents = [
  {
    id: 1,
    title: "Website Redesign Review",
    date: "2026-12-26",
    time: "10:00",
    type: "Meeting",
    description: "Review the latest website redesign progress.",
  },
  {
    id: 2,
    title: "Product Launch",
    date: "2026-12-28",
    time: "13:30",
    type: "Deadline",
    description: "Final deadline for the product launch.",
  },
  {
    id: 3,
    title: "Team Standup",
    date: "2026-12-29",
    time: "09:00",
    type: "Meeting",
    description: "Weekly team progress discussion.",
  },
  {
    id: 4,
    title: "UI Design Tasks",
    date: "2026-12-30",
    time: "15:00",
    type: "Task",
    description: "Complete pending UI design tasks.",
  },
];

const eventStyles = {
  Meeting: "bg-violet-500/15 text-violet-300 border-violet-500/25",
  Deadline: "bg-rose-500/15 text-rose-300 border-rose-500/25",
  Task: "bg-indigo-500/15 text-indigo-300 border-indigo-500/25",
  Personal: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  Project: "bg-sky-500/15 text-sky-300 border-sky-500/25",
};

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function normalizeDate(value) {
  if (!value) return null;

  if (typeof value === "string") {
    const trimmed = value.trim();
    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (isoMatch) {
      return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
    }
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return null;

  return formatDate(parsed);
}

function readStorage(key) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

const loadEvents = () => {
  const saved = readStorage(STORAGE_KEY);
  return Array.isArray(saved) ? saved : initialEvents;
};

function getTaskStatus(task) {
  const status = String(task.status || "").toLowerCase();

  if (["done", "completed", "complete"].includes(status)) {
    return "Completed";
  }

  if (["in review", "review", "in-review"].includes(status)) {
    return "In Review";
  }

  if (["in progress", "in-progress", "progress"].includes(status)) {
    return "In Progress";
  }

  return "To Do";
}

function getTaskDate(task) {
  return normalizeDate(
    task.dueDate || task.deadline || task.due_date || task.endDate || task.date,
  );
}

function getTaskTitle(task) {
  return task.title || task.name || task.taskName || "Untitled task";
}

function getProjectTitle(project) {
  return project.name || project.title || "Untitled project";
}

function getAutomaticEvents() {
  const projects = readStorage(PROJECTS_KEY);
  const savedTasks = readStorage(TASKS_KEY);

  const projectEvents = [];
  const taskEvents = [];
  const seenTasks = new Set();

  projects.forEach((project) => {
    const projectDate = normalizeDate(
      project.deadline || project.dueDate || project.endDate,
    );

    if (projectDate) {
      projectEvents.push({
        id: `project-${project.id || getProjectTitle(project)}`,
        sourceId: project.id,
        sourceType: "project",
        title: getProjectTitle(project),
        date: projectDate,
        time: "09:00",
        type: "Project",
        description: `Project deadline · ${project.status || "Active"}`,
        readOnly: true,
      });
    }
  });

  const addTask = (task, projectName = "") => {
    const date = getTaskDate(task);

    if (!date) return;

    const taskId = task.id || task._id;

    const uniqueKey = taskId
      ? String(taskId)
      : `${getTaskTitle(task)}-${projectName}-${date}`;

    if (seenTasks.has(uniqueKey)) return;

    seenTasks.add(uniqueKey);

    const status = getTaskStatus(task);

    taskEvents.push({
      id: `task-${uniqueKey}`,
      sourceId: taskId,
      sourceType: "task",
      title: getTaskTitle(task),
      date,
      time: task.time || task.dueTime || "09:00",
      type: "Task",
      description: [
        projectName ? `Project: ${projectName}` : "",
        `Status: ${status}`,
        task.description || "",
      ]
        .filter(Boolean)
        .join(" · "),
      status,
      readOnly: true,
    });
  };

  if (Array.isArray(savedTasks)) {
    savedTasks.forEach((task) => addTask(task));
  }

  projects.forEach((project) => {
    const projectTasks = Array.isArray(project.taskRecords)
      ? project.taskRecords
      : [];

    projectTasks.forEach((task) => addTask(task, getProjectTitle(project)));
  });

  return [...projectEvents, ...taskEvents];
}

function Calendar() {
  const [currentDate, setCurrentDate] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );

  const [selectedDate, setSelectedDate] = useState(formatDate(today));
  const [events, setEvents] = useState(loadEvents);
  const [automaticEvents, setAutomaticEvents] = useState(getAutomaticEvents);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [menuEvent, setMenuEvent] = useState(null);
  const [view, setView] = useState("Month");

  const [form, setForm] = useState({
    title: "",
    date: formatDate(today),
    time: "09:00",
    type: "Meeting",
    description: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.error("Calendar storage error:", error);
      toast.error("Unable to save calendar events. Storage may be full.");
    }
  }, [events]);

  useEffect(() => {
    const refreshEvents = () => {
      setAutomaticEvents(getAutomaticEvents());
    };

    refreshEvents();

    window.addEventListener("focus", refreshEvents);

    const handleStorage = (event) => {
      if (!event.key || [PROJECTS_KEY, TASKS_KEY].includes(event.key)) {
        refreshEvents();
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("focus", refreshEvents);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const allEvents = useMemo(() => {
    return [...events, ...automaticEvents].sort((a, b) => {
      return (
        a.date.localeCompare(b.date) ||
        (a.time || "").localeCompare(b.time || "")
      );
    });
  }, [events, automaticEvents]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const previousMonthDays = new Date(year, month, 0).getDate();

    const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const dayNumber = index - firstDay + 1;

      if (dayNumber < 1) {
        return {
          date: new Date(year, month - 1, previousMonthDays + dayNumber),
          currentMonth: false,
        };
      }

      if (dayNumber > daysInMonth) {
        return {
          date: new Date(year, month + 1, dayNumber - daysInMonth),
          currentMonth: false,
        };
      }

      return {
        date: new Date(year, month, dayNumber),
        currentMonth: true,
      };
    });
  }, [year, month]);

  const selectedEvents = allEvents
    .filter((event) => event.date === selectedDate)
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));

  const upcomingEvents = [...allEvents]
    .filter((event) => event.date >= formatDate(today))
    .sort((a, b) => {
      return (
        a.date.localeCompare(b.date) ||
        (a.time || "").localeCompare(b.time || "")
      );
    })
    .slice(0, 5);

  const totalEvents = allEvents.length;

  const meetingCount = allEvents.filter(
    (event) => event.type === "Meeting",
  ).length;

  const deadlineCount = allEvents.filter(
    (event) => event.type === "Deadline" || event.type === "Project",
  ).length;

  const taskCount = allEvents.filter((event) => event.type === "Task").length;

  const changeMonth = (amount) => {
    setCurrentDate(new Date(year, month + amount, 1));
  };

  const refreshCalendar = () => {
    try {
      setAutomaticEvents(getAutomaticEvents());
      toast.success("Calendar synced successfully.");
    } catch (error) {
      console.error("Calendar sync error:", error);
      toast.error("Unable to sync workspace data.");
    }
  };

  const openCreateModal = () => {
    setEditingEvent(null);

    setForm({
      title: "",
      date: selectedDate,
      time: "09:00",
      type: "Meeting",
      description: "",
    });

    setIsModalOpen(true);
  };

  const openEditModal = (event) => {
    if (event.readOnly) return;

    setEditingEvent(event);

    setForm({
      title: event.title,
      date: event.date,
      time: event.time,
      type: event.type,
      description: event.description || "",
    });

    setMenuEvent(null);
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      toast.error("Please enter an event title.");
      return;
    }

    if (editingEvent) {
      setEvents((current) =>
        current.map((event) =>
          event.id === editingEvent.id
            ? { ...event, ...form, title: form.title.trim() }
            : event,
        ),
      );

      toast.success("Event updated successfully.");
    } else {
      setEvents((current) => [
        ...current,
        {
          ...form,
          id: `manual-${Date.now()}`,
          title: form.title.trim(),
        },
      ]);

      toast.success("Event created successfully.");
    }

    setSelectedDate(form.date);

    const [selectedYear, selectedMonth] = form.date.split("-").map(Number);

    setCurrentDate(new Date(selectedYear, selectedMonth - 1, 1));

    setIsModalOpen(false);
  };

  const deleteEvent = (id) => {
    const event = events.find((item) => item.id === id);

    if (!event) return;

    setMenuEvent(null);

    toast.custom(
      (t) => (
        <div className="w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#3A3C5C] bg-[#191A30] p-4 shadow-2xl shadow-black/40">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
              <Trash2 size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-white">Delete event?</h3>

              <p className="mt-1 break-words text-xs leading-5 text-[#A2A6C0]">
                Are you sure you want to delete{" "}
                <span className="font-bold text-white">{event.title}</span>?
                This action cannot be undone.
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

                setEvents((current) =>
                  current.filter((item) => item.id !== id),
                );

                toast.success("Event deleted successfully.");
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

  const isToday = (date) => formatDate(date) === formatDate(today);

  const selectedWeekIndex = calendarDays.findIndex(
    (day) => formatDate(day.date) === selectedDate,
  );

  const visibleDays =
    view === "Month"
      ? calendarDays
      : calendarDays.filter(
          (_, index) =>
            Math.floor(index / 7) ===
            Math.floor(Math.max(0, selectedWeekIndex) / 7),
        );

  const goToEvent = (event) => {
    setSelectedDate(event.date);

    const [eventYear, eventMonth] = event.date.split("-").map(Number);

    setCurrentDate(new Date(eventYear, eventMonth - 1, 1));
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#9296B5]">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <span className="text-[#BCA7FF]">Calendar</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-[#F4F4FB] sm:text-3xl">
            Calendar
          </h1>

          <p className="mt-1 text-sm text-[#9296B5]">
            Manage your schedule, project deadlines and task due dates.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={refreshCalendar}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#343653] bg-[#191A30] px-4 py-3 text-sm font-semibold text-[#C4C8DE] transition hover:bg-[#22243D]"
          >
            <RefreshCw size={16} />
            Sync
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#7547FF]/20 transition hover:brightness-110"
          >
            <Plus size={18} />
            Add Event
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          {
            label: "Total Events",
            value: totalEvents,
            icon: CalendarDays,
            color: "bg-[#7547FF]/15 text-[#BCA7FF]",
          },
          {
            label: "Meetings",
            value: meetingCount,
            icon: Users,
            color: "bg-violet-500/15 text-violet-400",
          },
          {
            label: "Deadlines",
            value: deadlineCount,
            icon: CalendarCheck,
            color: "bg-rose-500/15 text-rose-400",
          },
          {
            label: "Tasks",
            value: taskCount,
            icon: ListTodo,
            color: "bg-sky-500/15 text-sky-400",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5 transition hover:border-[#49416F]"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-[#9296B5] sm:text-sm">
                    {stat.label}
                  </p>

                  <h3 className="mt-2 text-2xl font-extrabold text-[#F4F4FB] sm:text-3xl">
                    {stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sync information */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#343653] bg-[#191A30] px-4 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
          <RefreshCw size={17} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-[#F4F4FB]">
            Automatic workspace sync
          </p>
          <p className="mt-1 text-xs text-[#9296B5]">
            Project deadlines and task due dates are displayed automatically.
          </p>
        </div>

        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] font-bold text-emerald-400">
          Connected
        </span>
      </div>

      {/* Calendar and sidebar */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        {/* Main Calendar */}
        <div className="overflow-hidden rounded-2xl border border-[#292A45] bg-[#191A30]">
          <div className="flex flex-col justify-between gap-4 border-b border-[#292A45] p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-heading text-xl font-extrabold text-[#F4F4FB]">
                {monthName}
              </h2>

              <p className="mt-1 text-xs text-[#9296B5]">
                Select a date to view its schedule
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border border-[#343653] bg-[#22243D] p-1">
                {["Month", "Week"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setView(item)}
                    className={`rounded-md px-3 py-1.5 text-xs font-bold transition ${
                      view === item
                        ? "bg-[#7547FF] text-white"
                        : "text-[#9296B5] hover:text-white"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  setCurrentDate(
                    new Date(today.getFullYear(), today.getMonth(), 1),
                  );
                  setSelectedDate(formatDate(today));
                }}
                className="rounded-lg border border-[#343653] px-3 py-2 text-xs font-bold text-[#C4C8DE] transition hover:bg-[#22243D]"
              >
                Today
              </button>

              <button
                onClick={() => changeMonth(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#343653] text-[#C4C8DE] transition hover:bg-[#22243D]"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                onClick={() => changeMonth(1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#343653] text-[#C4C8DE] transition hover:bg-[#22243D]"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          {/* Weekdays */}
          <div className="grid grid-cols-7 border-b border-[#292A45] bg-[#22243D]/60">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="py-3 text-center text-[10px] font-extrabold uppercase tracking-wider text-[#9296B5] sm:text-xs"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days */}
          <div className="grid grid-cols-7">
            {visibleDays.map(({ date, currentMonth }) => {
              const dateString = formatDate(date);

              const dayEvents = allEvents.filter(
                (event) => event.date === dateString,
              );

              const selected = dateString === selectedDate;

              return (
                <button
                  key={dateString}
                  onClick={() => {
                    setSelectedDate(dateString);

                    if (!currentMonth) {
                      setCurrentDate(
                        new Date(date.getFullYear(), date.getMonth(), 1),
                      );
                    }
                  }}
                  className={`group relative min-h-[95px] border-b border-r border-[#292A45] p-1.5 text-left transition hover:bg-[#22243D] sm:min-h-[125px] sm:p-3 ${
                    !currentMonth ? "bg-[#111225]/40" : "bg-transparent"
                  } ${
                    selected
                      ? "bg-[#7547FF]/10 ring-2 ring-inset ring-[#7547FF]"
                      : ""
                  }`}
                >
                  <div className="flex justify-center sm:justify-start">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                        isToday(date)
                          ? "bg-[#7547FF] text-white"
                          : selected
                            ? "bg-[#7547FF]/20 text-[#C4B5FD]"
                            : currentMonth
                              ? "text-[#C4C8DE]"
                              : "text-[#555982]"
                      }`}
                    >
                      {date.getDate()}
                    </span>
                  </div>

                  <div className="mt-2 space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={`hidden truncate rounded-md border px-1.5 py-1 text-[10px] font-bold sm:block ${eventStyles[event.type] || eventStyles.Task}`}
                      >
                        {event.title}
                      </div>
                    ))}

                    {dayEvents.length > 0 && (
                      <div className="flex flex-wrap items-center justify-center gap-1 sm:hidden">
                        {dayEvents.slice(0, 4).map((event) => (
                          <span
                            key={event.id}
                            className={`h-1.5 w-1.5 rounded-full ${
                              event.type === "Meeting"
                                ? "bg-violet-400"
                                : event.type === "Deadline"
                                  ? "bg-rose-400"
                                  : event.type === "Project"
                                    ? "bg-sky-400"
                                    : event.type === "Personal"
                                      ? "bg-emerald-400"
                                      : "bg-indigo-400"
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    {dayEvents.length > 2 && (
                      <p className="hidden text-[10px] font-semibold text-[#9296B5] sm:block">
                        +{dayEvents.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 border-t border-[#292A45] px-5 py-4">
            {Object.entries(eventStyles).map(([type, style]) => (
              <div key={type} className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${style.split(" ")[0]}`}
                />
                <span className="text-xs font-medium text-[#9296B5]">
                  {type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          {/* Selected Date */}
          <div className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#9296B5]">
                  Selected Date
                </p>

                <h3 className="mt-2 font-heading text-2xl font-extrabold text-[#F4F4FB]">
                  {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                    "en-US",
                    {
                      day: "numeric",
                      month: "long",
                    },
                  )}
                </h3>

                <p className="mt-1 text-xs text-[#9296B5]">
                  {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                    "en-US",
                    {
                      weekday: "long",
                      year: "numeric",
                    },
                  )}
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#7547FF]/15 text-[#BCA7FF]">
                <CalendarDays size={23} />
              </div>
            </div>

            <div className="my-5 border-t border-[#292A45]" />

            <div className="mb-4 flex items-center justify-between">
              <h4 className="text-sm font-extrabold text-[#F4F4FB]">
                Schedule
              </h4>

              <span className="rounded-full bg-[#7547FF]/15 px-2.5 py-1 text-xs font-bold text-[#BCA7FF]">
                {selectedEvents.length} Events
              </span>
            </div>

            {selectedEvents.length === 0 ? (
              <div className="py-7 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#22243D] text-[#777D9D]">
                  <CalendarDays size={23} />
                </div>

                <p className="text-sm font-bold text-[#F4F4FB]">
                  No events scheduled
                </p>

                <p className="mt-1 text-xs text-[#9296B5]">
                  Your day is looking clear.
                </p>

                <button
                  onClick={openCreateModal}
                  className="mt-4 text-xs font-bold text-[#BCA7FF] hover:text-white"
                >
                  + Add an event
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {selectedEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`relative rounded-xl border border-[#343653] bg-[#22243D]/50 p-3 transition hover:border-[#49416F] ${
                      menuEvent === event.id ? "z-30" : "z-0"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex rounded-md border px-2 py-1 text-[10px] font-bold ${eventStyles[event.type] || eventStyles.Task}`}
                        >
                          {event.type}
                        </span>

                        <h5 className="mt-2 truncate text-sm font-bold text-[#F4F4FB]">
                          {event.title}
                        </h5>

                        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#9296B5]">
                          <Clock3 size={13} />
                          {event.time || "09:00"}
                        </div>
                      </div>

                      {event.readOnly ? (
                        <span
                          title="Automatically synced from your workspace"
                          className="rounded-lg bg-[#7547FF]/10 p-2 text-[#BCA7FF]"
                        >
                          <RefreshCw size={15} />
                        </span>
                      ) : (
                        <div className="relative">
                          <button
                            onClick={() =>
                              setMenuEvent(
                                menuEvent === event.id ? null : event.id,
                              )
                            }
                            className="rounded-lg p-1.5 text-[#9296B5] transition hover:bg-[#343653] hover:text-white"
                          >
                            <MoreHorizontal size={17} />
                          </button>

                          {menuEvent === event.id && (
                            <div className="absolute right-0 top-8 z-[100] w-36 rounded-xl border border-[#343653] bg-[#22243D] p-1 shadow-xl">
                              <button
                                onClick={() => openEditModal(event)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[#C4C8DE] hover:bg-[#343653]"
                              >
                                <Pencil size={13} />
                                Edit
                              </button>

                              <button
                                onClick={() => deleteEvent(event.id)}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
                              >
                                <Trash2 size={13} />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {event.description && (
                      <p className="mt-3 border-t border-[#343653] pt-3 text-xs leading-relaxed text-[#9296B5]">
                        {event.description}
                      </p>
                    )}

                    {event.readOnly && (
                      <div className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-[#777D9D]">
                        <CheckCircle2 size={12} />
                        Automatically synced
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Events */}
          <div className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#F4F4FB]">
                  Upcoming Events
                </h3>

                <p className="mt-1 text-xs text-[#9296B5]">
                  Your next scheduled activities
                </p>
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7547FF]/15 text-[#BCA7FF]">
                <ListTodo size={18} />
              </div>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="py-5 text-center text-xs text-[#9296B5]">
                No upcoming events.
              </p>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.map((event) => (
                  <button
                    key={event.id}
                    onClick={() => goToEvent(event)}
                    className="flex w-full items-start gap-3 text-left"
                  >
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-[#22243D]">
                      <span className="text-[10px] font-bold uppercase text-[#9296B5]">
                        {new Date(`${event.date}T12:00:00`).toLocaleDateString(
                          "en-US",
                          { month: "short" },
                        )}
                      </span>

                      <span className="text-sm font-extrabold text-[#F4F4FB]">
                        {new Date(`${event.date}T12:00:00`).getDate()}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 border-b border-[#292A45] pb-3">
                      <p className="truncate text-sm font-bold text-[#F4F4FB]">
                        {event.title}
                      </p>

                      <p className="mt-1 text-xs text-[#9296B5]">
                        {event.time || "09:00"} · {event.type}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Integration info */}
          <div className="rounded-2xl border border-[#292A45] bg-gradient-to-br from-[#22243D] to-[#191A30] p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7547FF]/15 text-[#BCA7FF]">
                <FolderKanban size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#F4F4FB]">
                  Workspace Integration
                </p>
                <p className="text-xs text-[#9296B5]">Projects + Tasks</p>
              </div>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#9296B5]">
              Changes to project deadlines and task due dates appear here after
              syncing.
            </p>

            <button
              onClick={refreshCalendar}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#49416F] bg-[#7547FF]/10 py-2.5 text-xs font-bold text-[#C4B5FD] transition hover:bg-[#7547FF]/20"
            >
              <RefreshCw size={14} />
              Sync workspace data
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#343653] bg-[#191A30] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-[#F4F4FB]">
                  {editingEvent ? "Edit Event" : "Create New Event"}
                </h2>

                <p className="mt-1 text-xs text-[#9296B5]">
                  Add details for your calendar event.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-[#9296B5] transition hover:bg-[#343653] hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Event Title *
                </label>

                <input
                  required
                  autoFocus
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Team meeting"
                  className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#777D9D] focus:border-[#7547FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Date *
                  </label>

                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-3 py-3 text-sm text-white outline-none focus:border-[#7547FF]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Time *
                  </label>

                  <input
                    type="time"
                    required
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-3 py-3 text-sm text-white outline-none focus:border-[#7547FF]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Event Type
                </label>

                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none focus:border-[#7547FF]"
                >
                  <option>Meeting</option>
                  <option>Deadline</option>
                  <option>Task</option>
                  <option>Personal</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Description
                </label>

                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Add some details..."
                  className="w-full resize-none rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none placeholder:text-[#777D9D] focus:border-[#7547FF]"
                />
              </div>

              <div className="flex justify-end gap-3 border-t border-[#292A45] pt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-[#343653] px-5 py-2.5 text-sm font-bold text-[#C4C8DE] transition hover:bg-[#22243D]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#7547FF]/20 transition hover:brightness-110"
                >
                  {editingEvent ? "Save Changes" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Calendar;
