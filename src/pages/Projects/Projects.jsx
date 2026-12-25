import { useMemo, useState, useEffect } from "react";
import toast from "react-hot-toast";

import {
  Search,
  Plus,
  SlidersHorizontal,
  LayoutGrid,
  List,
  CalendarDays,
  Users,
  MoreHorizontal,
  ArrowUpRight,
  FolderKanban,
  CheckCircle2,
  Clock3,
  X,
  Pencil,
  Trash2,
  Sparkles,
  ChevronDown,
} from "lucide-react";

import ProjectDetails from "./ProjectDetails";

const STORAGE_KEY = "flowzen_projects";

const initialProjects = [
  {
    id: 1,
    name: "Website Redesign",
    description:
      "A complete redesign of the company website and user experience.",
    category: "Design",
    status: "In Progress",
    progress: 78,
    tasks: 18,
    completed: 14,
    deadline: "Jan 08, 2027",
    members: ["SA", "MK", "JD"],
    color: "indigo",
  },
  {
    id: 2,
    name: "Mobile App Development",
    description: "Building a modern mobile experience for iOS and Android.",
    category: "Development",
    status: "In Progress",
    progress: 56,
    tasks: 16,
    completed: 9,
    deadline: "Jan 15, 2027",
    members: ["AL", "SA", "RK"],
    color: "violet",
  },
  {
    id: 3,
    name: "Marketing Campaign",
    description: "Planning and executing the Q1 brand awareness campaign.",
    category: "Marketing",
    status: "Completed",
    progress: 100,
    tasks: 25,
    completed: 25,
    deadline: "Jan 03, 2027",
    members: ["JD", "MK"],
    color: "emerald",
  },
  {
    id: 4,
    name: "CRM Integration",
    description: "Connecting internal systems with the new CRM platform.",
    category: "Development",
    status: "At Risk",
    progress: 32,
    tasks: 12,
    completed: 4,
    deadline: "Jan 22, 2027",
    members: ["RK", "AL", "SA"],
    color: "amber",
  },
  {
    id: 5,
    name: "Brand Identity",
    description: "Creating a consistent visual identity and brand guidelines.",
    category: "Design",
    status: "In Progress",
    progress: 64,
    tasks: 14,
    completed: 9,
    deadline: "Feb 02, 2027",
    members: ["MK", "JD"],
    color: "pink",
  },
  {
    id: 6,
    name: "Analytics Dashboard",
    description: "A centralized dashboard for business performance analytics.",
    category: "Development",
    status: "Planning",
    progress: 12,
    tasks: 20,
    completed: 2,
    deadline: "Feb 12, 2027",
    members: ["SA", "RK", "AL"],
    color: "sky",
  },
];

const filters = [
  "All Projects",
  "In Progress",
  "Completed",
  "At Risk",
  "Planning",
  "On Hold",
];

const colorStyles = {
  indigo: {
    icon: "from-indigo-500/20 to-blue-500/10 text-indigo-300",
    bar: "from-indigo-500 to-blue-400",
  },
  violet: {
    icon: "from-violet-500/20 to-purple-500/10 text-violet-300",
    bar: "from-violet-500 to-purple-400",
  },
  emerald: {
    icon: "from-emerald-500/20 to-teal-500/10 text-emerald-300",
    bar: "from-emerald-500 to-teal-400",
  },
  amber: {
    icon: "from-amber-500/20 to-orange-500/10 text-amber-300",
    bar: "from-amber-500 to-orange-400",
  },
  pink: {
    icon: "from-pink-500/20 to-rose-500/10 text-pink-300",
    bar: "from-pink-500 to-rose-400",
  },
  sky: {
    icon: "from-sky-500/20 to-cyan-500/10 text-sky-300",
    bar: "from-sky-500 to-cyan-400",
  },
};

const avatarStyles = [
  "bg-orange-500/20 text-orange-300",
  "bg-sky-500/20 text-sky-300",
  "bg-violet-500/20 text-violet-300",
  "bg-emerald-500/20 text-emerald-300",
];

function loadProjects() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.error("Could not load FLOWZEN projects:", error);
  }

  return initialProjects;
}

