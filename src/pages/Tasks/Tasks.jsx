import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Plus,
  Search,
  SlidersHorizontal,
  CalendarDays,
  MoreHorizontal,
  CheckCircle2,
  Circle,
  Clock3,
  AlertCircle,
  ArrowUpRight,
  ListTodo,
  LayoutGrid,
  X,
  UserRound,
  FolderKanban,
  Trash2,
} from "lucide-react";

const TASKS_STORAGE_KEY = "flowzen_tasks";
const PROJECTS_STORAGE_KEY = "flowzen_projects";

const initialTasks = [
  {
    id: 1,
    title: "Design new dashboard experience",
    description: "Create a clean and modern dashboard layout for the platform.",
    project: "Website Redesign",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-12-27",
    assignee: "AN",
  },
  {
    id: 2,
    title: "Implement authentication flow",
    description: "Build login, registration and password recovery screens.",
    project: "Mobile App",
    priority: "Urgent",
    status: "In Progress",
    dueDate: "2026-12-26",
    assignee: "MK",
  },
  {
    id: 3,
    title: "Prepare marketing assets",
    description: "Prepare social media graphics and campaign materials.",
    project: "Marketing Campaign",
    priority: "Medium",
    status: "To Do",
    dueDate: "2026-12-29",
    assignee: "SL",
  },
  {
    id: 4,
    title: "Review API documentation",
    description: "Check API endpoints and update technical documentation.",
    project: "Website Redesign",
    priority: "Low",
    status: "To Do",
    dueDate: "2026-12-30",
    assignee: "JD",
  },
  {
    id: 5,
    title: "Fix responsive navigation",
    description: "Improve sidebar behavior on tablet and mobile devices.",
    project: "Mobile App",
    priority: "High",
    status: "Review",
    dueDate: "2026-12-26",
    assignee: "AN",
  },
  {
    id: 6,
    title: "Create onboarding screens",
    description: "Design the first-time user onboarding experience.",
    project: "Mobile App",
    priority: "Medium",
    status: "Review",
    dueDate: "2026-12-28",
    assignee: "MK",
  },
  {
    id: 7,
    title: "Finalize brand guidelines",
    description: "Document typography, colors and brand components.",
    project: "Marketing Campaign",
    priority: "Low",
    status: "Done",
    dueDate: "2026-12-24",
    assignee: "SL",
  },
  {
    id: 8,
    title: "Set up project structure",
    description: "Organize application folders and shared components.",
    project: "Website Redesign",
    priority: "High",
    status: "Done",
    dueDate: "2026-12-23",
    assignee: "JD",
  },
];

const columns = [
  { title: "To Do", color: "bg-slate-400", icon: Circle },
  { title: "In Progress", color: "bg-indigo-400", icon: Clock3 },
  { title: "Review", color: "bg-amber-400", icon: AlertCircle },
  { title: "Done", color: "bg-emerald-400", icon: CheckCircle2 },
];

const priorityStyles = {
  Urgent: "bg-rose-500/15 text-rose-300 border-rose-400/20",
  High: "bg-orange-500/15 text-orange-300 border-orange-400/20",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-400/20",
  Low: "bg-slate-500/15 text-slate-300 border-slate-400/20",
};

const projectColors = [
  "bg-violet-500/15 text-violet-300",
  "bg-sky-500/15 text-sky-300",
  "bg-pink-500/15 text-pink-300",
  "bg-emerald-500/15 text-emerald-300",
  "bg-amber-500/15 text-amber-300",
];

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Could not read ${key}:`, error);
    return fallback;
  }
}

function getProjectList() {
  const projects = readStorage(PROJECTS_STORAGE_KEY, []);
  return Array.isArray(projects) ? projects : [];
}

function getInitialTasks() {
  const savedTasks = readStorage(TASKS_STORAGE_KEY, null);
  const projects = getProjectList();

  const projectTasks = projects.flatMap((project) => {
    if (!Array.isArray(project.taskRecords)) return [];

    return project.taskRecords.map((task) => ({
      ...task,
      id: task.id ?? `${project.id}-${Math.random().toString(36).slice(2, 9)}`,
      project: project.name,
      projectId: project.id,
      title: task.title || "Untitled task",
      description: task.description || "",
      priority: task.priority || "Medium",
      status: task.status || "To Do",
      dueDate: task.dueDate || "",
      assignee: task.assignee || "AN",
    }));
  });

  if (Array.isArray(savedTasks)) {
    const savedIds = new Set(savedTasks.map((task) => String(task.id)));

    const additionalProjectTasks = projectTasks.filter(
      (task) => !savedIds.has(String(task.id)),
    );

    return [...savedTasks, ...additionalProjectTasks];
  }

  return [...initialTasks, ...projectTasks];
}

function formatDate(date) {
  if (!date) return "No date";

  const parsed = new Date(`${date}T12:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getProjectColor(projectName, projects) {
  const index = projects.findIndex((project) => project.name === projectName);
  return projectColors[(index < 0 ? 0 : index) % projectColors.length];
}

