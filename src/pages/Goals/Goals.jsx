import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Target,
  Plus,
  Search,
  SlidersHorizontal,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Check,
  CalendarDays,
  TrendingUp,
  Trophy,
  Flag,
  Sparkles,
  CircleCheck,
  Clock3,
  Users,
  LayoutGrid,
  List,
  ArrowUpRight,
  Crosshair,
  ChartNoAxesCombined,
} from "lucide-react";

const STORAGE_KEY = "flowzen_goals";

const initialGoals = [
  {
    id: 1,
    title: "Improve Customer Satisfaction",
    description:
      "Deliver an exceptional customer experience and improve overall satisfaction.",
    owner: "Sarah Mitchell",
    department: "Customer Success",
    period: "Q1 2027",
    priority: "High",
    status: "In Progress",
    progress: 68,
    dueDate: "2027-03-31",
    keyResults: [
      { id: 11, title: "Reach 95% customer satisfaction", progress: 80 },
      { id: 12, title: "Reduce response time below 2 hours", progress: 60 },
      { id: 13, title: "Resolve 90% of support tickets", progress: 65 },
    ],
  },
  {
    id: 2,
    title: "Launch New Product Experience",
    description:
      "Build and launch the next generation of our product experience.",
    owner: "Michael Chen",
    department: "Product",
    period: "Q1 2027",
    priority: "High",
    status: "In Progress",
    progress: 45,
    dueDate: "2027-03-20",
    keyResults: [
      { id: 21, title: "Complete product design", progress: 75 },
      { id: 22, title: "Finish development milestones", progress: 35 },
      { id: 23, title: "Launch public beta", progress: 25 },
    ],
  },
  {
    id: 3,
    title: "Grow Monthly Recurring Revenue",
    description: "Increase revenue through customer acquisition and retention.",
    owner: "David Wilson",
    department: "Marketing",
    period: "Q1 2027",
    priority: "Medium",
    status: "In Progress",
    progress: 52,
    dueDate: "2027-03-31",
    keyResults: [
      { id: 31, title: "Acquire 200 new customers", progress: 55 },
      { id: 32, title: "Increase conversion rate to 8%", progress: 49 },
    ],
  },
  {
    id: 4,
    title: "Improve Engineering Productivity",
    description:
      "Optimize development processes and improve engineering efficiency.",
    owner: "Emily Rodriguez",
    department: "Engineering",
    period: "Q1 2027",
    priority: "Medium",
    status: "At Risk",
    progress: 28,
    dueDate: "2027-03-15",
    keyResults: [
      { id: 41, title: "Reduce deployment time by 40%", progress: 30 },
      { id: 42, title: "Automate testing workflows", progress: 26 },
    ],
  },
  {
    id: 5,
    title: "Build a Stronger Team Culture",
    description:
      "Improve collaboration, employee engagement and team communication.",
    owner: "Jessica Brown",
    department: "Human Resources",
    period: "Q1 2027",
    priority: "Low",
    status: "Completed",
    progress: 100,
    dueDate: "2027-02-28",
    keyResults: [
      { id: 51, title: "Organize team building sessions", progress: 100 },
      { id: 52, title: "Reach 90% engagement score", progress: 100 },
    ],
  },
];

const emptyForm = {
  title: "",
  description: "",
  owner: "",
  department: "Engineering",
  period: "Q1 2027",
  priority: "Medium",
  dueDate: "",
  keyResults: [{ id: Date.now(), title: "", progress: 0 }],
};

const departments = [
  "Engineering",
  "Product",
  "Marketing",
  "Sales",
  "Customer Success",
  "Human Resources",
  "Design",
  "Operations",
];

function readGoals() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : initialGoals;
  } catch {
    return initialGoals;
  }
}

function getProgress(goal) {
  if (!goal.keyResults?.length) {
    return Number(goal.progress) || 0;
  }

  return Math.round(
    goal.keyResults.reduce(
      (total, result) => total + Number(result.progress || 0),
      0,
    ) / goal.keyResults.length,
  );
}

