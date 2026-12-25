import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Users,
  Target,
  FolderKanban,
  ListTodo,
  Pencil,
  X,
  Save,
  Check,
  Flag,
  CalendarCheck,
  ChevronDown,
  Sparkles,
  Circle,
} from "lucide-react";

const statusStyles = {
  "To Do": "bg-slate-500/15 text-slate-300 border-slate-500/20",
  "In Progress": "bg-indigo-500/15 text-indigo-300 border-indigo-500/20",
  Review: "bg-amber-500/15 text-amber-300 border-amber-500/20",
  Done: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
  Completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/20",
  "At Risk": "bg-rose-500/15 text-rose-300 border-rose-500/20",
  Planning: "bg-violet-500/15 text-violet-300 border-violet-500/20",
  "On Hold": "bg-slate-500/15 text-slate-300 border-slate-500/20",
};

const priorityStyles = {
  Low: "bg-slate-500/15 text-slate-300 border-slate-500/20",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-500/20",
  High: "bg-rose-500/15 text-rose-300 border-rose-500/20",
};

const avatarColors = [
  "bg-violet-500/20 text-violet-300",
  "bg-sky-500/20 text-sky-300",
  "bg-emerald-500/20 text-emerald-300",
  "bg-pink-500/20 text-pink-300",
];

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const toInputDate = (date) => {
  if (!date) return "";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function ProjectDetails({ project, onBack }) {
  const [projectData, setProjectData] = useState({ ...project });

  const [tasks, setTasks] = useState(
    (project?.tasks || []).map((task, index) => ({
      ...task,
      id: task.id ?? index + 1,
      status: task.status || "To Do",
    })),
  );

  const [isEditing, setIsEditing] = useState(false);

  const [editForm, setEditForm] = useState({
    name: project?.name || project?.title || "",
    description: project?.description || "",
    category: project?.category || "General",
    status: project?.status || "In Progress",
    priority: project?.priority || "Medium",
    deadline: toInputDate(project?.deadline || project?.dueDate || ""),
  });

  const completedTasks = tasks.filter(
    (task) =>
      task.status === "Done" ||
      task.status === "Completed" ||
      task.completed === true,
  ).length;

  const remainingTasks = tasks.length - completedTasks;

  const progress =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : Number(projectData?.progress || 0);

  const status =
    tasks.length > 0 && completedTasks === tasks.length
      ? "Completed"
      : projectData?.status || "In Progress";

  const name = projectData?.name || projectData?.title || "Untitled Project";

  const description =
    projectData?.description ||
    "Manage your project, track progress and collaborate with your team.";

  const category = projectData?.category || "General";
  const priority = projectData?.priority || "Medium";
  const deadline = projectData?.deadline || projectData?.dueDate || "";

  const members = projectData?.team || projectData?.members || [];

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSaveProject = (e) => {
    e.preventDefault();

    if (!editForm.name.trim()) return;

    const formattedDeadline = editForm.deadline
      ? new Date(`${editForm.deadline}T12:00:00`).toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        })
      : "";

    const updatedProject = {
      ...projectData,
      ...editForm,
      name: editForm.name.trim(),
      title: editForm.name.trim(),
      deadline: formattedDeadline,
      dueDate: editForm.deadline,
    };

    setProjectData(updatedProject);
    setIsEditing(false);
  };

  const toggleTask = (taskId) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: task.status === "Done" ? "To Do" : "Done",
              completed: task.status !== "Done",
            }
          : task,
      ),
    );
  };

  const updateTaskStatus = (taskId, newStatus) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: newStatus,
              completed: newStatus === "Done",
            }
          : task,
      ),
    );
  };

  const handleBack = () => {
    onBack({
      ...projectData,
      progress,
      status,
      tasks: tasks.length,
      completed: completedTasks,
      taskRecords: tasks,
      members,
      team: members,
    });
  };

  const projectInfo = [
    {
      icon: FolderKanban,
      label: "Category",
      value: category,
      color: "text-violet-300 bg-violet-500/15",
    },
    {
      icon: Flag,
      label: "Priority",
      value: priority,
      color: "text-amber-300 bg-amber-500/15",
    },
    {
      icon: CalendarDays,
      label: "Deadline",
      value: formatDate(deadline),
      color: "text-sky-300 bg-sky-500/15",
    },
    {
      icon: Users,
      label: "Team Members",
      value: members.length,
      color: "text-pink-300 bg-pink-500/15",
    },
  ];

  const stats = [
    {
      icon: ListTodo,
      label: "Total Tasks",
      value: tasks.length,
      color: "bg-violet-500/15 text-violet-300",
    },
    {
      icon: CheckCircle2,
      label: "Completed",
      value: completedTasks,
      color: "bg-emerald-500/15 text-emerald-300",
    },
    {
      icon: Clock3,
      label: "Remaining",
      value: remainingTasks,
      color: "bg-amber-500/15 text-amber-300",
    },
    {
      icon: Users,
      label: "Team Members",
      value: members.length,
      color: "bg-pink-500/15 text-pink-300",
    },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-7 pb-10 text-[#F4F4FB]">
      {/* Header */}

      <section className="space-y-5">
        <button
          onClick={handleBack}
          className="group flex w-fit items-center gap-2 text-xs font-bold text-[#9296B5] transition hover:text-violet-300"
        >
          <ArrowLeft
            size={17}
            className="transition group-hover:-translate-x-1"
          />
          Back to Projects
        </button>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-lg border border-violet-500/20 bg-violet-500/15 px-3 py-1.5 text-[10px] font-bold text-violet-300">
                {category}
              </span>

              <span
                className={`rounded-lg border px-3 py-1.5 text-[10px] font-bold ${
                  statusStyles[status] || statusStyles["In Progress"]
                }`}
              >
                {status}
              </span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {name}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#9296B5]">
              {description}
            </p>
          </div>

          <button
            onClick={() => setIsEditing(true)}
            className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-[#3A3C5C] bg-[#22243D] px-5 text-xs font-bold text-[#C4C8DE] transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-violet-200"
          >
            <Pencil size={15} />
            Edit Project
          </button>
        </div>
      </section>

      {/* Progress Card */}

      <section className="relative overflow-hidden rounded-3xl border border-[#292A45] bg-[#191A30] p-6 shadow-[0_8px_30px_rgba(0,0,0,0.12)] sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold text-[#9296B5]">
              Overall project progress
            </p>

            <div className="mt-3 flex items-baseline gap-2">
              <h2 className="font-heading text-5xl font-extrabold tracking-tight text-white">
                {progress}%
              </h2>

              <span className="text-xs font-medium text-[#9296B5]">
                completed
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-[#343653] bg-[#22243D] p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <Target size={23} />
            </div>

            <div>
              <p className="text-sm font-bold text-white">
                {completedTasks} of {tasks.length} tasks
              </p>
              <p className="mt-1 text-[10px] text-[#9296B5]">Tasks completed</p>
            </div>
          </div>
        </div>

        <div className="relative mt-8 h-3 overflow-hidden rounded-full bg-[#292A45]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7547FF] via-violet-500 to-[#38BDF8] shadow-[0_0_16px_rgba(117,71,255,0.35)] transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex justify-between text-[10px] font-medium text-[#777C9F]">
          <span>Project started</span>
          <span>{remainingTasks} tasks remaining</span>
        </div>
      </section>

      {/* Stats */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="group rounded-2xl border border-[#292A45] bg-[#191A30] p-5 transition hover:-translate-y-1 hover:border-[#48416F]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#9296B5]">
                    {stat.label}
                  </p>

                  <h3 className="mt-3 font-heading text-3xl font-extrabold text-white">
                    {stat.value}
                  </h3>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Content */}

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Tasks */}

        <div className="min-w-0 space-y-5 xl:col-span-2">
          <div className="overflow-hidden rounded-3xl border border-[#292A45] bg-[#191A30] shadow-[0_8px_30px_rgba(0,0,0,0.10)]">
            <div className="flex flex-col justify-between gap-3 border-b border-[#292A45] p-5 sm:flex-row sm:items-center sm:p-6">
              <div>
                <h2 className="font-heading text-lg font-bold text-white">
                  Project Tasks
                </h2>

                <p className="mt-1 text-xs text-[#9296B5]">
                  Manage and track your project tasks
                </p>
              </div>

              <span className="w-fit rounded-xl border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-[10px] font-bold text-violet-300">
                {completedTasks}/{tasks.length} completed
              </span>
            </div>

            <div className="divide-y divide-[#292A45]">
              {tasks.length > 0 ? (
                tasks.map((task) => {
                  const isDone =
                    task.status === "Done" || task.status === "Completed";

                  return (
                    <div
                      key={task.id}
                      className="flex flex-col gap-4 p-5 transition hover:bg-[#20213A]/70 sm:flex-row sm:items-center sm:justify-between sm:p-6"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <button
                          onClick={() => toggleTask(task.id)}
                          title="Toggle task completion"
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                            isDone
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-[#555875] text-transparent hover:border-violet-400 hover:text-violet-300"
                          }`}
                        >
                          <Check size={13} />
                        </button>

                        <div className="min-w-0">
                          <p
                            className={`text-sm font-bold ${
                              isDone
                                ? "text-[#777C9F] line-through"
                                : "text-white"
                            }`}
                          >
                            {task.title || task.name || "Untitled Task"}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-lg border px-2 py-1 text-[9px] font-bold ${
                                priorityStyles[task.priority] ||
                                priorityStyles.Medium
                              }`}
                            >
                              {task.priority || "Medium"} Priority
                            </span>

                            {task.dueDate && (
                              <span className="flex items-center gap-1 text-[10px] text-[#9296B5]">
                                <CalendarDays size={12} />
                                {formatDate(task.dueDate)}
                              </span>
                            )}

                            {task.assignee && (
                              <span className="text-[10px] text-[#777C9F]">
                                Assigned:{" "}
                                {typeof task.assignee === "string"
                                  ? task.assignee
                                  : task.assignee.name || "Team member"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 sm:ml-4">
                        <div className="relative w-full sm:w-auto">
                          <select
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus(task.id, e.target.value)
                            }
                            className={`w-full appearance-none rounded-xl border px-3 py-2.5 pr-8 text-[10px] font-bold outline-none transition sm:w-[145px] ${
                              statusStyles[task.status] || statusStyles["To Do"]
                            }`}
                          >
                            <option value="To Do">To Do</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Review">Review</option>
                            <option value="Done">Done</option>
                          </select>

                          <ChevronDown
                            size={13}
                            className="pointer-events-none absolute right-3 top-3 text-current"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                    <ListTodo size={25} />
                  </div>

                  <h3 className="mt-4 text-sm font-bold text-white">
                    No tasks yet
                  </h3>

                  <p className="mt-2 text-xs text-[#9296B5]">
                    Tasks for this project will appear here.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Information */}

        <div className="space-y-6">
          {/* Project Information */}

          <div className="rounded-3xl border border-[#292A45] bg-[#191A30] p-6">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-violet-300" />
              <h2 className="font-heading text-base font-bold text-white">
                Project Information
              </h2>
            </div>

            <div className="mt-6 space-y-5">
              {projectInfo.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="flex items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-medium text-[#9296B5]">
                        {item.label}
                      </p>

                      <p className="mt-1 truncate text-xs font-bold text-white">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Team */}

          <div className="rounded-3xl border border-[#292A45] bg-[#191A30] p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-bold text-white">
                Team Members
              </h2>

              <span className="rounded-lg bg-[#292A45] px-2.5 py-1 text-[10px] font-bold text-[#C4C8DE]">
                {members.length}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {members.length > 0 ? (
                members.map((member, index) => {
                  const memberName =
                    typeof member === "string"
                      ? member
                      : member.name || member.fullName || "Team Member";

                  return (
                    <div
                      key={member.id || index}
                      className="flex items-center gap-3"
                    >
                      {member.avatar ? (
                        <img
                          src={member.avatar}
                          alt={memberName}
                          className="h-10 w-10 rounded-full border border-[#343653] object-cover"
                        />
                      ) : (
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${
                            avatarColors[index % avatarColors.length]
                          }`}
                        >
                          {getInitials(memberName)}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {memberName}
                        </p>

                        <p className="mt-1 text-[10px] text-[#9296B5]">
                          {typeof member === "string"
                            ? "Team Member"
                            : member.role || "Team Member"}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl border border-dashed border-[#3A3C5C] p-5 text-center">
                  <Users size={22} className="mx-auto text-[#777C9F]" />
                  <p className="mt-2 text-xs text-[#9296B5]">
                    No team members assigned.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Deadline */}

          <div className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-gradient-to-br from-[#6840DB] via-[#5936C8] to-[#35266F] p-6 shadow-xl shadow-violet-950/20">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />

            <div className="relative">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/15">
                <CalendarCheck size={21} />
              </div>

              <p className="mt-5 text-xs font-medium text-violet-100">
                Project Deadline
              </p>

              <h3 className="mt-2 text-xl font-extrabold text-white">
                {formatDate(deadline)}
              </h3>

              <div className="mt-6 flex items-center justify-between text-[10px] text-violet-100">
                <span>Overall progress</span>
                <span className="font-bold text-white">{progress}%</span>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-white transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Edit Project Modal */}

      {isEditing && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setIsEditing(false);
            }
          }}
        >
          <div className="my-auto max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#3A3C5C] bg-[#191A30] p-6 shadow-2xl shadow-black/40 sm:p-8">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-xl font-extrabold text-white">
                  Edit Project
                </h2>

                <p className="mt-1 text-xs text-[#9296B5]">
                  Update your project information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#292B48] text-[#A2A6C0] transition hover:bg-[#383A59] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Project Name
                </label>

                <input
                  required
                  name="name"
                  value={editForm.name}
                  onChange={handleEditChange}
                  placeholder="Enter project name"
                  className="h-11 w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 text-sm text-white outline-none transition placeholder:text-[#777C9F] focus:border-violet-500/70"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                  Description
                </label>

                <textarea
                  name="description"
                  value={editForm.description}
                  onChange={handleEditChange}
                  rows={4}
                  placeholder="Describe your project..."
                  className="w-full resize-none rounded-xl border border-[#343653] bg-[#22243D] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#777C9F] focus:border-violet-500/70"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Category
                  </label>

                  <input
                    name="category"
                    value={editForm.category}
                    onChange={handleEditChange}
                    placeholder="Development"
                    className="h-11 w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 text-sm text-white outline-none transition focus:border-violet-500/70"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Priority
                  </label>

                  <select
                    name="priority"
                    value={editForm.priority}
                    onChange={handleEditChange}
                    className="h-11 w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 text-xs text-white outline-none focus:border-violet-500/70"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Project Status
                  </label>

                  <select
                    name="status"
                    value={editForm.status}
                    onChange={handleEditChange}
                    className="h-11 w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 text-xs text-white outline-none focus:border-violet-500/70"
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="At Risk">At Risk</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-[#C4C8DE]">
                    Deadline
                  </label>

                  <input
                    type="date"
                    name="deadline"
                    value={editForm.deadline}
                    onChange={handleEditChange}
                    className="h-11 w-full rounded-xl border border-[#343653] bg-[#22243D] px-4 text-xs text-white outline-none focus:border-violet-500/70 [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#292A45] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-xl border border-[#343653] px-5 py-3 text-xs font-bold text-[#A2A6C0] transition hover:bg-[#292B48] hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-6 py-3 text-xs font-bold text-white shadow-lg shadow-violet-950/30 transition hover:brightness-110"
                >
                  <Save size={15} />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProjectDetails;