function getProjectProgress(project) {
  if (Array.isArray(project.taskRecords)) {
    const total = project.taskRecords.length;

    if (!total) return 0;

    const completed = project.taskRecords.filter(
      (task) =>
        task.status === "Done" ||
        task.status === "Completed" ||
        task.completed === true,
    ).length;

    return Math.round((completed / total) * 100);
  }

  return Math.min(100, Math.max(0, Number(project.progress) || 0));
}

function getTaskCounts(project) {
  if (Array.isArray(project.taskRecords)) {
    const total = project.taskRecords.length;

    const completed = project.taskRecords.filter(
      (task) =>
        task.status === "Done" ||
        task.status === "Completed" ||
        task.completed === true,
    ).length;

    return { total, completed };
  }

  return {
    total: Number(project.tasks) || 0,
    completed: Number(project.completed) || 0,
  };
}

function getMemberInitials(member) {
  if (typeof member === "string") {
    return member.slice(0, 2).toUpperCase();
  }

  const name = member?.name || member?.fullName || "TM";

  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function getStatusStyle(status) {
  const styles = {
    "In Progress": "bg-indigo-500/15 text-indigo-300 border-indigo-500/20",
    Completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
    "At Risk": "bg-amber-500/15 text-amber-300 border-amber-500/20",
    Planning: "bg-sky-500/15 text-sky-300 border-sky-500/20",
    "On Hold": "bg-slate-500/15 text-slate-300 border-slate-500/20",
  };

  return styles[status] || styles.Planning;
}

function Projects() {
  const [projects, setProjects] = useState(loadProjects);
  const [activeFilter, setActiveFilter] = useState("All Projects");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const [selectedProject, setSelectedProject] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "Development",
    status: "Planning",
    deadline: "",
  });

  // Save projects to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch (error) {
      console.error("Could not save FLOWZEN projects:", error);
      toast.error("Unable to save projects. Storage may be full.");
    }
  }, [projects]);

  // Filter and search projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const status = project.status || "Planning";

      const matchesFilter =
        activeFilter === "All Projects" || status === activeFilter;

      const name = (project.name || "").toLowerCase();
      const category = (project.category || "").toLowerCase();
      const description = (project.description || "").toLowerCase();
      const query = search.toLowerCase();

      const matchesSearch =
        name.includes(query) ||
        category.includes(query) ||
        description.includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [projects, activeFilter, search]);

  // Dashboard statistics
  const stats = [
    {
      label: "Total Projects",
      value: projects.length,
      icon: FolderKanban,
      color: "text-violet-300",
      background: "bg-violet-500/15",
    },
    {
      label: "In Progress",
      value: projects.filter((p) => p.status === "In Progress").length,
      icon: Clock3,
      color: "text-sky-300",
      background: "bg-sky-500/15",
    },
    {
      label: "Completed",
      value: projects.filter((p) => p.status === "Completed").length,
      icon: CheckCircle2,
      color: "text-emerald-300",
      background: "bg-emerald-500/15",
    },
    {
      label: "Team Members",
      value: new Set(projects.flatMap((p) => p.members || [])).size,
      icon: Users,
      color: "text-pink-300",
      background: "bg-pink-500/15",
    },
  ];

  // Open create modal
  const openCreateModal = () => {
    setEditingProject(null);

    setForm({
      name: "",
      description: "",
      category: "Development",
      status: "Planning",
      deadline: "",
    });

    setModalOpen(true);
  };

  // Open edit modal
  const openEditModal = (project) => {
    setEditingProject(project);

    setForm({
      name: project.name || "",
      description: project.description || "",
      category: project.category || "Development",
      status: project.status || "Planning",
      deadline: "",
    });

    setModalOpen(true);
    setActiveMenu(null);
  };

  // Create or update project
  const saveProject = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Please enter a project name.");
      return;
    }

    try {
      if (editingProject) {
        setProjects((current) =>
          current.map((project) =>
            project.id === editingProject.id
              ? {
                  ...project,
                  name: form.name.trim(),
                  description: form.description.trim(),
                  category: form.category,
                  status: form.status,
                  deadline: form.deadline
                    ? new Date(`${form.deadline}T12:00:00`).toLocaleDateString(
                        "en-US",
                        {
                          month: "short",
                          day: "2-digit",
                          year: "numeric",
                        },
                      )
                    : project.deadline,
                }
              : project,
          ),
        );

        toast.success("Project updated successfully!");
      } else {
        const newProject = {
          id: Date.now(),
          name: form.name.trim(),
          description: form.description.trim(),
          category: form.category,
          status: form.status,
          progress: 0,
          tasks: 0,
          completed: 0,
          deadline: form.deadline
            ? new Date(`${form.deadline}T12:00:00`).toLocaleDateString(
                "en-US",
                {
                  month: "short",
                  day: "2-digit",
                  year: "numeric",
                },
              )
            : "Not set",
          members: [],
          color: "violet",
          taskRecords: [],
        };

        setProjects((current) => [newProject, ...current]);

        toast.success("New project created successfully!");
      }

      setModalOpen(false);
    } catch (error) {
      console.error("Project operation failed:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  // Actual project deletion
  const deleteProject = (project) => {
    setProjects((current) => current.filter((item) => item.id !== project.id));

    setActiveMenu(null);

    if (selectedProject?.id === project.id) {
      setSelectedProject(null);
    }

    toast.success(`"${project.name}" deleted successfully!`);
  };

  // Toast-based delete confirmation
  const requestDeleteProject = (project) => {
    setActiveMenu(null);

    toast.custom(
      (t) => (
        <div
          className={`w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#3A3C5C] bg-[#191A30] p-4 shadow-2xl shadow-black/40 transition-all ${
            t.visible ? "animate-enter" : "animate-leave"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
              <Trash2 size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-white">Delete project?</h3>

              <p className="mt-1 break-words text-xs leading-5 text-[#A2A6C0]">
                Are you sure you want to delete{" "}
                <span className="font-bold text-white">{project.name}</span>?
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
                deleteProject(project);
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

  // Open project details
  const openProject = (project) => {
    let taskRecords = project.taskRecords;

    if (!Array.isArray(taskRecords)) {
      const totalTasks = Number(project.tasks) || 0;
      const completedTasks = Number(project.completed) || 0;
      const members = project.members || [];

      taskRecords = Array.from({ length: totalTasks }, (_, index) => {
        const isCompleted = index < completedTasks;

        return {
          id: `${project.id}-task-${index + 1}`,
          title: isCompleted
            ? `Completed project task ${index + 1}`
            : `Project task ${index + 1}`,
          status: isCompleted
            ? "Done"
            : index === completedTasks
              ? "In Progress"
              : "To Do",
          priority:
            index % 3 === 0 ? "High" : index % 3 === 1 ? "Medium" : "Low",
          assignee: members[index % (members.length || 1)] || "Unassigned",
        };
      });
    }

    setSelectedProject({
      ...project,
      team: project.members || [],
      tasks: taskRecords,
    });
  };

  // Return from project details
  const handleBackFromDetails = (updatedProject) => {
    if (updatedProject) {
      setProjects((current) =>
        current.map((item) =>
          item.id === updatedProject.id ? updatedProject : item,
        ),
      );
    }

    setSelectedProject(null);
  };

  const formatDeadline = (deadline) => {
    if (!deadline) return "No deadline";

    return deadline;
  };

  if (selectedProject) {
    return (
      <ProjectDetails
        project={selectedProject}
        onBack={handleBackFromDetails}
      />
    );
  }

  return (
    <div className="space-y-7 pb-10 text-[#F4F4FB]">
      {/* Header */}
      <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[1.8px] text-[#9296B5]">
            <FolderKanban size={14} className="text-violet-400" />
            Workspace
            <span className="text-[#555875]">/</span>
            <span className="text-violet-300">Projects</span>
          </div>

          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Projects
          </h1>

          <p className="mt-2 text-sm text-[#9296B5]">
            Manage projects, track progress and keep your team aligned.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5 hover:shadow-violet-500/20"
        >
          <Plus size={17} />
          Create Project
        </button>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="group rounded-2xl border border-[#292A45] bg-[#191A30] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#48416F] hover:shadow-xl hover:shadow-black/10"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#9296B5]">
                  {stat.label}
                </p>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.background} ${stat.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <h3 className="font-heading text-3xl font-extrabold text-white">
                  {stat.value}
                </h3>

                <span className="text-[10px] font-semibold text-[#777C9F]">
                  FLOWZEN
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="rounded-2xl border border-[#292A45] bg-[#191A30] p-4 sm:p-5">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-3 py-2.5 text-[10px] font-bold transition ${
                  activeFilter === filter
                    ? "bg-gradient-to-r from-[#7547FF] to-[#5936D9] text-white shadow-md shadow-violet-950/30"
                    : "border border-transparent bg-[#22243D] text-[#A2A6C0] hover:border-[#454068] hover:bg-[#292B48] hover:text-white"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-xl border border-[#343653] bg-[#22243D] px-4 transition focus-within:border-violet-500/60 sm:max-w-[350px]">
              <Search size={16} className="shrink-0 text-[#9296B5]" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-[#777C9F]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-[#9296B5] hover:text-white"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("All Projects");
                  setSearch("");
                }}
                className="flex h-10 items-center gap-2 rounded-xl border border-[#343653] bg-[#22243D] px-3 text-xs font-semibold text-[#A2A6C0] transition hover:bg-[#2B2D49] hover:text-white"
              >
                <SlidersHorizontal size={14} />
                Reset
              </button>

              <div className="flex h-10 items-center rounded-xl border border-[#343653] bg-[#22243D] p-1">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  className={`flex h-8 w-9 items-center justify-center rounded-lg transition ${
                    view === "grid"
                      ? "bg-[#7547FF] text-white shadow-md shadow-violet-950/30"
                      : "text-[#9296B5] hover:text-white"
                  }`}
                >
                  <LayoutGrid size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-label="List view"
                  className={`flex h-8 w-9 items-center justify-center rounded-lg transition ${
                    view === "list"
                      ? "bg-[#7547FF] text-white shadow-md shadow-violet-950/30"
                      : "text-[#9296B5] hover:text-white"
                  }`}
                >
                  <List size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Project Results */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-white">
              {activeFilter}
            </h2>

            <p className="mt-1 text-xs text-[#9296B5]">
              Showing {filteredProjects.length} of {projects.length} projects
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-semibold text-[#9296B5]">
            <Sparkles size={13} className="text-violet-400" />
            Workspace overview
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#3A3C5C] bg-[#191A30] px-5 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7547FF]/10 text-violet-300">
              <FolderKanban size={30} />
            </div>

            <h3 className="mt-5 text-base font-bold text-white">
              No projects found
            </h3>

            <p className="mt-2 text-xs text-[#9296B5]">
              Try changing your search or filter to find a project.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveFilter("All Projects");
              }}
              className="mt-5 rounded-lg bg-[#7547FF]/15 px-4 py-2.5 text-xs font-bold text-violet-300 transition hover:bg-[#7547FF]/25"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div
            className={
              view === "grid"
                ? "grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3"
                : "flex flex-col gap-4"
            }
          >
            {filteredProjects.map((project) => {
              const colors = colorStyles[project.color] || colorStyles.indigo;

              const { total, completed } = getTaskCounts(project);
              const progress = getProjectProgress(project);
              const members = project.members || [];

              return (
                <article
                  key={project.id}
                  className={`group relative rounded-2xl border border-[#292A45] bg-[#191A30] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#49416E] hover:shadow-xl hover:shadow-black/15 sm:p-6 ${
                    activeMenu === project.id ? "z-40" : "z-0"
                  } ${view === "list" ? "lg:flex lg:items-center lg:gap-8" : ""}`}
                >
                  <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${colors.icon}`}
                      >
                        <FolderKanban size={21} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-white transition group-hover:text-violet-200">
                          {project.name}
                        </h3>

                        <p className="mt-1 text-[10px] font-medium text-[#9296B5]">
                          {project.category || "General"}
                        </p>
                      </div>
                    </div>

                    <div className="relative shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMenu(
                            activeMenu === project.id ? null : project.id,
                          )
                        }
                        aria-label={`Options for ${project.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9296B5] transition hover:bg-[#292B48] hover:text-white"
                      >
                        <MoreHorizontal size={19} />
                      </button>

                      {activeMenu === project.id && (
                        <div className="absolute right-0 top-10 z-[100] w-44 overflow-hidden rounded-xl border border-[#3A3C5C] bg-[#22243D] p-1.5 shadow-2xl shadow-black/30">
                          <button
                            type="button"
                            onClick={() => openEditModal(project)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-[#C4C8DE] transition hover:bg-[#303251] hover:text-white"
                          >
                            <Pencil size={14} />
                            Edit project
                          </button>

                          <button
                            type="button"
                            onClick={() => requestDeleteProject(project)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-medium text-rose-300 transition hover:bg-rose-500/10"
                          >
                            <Trash2 size={14} />
                            Delete project
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <p
                    className={`mt-4 text-xs leading-6 text-[#A2A6C0] ${
                      view === "list" ? "lg:max-w-[230px]" : "min-h-[48px]"
                    }`}
                  >
                    {project.description || "No project description provided."}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <span
                      className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold ${getStatusStyle(project.status)}`}
                    >
                      {project.status || "Planning"}
                    </span>

                    <span className="text-sm font-extrabold text-white">
                      {progress}%
                    </span>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#292A45]">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${colors.bar} transition-all duration-500`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#292A45] pt-4">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {members.slice(0, 4).map((member, index) => (
                          <div
                            key={`${project.id}-${index}`}
                            title={
                              typeof member === "string"
                                ? member
                                : member.name || "Team member"
                            }
                            className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#191A30] text-[9px] font-extrabold ${
                              avatarStyles[index % avatarStyles.length]
                            }`}
                          >
                            {getMemberInitials(member)}
                          </div>
                        ))}

                        {members.length > 4 && (
                          <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#191A30] bg-[#303251] text-[9px] font-bold text-white">
                            +{members.length - 4}
                          </div>
                        )}
                      </div>

                      <span className="text-[10px] text-[#9296B5]">
                        {completed}/{total} tasks
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-[#9296B5]">
                      <CalendarDays size={13} className="text-violet-300" />
                      {formatDeadline(project.deadline)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProject(project)}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#3A3C5C] bg-[#22243D] py-3 text-[11px] font-bold text-[#C4C8DE] transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-200"
                  >
                    View project
                    <ArrowUpRight size={15} />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-[520px] rounded-2xl border border-[#3A3C5C] bg-[#191A30] shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between border-b border-[#292A45] px-6 py-5">
              <div>
                <h2 className="font-heading text-lg font-bold text-white">
                  {editingProject ? "Edit Project" : "Create Project"}
                </h2>

                <p className="mt-1 text-xs text-[#9296B5]">
                  {editingProject
                    ? "Update your project information."
                    : "Add a new project to your workspace."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#292B48] text-[#A2A6C0] transition hover:bg-[#383A59] hover:text-white"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={saveProject} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                  Project Name *
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter project name"
                  className="h-11 w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 text-sm text-white outline-none transition placeholder:text-[#777C9F] focus:border-violet-500/70"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="What is this project about?"
                  className="w-full resize-none rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#777C9F] focus:border-violet-500/70"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                    Category
                  </label>

                  <div className="relative">
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                      className="h-11 w-full appearance-none rounded-xl border border-[#343653] bg-[#22243D] px-3 pr-9 text-xs text-white outline-none focus:border-violet-500/70"
                    >
                      <option>Development</option>
                      <option>Design</option>
                      <option>Marketing</option>
                      <option>Business</option>
                      <option>Research</option>
                      <option>General</option>
                    </select>

                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-3.5 text-[#9296B5]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                    Status
                  </label>

                  <div className="relative">
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                      className="h-11 w-full appearance-none rounded-xl border border-[#343653] bg-[#22243D] px-3 pr-9 text-xs text-white outline-none focus:border-violet-500/70"
                    >
                      <option>Planning</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                      <option>At Risk</option>
                      <option>On Hold</option>
                    </select>

                    <ChevronDown
                      size={15}
                      className="pointer-events-none absolute right-3 top-3.5 text-[#9296B5]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#C4C8DE]">
                  Deadline
                </label>

                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) =>
                    setForm({ ...form, deadline: e.target.value })
                  }
                  className="h-11 w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 text-xs text-white outline-none focus:border-violet-500/70 [color-scheme:dark]"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#292A45] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[#343653] px-5 py-3 text-xs font-bold text-[#A2A6C0] transition hover:bg-[#292B48] hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110"
                >
                  <Plus size={15} />
                  {editingProject ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