function getStatus(goal) {
  const progress = getProgress(goal);

  if (progress === 100) return "Completed";
  if (goal.status === "At Risk") return "At Risk";
  if (progress === 0) return "Not Started";

  return "In Progress";
}

function getStatusStyle(status) {
  const styles = {
    Completed: "bg-[#35D6A0]/10 text-[#54E2B1] border-[#35D6A0]/20",
    "In Progress": "bg-[#8B72FF]/10 text-[#B5A2FF] border-[#8B72FF]/20",
    "At Risk": "bg-[#FF9D59]/10 text-[#FFB77D] border-[#FF9D59]/20",
    "Not Started": "bg-[#9296B5]/10 text-[#B8BCD3] border-[#9296B5]/20",
  };

  return styles[status] || styles["Not Started"];
}

function getPriorityStyle(priority) {
  const styles = {
    High: "bg-[#FF6B7A]/10 text-[#FF8995]",
    Medium: "bg-[#FFB45F]/10 text-[#FFC47F]",
    Low: "bg-[#43D6A3]/10 text-[#65E3B7]",
  };

  return styles[priority] || styles.Medium;
}

function formatDate(date) {
  if (!date) return "No deadline";

  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/* Reusable delete confirmation toast */
function showDeleteConfirmation({ title, description, onConfirm }) {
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
}

/* Theme compatibility */
const themeStyles = `
  html[data-theme="light"] .flowzen-goals {
    color: #20233A;
  }

  html[data-theme="light"] .flowzen-goals [class~="bg-[#191A30]"],
  html[data-theme="light"] .flowzen-goals [class~="bg-[#252640]"],
  html[data-theme="light"] .flowzen-goals [class~="bg-[#20213A]"] {
    background-color: #FFFFFF;
  }

  html[data-theme="light"] .flowzen-goals [class~="bg-[#22243D]"],
  html[data-theme="light"] .flowzen-goals [class~="bg-[#1C1D34]"] {
    background-color: #F5F6FA;
  }

  html[data-theme="light"] .flowzen-goals [class~="bg-[#30314D]"] {
    background-color: #E8EAF2;
  }

  html[data-theme="light"] .flowzen-goals [class~="text-white"] {
    color: #20233A;
  }

  html[data-theme="light"] .flowzen-goals [class~="text-[#D8DAEA]"],
  html[data-theme="light"] .flowzen-goals [class~="text-[#D4D6E8]"],
  html[data-theme="light"] .flowzen-goals [class~="text-[#C4C8DE]"] {
    color: #454B63;
  }

  html[data-theme="light"] .flowzen-goals [class~="text-[#9296B5]"],
  html[data-theme="light"] .flowzen-goals [class~="text-[#858BAA]"],
  html[data-theme="light"] .flowzen-goals [class~="text-[#A5AAC6]"],
  html[data-theme="light"] .flowzen-goals [class~="text-[#777D9D]"] {
    color: #737B91;
  }

  html[data-theme="light"] .flowzen-goals [class~="border-[#292A45]"],
  html[data-theme="light"] .flowzen-goals [class~="border-[#393957]"] {
    border-color: #E3E6EF;
  }

  html[data-theme="light"] .flowzen-goals [class~="border-[#514578]"] {
    border-color: #CFC5F5;
  }

  html[data-theme="light"] .flowzen-goals input:not([type="range"]),
  html[data-theme="light"] .flowzen-goals textarea,
  html[data-theme="light"] .flowzen-goals select {
    background-color: #F5F6FA;
    color: #20233A;
    border-color: #DDE1EC;
  }

  html[data-theme="light"] .flowzen-goals input::placeholder,
  html[data-theme="light"] .flowzen-goals textarea::placeholder {
    color: #9298AA;
  }

  html[data-theme="light"] .flowzen-goals option {
    background-color: #FFFFFF;
    color: #20233A;
  }

  html[data-theme="light"] .flowzen-goals [class~="hover:bg-[#30314F]"]:hover,
  html[data-theme="light"] .flowzen-goals [class~="hover:bg-[#252640]"]:hover {
    background-color: #EEEAFB;
  }

  html[data-theme="light"] .flowzen-goals [class~="bg-[#20213A]"] {
    background-color: #F7F7FC;
  }

  html[data-theme="light"] .flowzen-goals [class~="bg-[#17182E]/70"] {
    background-color: #E6E7F0;
  }

  html[data-theme="light"] .flowzen-goals [class~="border-dashed"] {
    border-color: #D5D8E5;
  }
`;

function GoalModal({ goal, onClose, onSave }) {
  const [form, setForm] = useState(() =>
    goal
      ? {
          ...goal,
          keyResults: goal.keyResults?.length
            ? goal.keyResults.map((item) => ({ ...item }))
            : [{ id: Date.now(), title: "", progress: 0 }],
        }
      : {
          ...emptyForm,
          keyResults: [{ id: Date.now(), title: "", progress: 0 }],
        },
  );

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateKeyResult = (id, field, value) => {
    setForm((current) => ({
      ...current,
      keyResults: current.keyResults.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    }));
  };

  const addKeyResult = () => {
    setForm((current) => ({
      ...current,
      keyResults: [
        ...current.keyResults,
        {
          id: Date.now() + Math.random(),
          title: "",
          progress: 0,
        },
      ],
    }));
  };

  const removeKeyResult = (id) => {
    const result = form.keyResults.find((item) => item.id === id);

    if (!result) return;

    showDeleteConfirmation({
      title: "Remove key result?",
      description: `Are you sure you want to remove "${result.title || "this key result"}"?`,
      onConfirm: () => {
        setForm((current) => ({
          ...current,
          keyResults: current.keyResults.filter((item) => item.id !== id),
        }));

        toast.success("Key result removed.");
      },
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validResults = form.keyResults.filter((item) => item.title.trim());

    if (!form.title.trim()) {
      toast.error("Please enter an objective title.");
      return;
    }

    if (!form.owner.trim()) {
      toast.error("Please enter an owner name.");
      return;
    }

    if (validResults.length === 0) {
      toast.error("Please add at least one key result.");
      return;
    }

    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      owner: form.owner.trim(),
      keyResults: validResults,
      progress: Math.round(
        validResults.reduce(
          (sum, item) => sum + Number(item.progress || 0),
          0,
        ) / validResults.length,
      ),
    });
  };

  return (
    <div className="flowzen-goals fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
      <style>{themeStyles}</style>

      <div className="my-auto w-full max-w-[650px] overflow-hidden rounded-3xl border border-[#393957] bg-[#191A30] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#292A45] px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-white">
              {goal ? "Edit Objective" : "Create New Objective"}
            </h2>

            <p className="mt-1 text-xs text-[#9296B5]">
              Define your objective and measurable key results.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#252640] text-[#AEB4D0] transition hover:bg-[#35304F] hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="max-h-[75vh] space-y-5 overflow-y-auto p-6"
        >
          <div>
            <label className="mb-2 block text-xs font-semibold text-[#D8DAEA]">
              Objective title *
            </label>

            <input
              required
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g. Improve customer satisfaction"
              className="h-11 w-full rounded-xl border border-[#393957] bg-[#22243D] px-4 text-sm text-white outline-none transition placeholder:text-[#777D9D] focus:border-[#805AFF]"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#D8DAEA]">
              Description
            </label>

            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Describe what you want to achieve..."
              className="w-full resize-none rounded-xl border border-[#393957] bg-[#22243D] p-4 text-sm text-white outline-none placeholder:text-[#777D9D] focus:border-[#805AFF]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-semibold text-[#D8DAEA]">
                Owner *
              </label>

              <input
                required
                value={form.owner}
                onChange={(e) => updateField("owner", e.target.value)}
                placeholder="Owner name"
                className="h-11 w-full rounded-xl border border-[#393957] bg-[#22243D] px-4 text-sm text-white outline-none placeholder:text-[#777D9D] focus:border-[#805AFF]"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#D8DAEA]">
                Department
              </label>

              <select
                value={form.department}
                onChange={(e) => updateField("department", e.target.value)}
                className="h-11 w-full rounded-xl border border-[#393957] bg-[#22243D] px-3 text-sm text-white outline-none focus:border-[#805AFF]"
              >
                {departments.map((department) => (
                  <option key={department}>{department}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#D8DAEA]">
                Time period
              </label>

              <select
                value={form.period}
                onChange={(e) => updateField("period", e.target.value)}
                className="h-11 w-full rounded-xl border border-[#393957] bg-[#22243D] px-3 text-sm text-white outline-none focus:border-[#805AFF]"
              >
                {[
                  "Q1 2027",
                  "Q2 2027",
                  "Q3 2027",
                  "Q4 2027",
                  "Annual 2027",
                ].map((period) => (
                  <option key={period}>{period}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#D8DAEA]">
                Priority
              </label>

              <select
                value={form.priority}
                onChange={(e) => updateField("priority", e.target.value)}
                className="h-11 w-full rounded-xl border border-[#393957] bg-[#22243D] px-3 text-sm text-white outline-none focus:border-[#805AFF]"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-semibold text-[#D8DAEA]">
                Target deadline
              </label>

              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => updateField("dueDate", e.target.value)}
                className="h-11 w-full rounded-xl border border-[#393957] bg-[#22243D] px-4 text-sm text-white outline-none focus:border-[#805AFF]"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#393957] bg-[#20213A] p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">Key Results</h3>

                <p className="mt-1 text-[11px] text-[#9296B5]">
                  Add measurable outcomes for this objective.
                </p>
              </div>

              <span className="rounded-lg bg-[#7547FF]/15 px-2.5 py-1 text-[10px] font-bold text-[#BBA8FF]">
                {form.keyResults.length} Results
              </span>
            </div>

            <div className="space-y-3">
              {form.keyResults.map((result, index) => (
                <div
                  key={result.id}
                  className="rounded-xl border border-[#393957] bg-[#252640] p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#AFA4E9]">
                      Key Result {index + 1}
                    </span>

                    {form.keyResults.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeKeyResult(result.id)}
                        className="text-[#9296B5] transition hover:text-[#FF7C8B]"
                        title="Remove key result"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <input
                    value={result.title}
                    onChange={(e) =>
                      updateKeyResult(result.id, "title", e.target.value)
                    }
                    placeholder="Describe a measurable result..."
                    className="h-10 w-full rounded-lg border border-[#393957] bg-[#1C1D34] px-3 text-xs text-white outline-none placeholder:text-[#777D9D] focus:border-[#805AFF]"
                  />

                  <div className="mt-3 flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={result.progress}
                      onChange={(e) =>
                        updateKeyResult(
                          result.id,
                          "progress",
                          Number(e.target.value),
                        )
                      }
                      className="h-1.5 flex-1 cursor-pointer accent-[#8B72FF]"
                    />

                    <span className="w-10 text-right text-xs font-bold text-[#C2B2FF]">
                      {result.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addKeyResult}
              className="mt-3 flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-[#B9A5FF] transition hover:bg-[#7547FF]/10"
            >
              <Plus size={15} />
              Add Key Result
            </button>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#292A45] pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-[#393957] px-5 text-xs font-semibold text-[#C4C8DE] transition hover:bg-[#252640]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-6 text-xs font-bold text-white shadow-lg shadow-[#7547FF]/20 transition hover:brightness-110"
            >
              <Check size={15} />
              {goal ? "Save Changes" : "Create Objective"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Goals() {
  const [goals, setGoals] = useState(readGoals);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [periodFilter, setPeriodFilter] = useState("All");
  const [view, setView] = useState("grid");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [menuGoal, setMenuGoal] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
    } catch {
      toast.error("Unable to save goals. Storage may be full.");
    }
  }, [goals]);

  const stats = useMemo(() => {
    const total = goals.length;

    const completed = goals.filter(
      (goal) => getStatus(goal) === "Completed",
    ).length;

    const atRisk = goals.filter((goal) => getStatus(goal) === "At Risk").length;

    const average = total
      ? Math.round(
          goals.reduce((sum, goal) => sum + getProgress(goal), 0) / total,
        )
      : 0;

    return {
      total,
      completed,
      atRisk,
      average,
    };
  }, [goals]);

  const filteredGoals = useMemo(() => {
    return goals.filter((goal) => {
      const matchesSearch = [
        goal.title,
        goal.description,
        goal.owner,
        goal.department,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || getStatus(goal) === statusFilter;

      const matchesPeriod =
        periodFilter === "All" || goal.period === periodFilter;

      return matchesSearch && matchesStatus && matchesPeriod;
    });
  }, [goals, search, statusFilter, periodFilter]);

  const saveGoal = (data) => {
    if (editingGoal) {
      setGoals((current) =>
        current.map((goal) =>
          goal.id === editingGoal.id ? { ...data, id: goal.id } : goal,
        ),
      );

      toast.success("Objective updated successfully.");
    } else {
      setGoals((current) => [
        {
          ...data,
          id: Date.now(),
          status: "In Progress",
        },
        ...current,
      ]);

      toast.success("New objective created successfully.");
    }

    setModalOpen(false);
    setEditingGoal(null);
  };

  const deleteGoal = (id) => {
    setGoals((current) => current.filter((goal) => goal.id !== id));
    setMenuGoal(null);

    toast.success("Objective deleted successfully.");
  };

  const requestDeleteGoal = (goal) => {
    setMenuGoal(null);

    showDeleteConfirmation({
      title: "Delete objective?",
      description: `Are you sure you want to delete "${goal.title}"? This action cannot be undone.`,
      onConfirm: () => deleteGoal(goal.id),
    });
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setModalOpen(true);
    setMenuGoal(null);
  };

  const openCreate = () => {
    setEditingGoal(null);
    setModalOpen(true);
  };

  const statsItems = [
    {
      label: "Total Objectives",
      value: stats.total,
      icon: Target,
      color: "#A88AFF",
      detail: "Across all departments",
    },
    {
      label: "Completed Goals",
      value: stats.completed,
      icon: Trophy,
      color: "#45D6A6",
      detail: "Successfully achieved",
    },
    {
      label: "Average Progress",
      value: `${stats.average}%`,
      icon: TrendingUp,
      color: "#61A8FF",
      detail: "Overall completion",
    },
    {
      label: "At Risk",
      value: stats.atRisk,
      icon: Flag,
      color: "#FFAD67",
      detail: "Need your attention",
    },
  ];

  return (
    <div className="flowzen-goals space-y-7 pb-10 text-white">
      <style>{themeStyles}</style>

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2px] text-[#A995FF]">
            <Target size={14} />
            Performance Management
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Goals & OKRs
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#9296B5]">
            Set meaningful objectives, track key results and keep your team
            moving towards success.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 text-xs font-bold text-white shadow-lg shadow-[#7547FF]/20 transition hover:-translate-y-0.5 hover:brightness-110"
        >
          <Plus size={17} />
          Create Objective
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statsItems.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#292A45] bg-[#191A30] p-4 transition hover:border-[#514578] sm:p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold text-[#A5AAC6]">
                  {stat.label}
                </p>

                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${stat.color}18`,
                    color: stat.color,
                  }}
                >
                  <Icon size={18} />
                </div>
              </div>

              <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
                {stat.value}
              </h3>

              <p className="mt-1 text-[10px] text-[#858BAA]">{stat.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Progress Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#51417E] bg-gradient-to-r from-[#30245C] via-[#28254E] to-[#202B50] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-[#8C64FF]/20 blur-[65px]" />

        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7547FF]/25 text-[#C5B2FF]">
              <ChartNoAxesCombined size={24} />
            </div>

            <div>
              <p className="text-sm font-bold text-white">
                Workspace goal performance
              </p>

              <p className="mt-1 max-w-lg text-xs leading-relaxed text-[#C0B9E0]">
                Your workspace is currently averaging {stats.average}% progress
                across {stats.total} objectives.
              </p>
            </div>
          </div>

          <div className="relative min-w-[150px]">
            <div className="mb-2 flex items-center justify-between text-[10px] font-semibold">
              <span className="text-[#C4B9ED]">Overall progress</span>

              <span className="text-white">{stats.average}%</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-[#17182E]/70">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] to-[#67A7FF] transition-all duration-500"
                style={{ width: `${stats.average}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-[330px]">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#858BAA]"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search objectives, owners..."
            className="h-11 w-full rounded-xl border border-[#292A45] bg-[#191A30] pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-[#777D9D] focus:border-[#805AFF]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-10 items-center gap-2 rounded-xl border border-[#292A45] bg-[#191A30] px-3">
            <SlidersHorizontal size={14} className="text-[#A995FF]" />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="max-w-[125px] bg-transparent text-[11px] font-semibold text-[#D4D6E8] outline-none"
            >
              <option value="All">All statuses</option>
              <option>In Progress</option>
              <option>Completed</option>
              <option>At Risk</option>
              <option>Not Started</option>
            </select>
          </div>

          <div className="flex h-10 items-center gap-2 rounded-xl border border-[#292A45] bg-[#191A30] px-3">
            <CalendarDays size={14} className="text-[#A995FF]" />

            <select
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="max-w-[115px] bg-transparent text-[11px] font-semibold text-[#D4D6E8] outline-none"
            >
              <option value="All">All periods</option>

              {["Q1 2027", "Q2 2027", "Q3 2027", "Q4 2027", "Annual 2027"].map(
                (period) => (
                  <option key={period}>{period}</option>
                ),
              )}
            </select>
          </div>

          <div className="flex h-10 items-center rounded-xl border border-[#292A45] bg-[#191A30] p-1">
            <button
              onClick={() => setView("grid")}
              className={`flex h-8 w-9 items-center justify-center rounded-lg transition ${
                view === "grid"
                  ? "bg-[#7547FF]/25 text-[#C6B4FF]"
                  : "text-[#858BAA] hover:text-white"
              }`}
              title="Grid view"
            >
              <LayoutGrid size={16} />
            </button>

            <button
              onClick={() => setView("list")}
              className={`flex h-8 w-9 items-center justify-center rounded-lg transition ${
                view === "list"
                  ? "bg-[#7547FF]/25 text-[#C6B4FF]"
                  : "text-[#858BAA] hover:text-white"
              }`}
              title="List view"
            >
              <List size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Results Heading */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white">All Objectives</h2>

          <p className="mt-1 text-[10px] text-[#858BAA]">
            Showing {filteredGoals.length} of {goals.length} objectives
          </p>
        </div>

        <span className="rounded-lg border border-[#393957] bg-[#191A30] px-3 py-1.5 text-[10px] font-semibold text-[#B5A5FF]">
          {filteredGoals.length} Results
        </span>
      </div>

      {/* Goals */}
      {filteredGoals.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#393957] bg-[#191A30] px-5 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7547FF]/15 text-[#B9A4FF]">
            <Crosshair size={25} />
          </div>

          <h3 className="mt-4 text-sm font-bold text-white">
            No objectives found
          </h3>

          <p className="mt-2 text-xs text-[#858BAA]">
            Try changing your filters or create a new objective.
          </p>

          <button
            onClick={openCreate}
            className="mt-5 rounded-xl bg-[#7547FF] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#653BE6]"
          >
            Create Objective
          </button>
        </div>
      ) : (
        <div
          className={
            view === "grid"
              ? "grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
              : "flex flex-col gap-3"
          }
        >
          {filteredGoals.map((goal) => {
            const progress = getProgress(goal);
            const status = getStatus(goal);
            const isMenuOpen = menuGoal === goal.id;

            return (
              <div
                key={goal.id}
                className={`group relative rounded-2xl border border-[#292A45] bg-[#191A30] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#514578] hover:shadow-xl hover:shadow-black/10 ${
                  isMenuOpen ? "z-40" : "z-0"
                } ${
                  view === "list"
                    ? "flex flex-col gap-5 lg:flex-row lg:items-center"
                    : ""
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2.5 py-1 text-[9px] font-bold ${getPriorityStyle(
                          goal.priority,
                        )}`}
                      >
                        {goal.priority} Priority
                      </span>

                      <span
                        className={`rounded-md border px-2.5 py-1 text-[9px] font-bold ${getStatusStyle(
                          status,
                        )}`}
                      >
                        {status}
                      </span>
                    </div>

                    <div className="relative shrink-0">
                      <button
                        onClick={() => setMenuGoal(isMenuOpen ? null : goal.id)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9296B5] transition hover:bg-[#30314F] hover:text-white"
                        aria-label="Objective actions"
                      >
                        <MoreHorizontal size={18} />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-0 top-9 z-[100] max-h-48 w-40 overflow-y-auto rounded-xl border border-[#393957] bg-[#252640] p-1.5 shadow-xl">
                          <button
                            onClick={() => openEdit(goal)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-[#D8DAEA] transition hover:bg-[#35304F]"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>

                          <button
                            onClick={() => requestDeleteGoal(goal)}
                            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-[#FF8995] transition hover:bg-[#FF6B7A]/10"
                          >
                            <Trash2 size={13} />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7547FF]/25 to-[#4385FF]/15 text-[#BCA8FF]">
                      <Target size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold leading-snug text-white transition group-hover:text-[#C7B6FF]">
                        {goal.title}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#9296B5]">
                        {goal.description || "No description provided."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#292A45] pb-4 text-[10px] text-[#A5AAC6]">
                    <span className="flex items-center gap-1.5">
                      <Users size={13} className="text-[#A995FF]" />
                      {goal.owner}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={13} className="text-[#A995FF]" />
                      {goal.period}
                    </span>
                  </div>

                  <div className="mt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-[#A5AAC6]">
                        Overall progress
                      </span>

                      <span className="text-xs font-extrabold text-white">
                        {progress}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#30314D]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#7547FF] to-[#65A4FF] transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9296B5]">
                        Key Results
                      </span>

                      <span className="text-[10px] font-semibold text-[#A995FF]">
                        {goal.keyResults?.length || 0} outcomes
                      </span>
                    </div>

                    <div className="space-y-3">
                      {(goal.keyResults || []).slice(0, 3).map((result) => (
                        <div key={result.id}>
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="min-w-0 truncate text-[10px] text-[#C4C8DE]">
                              {result.title}
                            </span>

                            <span className="shrink-0 text-[10px] font-bold text-[#A5AAC6]">
                              {result.progress}%
                            </span>
                          </div>

                          <div className="h-1 overflow-hidden rounded-full bg-[#30314D]">
                            <div
                              className="h-full rounded-full bg-[#8B72FF]"
                              style={{
                                width: `${result.progress}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-5 flex items-center justify-between border-t border-[#292A45] pt-4 ${
                    view === "list"
                      ? "lg:mt-0 lg:w-[190px] lg:shrink-0 lg:flex-col lg:items-start lg:justify-center lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0"
                      : ""
                  }`}
                >
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-[#858BAA]">
                      Target deadline
                    </p>

                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#D4D6E8]">
                      <Clock3 size={13} className="text-[#A995FF]" />
                      {formatDate(goal.dueDate)}
                    </p>
                  </div>

                  <button
                    onClick={() => openEdit(goal)}
                    className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-[10px] font-bold text-[#B9A5FF] transition hover:bg-[#7547FF]/10"
                  >
                    Update goal
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Insight */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#292A45] bg-[#191A30] p-4 sm:flex-row sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFB45F]/10 text-[#FFBF78]">
          <Sparkles size={19} />
        </div>

        <div className="flex-1">
          <p className="text-xs font-bold text-white">Keep your momentum</p>

          <p className="mt-1 text-[11px] text-[#9296B5]">
            Review key results regularly and update progress as your team
            achieves milestones.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-semibold text-[#A995FF]">
          <CircleCheck size={14} />
          {stats.completed} goals achieved
        </div>
      </div>

      {/* Goal Modal */}
      {modalOpen && (
        <GoalModal
          goal={editingGoal}
          onClose={() => {
            setModalOpen(false);
            setEditingGoal(null);
          }}
          onSave={saveGoal}
        />
      )}
    </div>
  );
}

export default Goals;