function TaskCard({ task, projects, onMove, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <article
      className={`group relative rounded-2xl border border-[#292A45] bg-[#191A30] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#51447D] hover:bg-[#1D1E37] hover:shadow-[0_12px_30px_rgba(0,0,0,0.2)] ${
        menuOpen ? "z-30" : "z-0"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <span
          className={`rounded-lg border px-2.5 py-1 text-[10px] font-bold ${
            priorityStyles[task.priority] || priorityStyles.Medium
          }`}
        >
          {task.priority}
        </span>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-1.5 text-[#777C9D] transition hover:bg-[#303251] hover:text-white"
            aria-label="Task options"
          >
            <MoreHorizontal size={18} />
          </button>

          {menuOpen && (
            <>
              <button
                aria-label="Close task menu"
                className="fixed inset-0 z-10 cursor-default"
                onClick={() => setMenuOpen(false)}
              />

              <div className="absolute right-0 top-9 z-20 max-h-64 w-48 overflow-y-auto rounded-xl border border-[#3A3C5B] bg-[#22243D] p-1.5 shadow-2xl">
                {columns
                  .filter((column) => column.title !== task.status)
                  .map((column) => (
                    <button
                      key={column.title}
                      onClick={() => {
                        onMove(task.id, column.title);
                        setMenuOpen(false);
                      }}
                      className="w-full rounded-lg px-3 py-2 text-left text-xs font-medium text-[#C4C8DE] transition hover:bg-[#303251] hover:text-white"
                    >
                      Move to {column.title}
                    </button>
                  ))}

                <div className="my-1 border-t border-[#343653]" />

                <button
                  onClick={() => {
                    onDelete(task.id);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-300 transition hover:bg-rose-500/10"
                >
                  <Trash2 size={13} />
                  Delete task
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <h3 className="text-sm font-bold leading-5 text-white">{task.title}</h3>

      <p className="mt-1.5 line-clamp-2 min-h-10 text-xs leading-5 text-[#9296B5]">
        {task.description || "No description provided."}
      </p>

      <div className="mt-4">
        <span
          className={`inline-flex max-w-full items-center gap-1.5 truncate rounded-lg px-2.5 py-1.5 text-[10px] font-semibold ${getProjectColor(task.project, projects)}`}
        >
          <FolderKanban size={11} />
          {task.project || "General"}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#292A45] pt-3">
        <div className="flex items-center gap-1.5 text-xs text-[#9296B5]">
          <CalendarDays size={13} />
          {formatDate(task.dueDate)}
        </div>

        <div
          title={`Assigned to ${task.assignee || "Unassigned"}`}
          className="flex h-7 w-7 items-center justify-center rounded-full border border-[#393B5B] bg-[#292A48] text-[10px] font-bold text-[#C4C8DE]"
        >
          {task.assignee || "NA"}
        </div>
      </div>
    </article>
  );
}

function Tasks() {
  const [tasks, setTasks] = useState(getInitialTasks);
  const [projects, setProjects] = useState(getProjectList);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [view, setView] = useState("board");
  const [showModal, setShowModal] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    project: "",
    priority: "Medium",
    status: "To Do",
    dueDate: "",
    assignee: "AN",
  });

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));

      const currentProjects = getProjectList();

      const updatedProjects = currentProjects.map((project) => {
        const projectTasks = tasks
          .filter(
            (task) =>
              task.projectId === project.id || task.project === project.name,
          )
          .map(({ projectId, project: taskProject, ...task }) => ({
            ...task,
            project: project.name,
          }));

        if (projectTasks.length === 0 && !Array.isArray(project.taskRecords)) {
          return project;
        }

        return {
          ...project,
          taskRecords: projectTasks,
          tasks: projectTasks.length,
          completed: projectTasks.filter((task) => task.status === "Done")
            .length,
          progress:
            projectTasks.length > 0
              ? Math.round(
                  (projectTasks.filter((task) => task.status === "Done")
                    .length /
                    projectTasks.length) *
                    100,
                )
              : 0,
        };
      });

      localStorage.setItem(
        PROJECTS_STORAGE_KEY,
        JSON.stringify(updatedProjects),
      );

      setProjects(updatedProjects);
    } catch (error) {
      console.error("Could not save FLOWZEN task data:", error);
      toast.error("Unable to save task changes. Storage may be full.");
    }
  }, [tasks]);

  useEffect(() => {
    const refreshProjects = () => setProjects(getProjectList());

    window.addEventListener("focus", refreshProjects);
    return () => window.removeEventListener("focus", refreshProjects);
  }, []);

  const projectNames = useMemo(() => {
    const names = projects.map((project) => project.name).filter(Boolean);
    const taskNames = tasks.map((task) => task.project).filter(Boolean);

    return [...new Set([...names, ...taskNames])];
  }, [projects, tasks]);

  useEffect(() => {
    if (!newTask.project && projectNames.length > 0) {
      setNewTask((current) => ({
        ...current,
        project: projectNames[0],
      }));
    }
  }, [projectNames, newTask.project]);

  const filteredTasks = useMemo(() => {
    const query = search.toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        (task.title || "").toLowerCase().includes(query) ||
        (task.project || "").toLowerCase().includes(query) ||
        (task.description || "").toLowerCase().includes(query);

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priorityFilter]);

  const completed = tasks.filter((task) => task.status === "Done").length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const urgent = tasks.filter(
    (task) => task.priority === "Urgent" && task.status !== "Done",
  ).length;

  const moveTask = (id, status) => {
    const currentTask = tasks.find((task) => task.id === id);

    if (!currentTask || currentTask.status === status) return;

    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, status, updatedAt: new Date().toISOString() }
          : task,
      ),
    );

    toast.success(`Task moved to ${status}.`);
  };

  const deleteTask = (id) => {
    const taskToDelete = tasks.find((task) => task.id === id);

    if (!taskToDelete) return;

    setTasks((current) => current.filter((task) => task.id !== id));

    toast.success("Task deleted successfully.");
  };

  const requestDeleteTask = (id) => {
    const taskToDelete = tasks.find((task) => task.id === id);

    if (!taskToDelete) return;

    toast.custom(
      (t) => (
        <div className="w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#3A3C5C] bg-[#191A30] p-4 shadow-2xl shadow-black/40">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
              <Trash2 size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-white">Delete task?</h3>

              <p className="mt-1 break-words text-xs leading-5 text-[#A2A6C0]">
                Are you sure you want to delete{" "}
                <span className="font-bold text-white">
                  {taskToDelete.title}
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
                deleteTask(id);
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

  const addTask = (event) => {
    event.preventDefault();

    if (!newTask.title.trim()) {
      toast.error("Please enter a task title.");
      return;
    }

    const matchingProject = projects.find(
      (project) => project.name === newTask.project,
    );

    const task = {
      ...newTask,
      id: `task-${Date.now()}`,
      projectId: matchingProject?.id,
      title: newTask.title.trim(),
      description: newTask.description.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setTasks((current) => [task, ...current]);

    setNewTask({
      title: "",
      description: "",
      project: projectNames[0] || "",
      priority: "Medium",
      status: "To Do",
      dueDate: "",
      assignee: "AN",
    });

    setShowModal(false);
    toast.success("Task created successfully.");
  };

  const openCreateModal = (status = "To Do") => {
    setNewTask((current) => ({
      ...current,
      status,
      project: current.project || projectNames[0] || "",
    }));

    setShowModal(true);
  };

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 pb-10 text-[#F4F4FB]">
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[1.7px] text-[#9296B5]">
            <ListTodo size={14} className="text-violet-400" />
            Workspace <span className="text-[#555978]">/</span>
            <span className="text-[#BCA7FF]">My Tasks</span>
          </div>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            My Tasks
          </h1>

          <p className="mt-2 text-sm text-[#9296B5]">
            Organize your work and keep everything moving forward.
          </p>
        </div>

        <button
          onClick={() => openCreateModal()}
          className="flex items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5 hover:brightness-110"
        >
          <Plus size={17} />
          Create Task
        </button>
      </section>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Total Tasks",
            value: tasks.length,
            icon: ListTodo,
            color: "text-violet-300",
            bg: "bg-violet-500/15",
            note: "Across all projects",
          },
          {
            label: "In Progress",
            value: inProgress,
            icon: Clock3,
            color: "text-sky-300",
            bg: "bg-sky-500/15",
            note: "Currently active",
          },
          {
            label: "Completed",
            value: completed,
            icon: CheckCircle2,
            color: "text-emerald-300",
            bg: "bg-emerald-500/15",
            note: "Successfully finished",
          },
          {
            label: "Urgent Tasks",
            value: urgent,
            icon: AlertCircle,
            color: "text-rose-300",
            bg: "bg-rose-500/15",
            note: "Needs your attention",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#292A45] bg-[#191A30] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.12)] transition hover:-translate-y-0.5 hover:border-[#48406F] sm:p-5"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}
                >
                  <Icon size={19} />
                </div>
                <ArrowUpRight size={17} className="text-[#555978]" />
              </div>

              <p className="mt-4 font-heading text-2xl font-extrabold text-white">
                {stat.value}
              </p>

              <p className="mt-1 text-xs font-semibold text-[#C4C8DE]">
                {stat.label}
              </p>

              <p className="mt-1 text-[10px] text-[#777C9D]">{stat.note}</p>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-[#292A45] bg-[#191A30] p-4 sm:flex-row sm:items-center">
        <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#343653] bg-[#22243D] px-3 sm:max-w-sm">
          <Search size={16} className="shrink-0 text-[#777C9D]" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks or projects..."
            className="w-full bg-transparent text-xs text-white outline-none placeholder:text-[#777C9D]"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-[#777C9D] hover:text-white"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-11 items-center gap-2 rounded-xl border border-[#343653] bg-[#22243D] px-3">
            <SlidersHorizontal size={14} className="text-[#9296B5]" />
            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              className="bg-transparent text-xs font-semibold text-[#C4C8DE] outline-none"
            >
              <option value="All">All priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div className="flex h-11 items-center rounded-xl border border-[#343653] bg-[#22243D] p-1">
            <button
              onClick={() => setView("board")}
              aria-label="Board view"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                view === "board"
                  ? "bg-[#7547FF]/20 text-[#BCA7FF]"
                  : "text-[#777C9D] hover:text-white"
              }`}
            >
              <LayoutGrid size={16} />
            </button>

            <button
              onClick={() => setView("list")}
              aria-label="List view"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition ${
                view === "list"
                  ? "bg-[#7547FF]/20 text-[#BCA7FF]"
                  : "text-[#777C9D] hover:text-white"
              }`}
            >
              <ListTodo size={16} />
            </button>
          </div>
        </div>
      </section>

      {view === "board" ? (
        <section className="grid items-start gap-5 md:grid-cols-2 2xl:grid-cols-4">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter(
              (task) => task.status === column.title,
            );

            const ColumnIcon = column.icon;

            return (
              <div key={column.title} className="min-w-0">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${column.color}`}
                    />
                    <h2 className="text-sm font-bold text-white">
                      {column.title}
                    </h2>
                    <span className="rounded-md border border-[#343653] bg-[#22243D] px-2 py-0.5 text-[10px] font-bold text-[#A6A9C3]">
                      {columnTasks.length}
                    </span>
                  </div>

                  <button
                    onClick={() => openCreateModal(column.title)}
                    className="rounded-lg p-1.5 text-[#9296B5] transition hover:bg-[#292A48] hover:text-white"
                    aria-label={`Add task to ${column.title}`}
                  >
                    <Plus size={17} />
                  </button>
                </div>

                <div className="min-h-[180px] space-y-3 rounded-2xl border border-[#292A45] bg-[#15162B] p-2.5">
                  {columnTasks.length > 0 ? (
                    columnTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        projects={projects}
                        onMove={moveTask}
                        onDelete={requestDeleteTask}
                      />
                    ))
                  ) : (
                    <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-[#343653] bg-[#191A30]/60 text-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#22243D] text-[#777C9D]">
                        <ColumnIcon size={19} />
                      </div>
                      <p className="mt-3 text-xs font-semibold text-[#A6A9C3]">
                        No tasks here
                      </p>
                      <p className="mt-1 text-[10px] text-[#777C9D]">
                        Add a task to get started.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-[#292A45] bg-[#191A30]">
          <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_130px] gap-4 border-b border-[#292A45] bg-[#1D1E37] px-5 py-4 text-[10px] font-bold uppercase tracking-wider text-[#777C9D] md:grid">
            <span>Task</span>
            <span>Project</span>
            <span>Priority</span>
            <span>Due Date</span>
            <span>Status</span>
          </div>

          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className="grid gap-3 border-b border-[#292A45] px-5 py-4 transition last:border-0 hover:bg-[#22243D]/50 md:grid-cols-[2fr_1fr_1fr_1fr_130px] md:items-center md:gap-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                  <ListTodo size={16} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {task.title}
                  </p>
                  <p className="mt-1 truncate text-[10px] text-[#777C9D]">
                    {task.description || "No description"}
                  </p>
                </div>
              </div>

              <span className="truncate text-xs text-[#A6A9C3]">
                {task.project}
              </span>

              <span
                className={`w-fit rounded-lg border px-2.5 py-1 text-[10px] font-bold ${priorityStyles[task.priority] || priorityStyles.Medium}`}
              >
                {task.priority}
              </span>

              <span className="text-xs text-[#9296B5]">
                {formatDate(task.dueDate)}
              </span>

              <select
                value={task.status}
                onChange={(event) => moveTask(task.id, event.target.value)}
                className="w-fit rounded-lg border border-[#393B5B] bg-[#22243D] px-2 py-1.5 text-[10px] font-semibold text-[#C4C8DE] outline-none focus:border-violet-500"
              >
                {columns.map((column) => (
                  <option key={column.title} value={column.title}>
                    {column.title}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {filteredTasks.length === 0 && (
            <div className="p-12 text-center">
              <ListTodo size={25} className="mx-auto text-[#555978]" />
              <p className="mt-3 text-sm font-semibold text-white">
                No tasks found
              </p>
              <p className="mt-1 text-xs text-[#777C9D]">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </section>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowModal(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#343653] bg-[#191A30] p-6 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-white">
                  Create new task
                </h2>
                <p className="mt-1 text-xs text-[#9296B5]">
                  Add a task to your workspace.
                </p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-xl border border-[#343653] bg-[#22243D] p-2 text-[#9296B5] transition hover:text-white"
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={addTask} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                  Task title
                </label>
                <input
                  required
                  autoFocus
                  value={newTask.title}
                  onChange={(event) =>
                    setNewTask({ ...newTask, title: event.target.value })
                  }
                  placeholder="e.g. Design homepage"
                  className="w-full rounded-xl border border-[#393B5B] bg-[#22243D] px-4 py-3 text-sm text-white outline-none placeholder:text-[#777C9D] focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newTask.description}
                  onChange={(event) =>
                    setNewTask({ ...newTask, description: event.target.value })
                  }
                  placeholder="What needs to be done?"
                  className="w-full resize-none rounded-xl border border-[#393B5B] bg-[#22243D] px-4 py-3 text-sm text-white outline-none placeholder:text-[#777C9D] focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                    Project
                  </label>
                  <select
                    value={newTask.project}
                    onChange={(event) =>
                      setNewTask({ ...newTask, project: event.target.value })
                    }
                    className="w-full rounded-xl border border-[#393B5B] bg-[#22243D] px-3 py-3 text-xs text-white outline-none focus:border-violet-500"
                  >
                    {projectNames.length > 0 ? (
                      projectNames.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))
                    ) : (
                      <option value="">General</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(event) =>
                      setNewTask({ ...newTask, priority: event.target.value })
                    }
                    className="w-full rounded-xl border border-[#393B5B] bg-[#22243D] px-3 py-3 text-xs text-white outline-none focus:border-violet-500"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                    Status
                  </label>
                  <select
                    value={newTask.status}
                    onChange={(event) =>
                      setNewTask({ ...newTask, status: event.target.value })
                    }
                    className="w-full rounded-xl border border-[#393B5B] bg-[#22243D] px-3 py-3 text-xs text-white outline-none focus:border-violet-500"
                  >
                    {columns.map((column) => (
                      <option key={column.title} value={column.title}>
                        {column.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                    Due date
                  </label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(event) =>
                      setNewTask({ ...newTask, dueDate: event.target.value })
                    }
                    className="w-full rounded-xl border border-[#393B5B] bg-[#22243D] px-3 py-3 text-xs text-white outline-none [color-scheme:dark] focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                  Assignee initials
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-[#393B5B] bg-[#22243D] px-3">
                  <UserRound size={15} className="text-[#777C9D]" />
                  <input
                    value={newTask.assignee}
                    onChange={(event) =>
                      setNewTask({
                        ...newTask,
                        assignee: event.target.value.toUpperCase().slice(0, 3),
                      })
                    }
                    placeholder="AN"
                    className="w-full bg-transparent py-3 text-xs text-white outline-none placeholder:text-[#777C9D]"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#292A45] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-[#393B5B] px-5 py-3 text-xs font-bold text-[#C4C8DE] transition hover:bg-[#292A48]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-6 py-3 text-xs font-bold text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110"
                >
                  <Plus size={15} />
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
