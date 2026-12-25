import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  MessageCircle,
  UserPlus,
  FolderKanban,
  Clock3,
  ArrowUpRight,
  MoreHorizontal,
  Activity,
} from "lucide-react";

const activities = [
  {
    id: 1,
    name: "Sarah Anderson",
    initials: "SA",
    action: "completed the task",
    target: "Design homepage layout",
    project: "Website Redesign",
    time: "12 minutes ago",
    type: "completed",
    color: "from-violet-500 to-indigo-500",
  },
  {
    id: 2,
    name: "James Wilson",
    initials: "JW",
    action: "commented on",
    target: "Mobile app wireframes",
    project: "Mobile Application",
    time: "35 minutes ago",
    type: "comment",
    color: "from-sky-500 to-blue-600",
  },
  {
    id: 3,
    name: "Michael Kim",
    initials: "MK",
    action: "joined the project",
    target: "CRM Dashboard",
    project: "CRM Dashboard",
    time: "1 hour ago",
    type: "member",
    color: "from-pink-500 to-purple-600",
  },
  {
    id: 4,
    name: "Alex Lee",
    initials: "AL",
    action: "created a new project",
    target: "Customer Portal",
    project: "Customer Portal",
    time: "2 hours ago",
    type: "project",
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: 5,
    name: "Sarah Anderson",
    initials: "SA",
    action: "updated the task",
    target: "API Integration",
    project: "CRM Dashboard",
    time: "3 hours ago",
    type: "update",
    color: "from-violet-500 to-indigo-500",
  },
];

const activityConfig = {
  completed: {
    icon: CheckCircle2,
    color: "#34D399",
    background: "rgba(52,211,153,0.12)",
  },
  comment: {
    icon: MessageCircle,
    color: "#38BDF8",
    background: "rgba(56,189,248,0.12)",
  },
  member: {
    icon: UserPlus,
    color: "#C084FC",
    background: "rgba(192,132,252,0.12)",
  },
  project: {
    icon: FolderKanban,
    color: "#FBBF24",
    background: "rgba(251,191,36,0.12)",
  },
  update: {
    icon: Activity,
    color: "#A78BFA",
    background: "rgba(167,139,250,0.12)",
  },
};

function TaskActivity() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState("All");
  const [showAll, setShowAll] = useState(false);

  const filters = ["All", "Tasks", "Comments", "Projects"];

  const filteredActivities = activities.filter((activity) => {
    if (filter === "Tasks") {
      return ["completed", "update"].includes(activity.type);
    }

    if (filter === "Comments") {
      return activity.type === "comment";
    }

    if (filter === "Projects") {
      return ["project", "member"].includes(activity.type);
    }

    return true;
  });

  const visibleActivities = showAll
    ? filteredActivities
    : filteredActivities.slice(0, 4);

  return (
    <div
      className="rounded-2xl border p-5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-colors duration-300 sm:p-6"
      style={{
        borderColor: "var(--border-color)",
        backgroundColor: "var(--card-bg)",
      }}
    >
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3
              className="font-heading text-base font-bold"
              style={{ color: "var(--text-primary)" }}
            >
              Recent Activity
            </h3>

            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-500/15 px-1.5 text-[9px] font-bold text-violet-500">
              {activities.length}
            </span>
          </div>

          <p
            className="mt-1 text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            Stay updated with your team's latest work.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/reports")}
          className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-violet-500/10 hover:text-violet-500"
          style={{ color: "var(--text-muted)" }}
          title="View reports"
        >
          <MoreHorizontal size={19} />
        </button>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setFilter(item);
              setShowAll(false);
            }}
            className={`rounded-lg px-3 py-1.5 text-[10px] font-semibold transition ${
              filter === item
                ? "bg-[#7547FF] text-white shadow-[0_3px_12px_rgba(117,71,255,0.25)]"
                : "border hover:border-violet-500/50 hover:text-violet-500"
            }`}
            style={
              filter === item
                ? {}
                : {
                    borderColor: "var(--border-color)",
                    backgroundColor: "var(--input-bg)",
                    color: "var(--text-secondary)",
                  }
            }
          >
            {item}
          </button>
        ))}
      </div>

      {/* Activity List */}
      <div className="space-y-1">
        {visibleActivities.length > 0 ? (
          visibleActivities.map((activity, index) => {
            const config = activityConfig[activity.type];
            const Icon = config.icon;

            return (
              <div
                key={activity.id}
                className="group flex gap-3 rounded-xl px-2 py-3 transition"
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "var(--card-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "transparent";
                }}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${activity.color} text-[10px] font-bold text-white shadow-lg`}
                  >
                    {activity.initials}
                  </div>

                  {index !== visibleActivities.length - 1 && (
                    <div
                      className="absolute left-1/2 top-11 h-5 w-px -translate-x-1/2"
                      style={{ backgroundColor: "var(--border-color)" }}
                    />
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p
                    className="text-[11px] leading-5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <span
                      className="font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {activity.name}
                    </span>{" "}
                    {activity.action}{" "}
                    <span className="font-semibold text-violet-500">
                      {activity.target}
                    </span>
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span
                      className="flex items-center gap-1 text-[9px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <FolderKanban size={11} />
                      {activity.project}
                    </span>

                    <span
                      className="flex items-center gap-1 text-[9px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <Clock3 size={11} />
                      {activity.time}
                    </span>
                  </div>
                </div>

                {/* Activity Icon */}
                <div
                  className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: config.background }}
                >
                  <Icon size={14} style={{ color: config.color }} />
                </div>
              </div>
            );
          })
        ) : (
          <div
            className="rounded-xl border border-dashed py-10 text-center"
            style={{ borderColor: "var(--border-color)" }}
          >
            <Activity
              size={25}
              className="mx-auto"
              style={{ color: "var(--text-muted)" }}
            />

            <p
              className="mt-3 text-xs font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              No activity found
            </p>

            <p
              className="mt-1 text-[10px]"
              style={{ color: "var(--text-muted)" }}
            >
              Try selecting another activity filter.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {filteredActivities.length > 4 && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-[10px] font-semibold text-violet-500 transition hover:border-violet-500 hover:bg-violet-500/10"
          style={{
            borderColor: "var(--border-color)",
            backgroundColor: "var(--input-bg)",
          }}
        >
          {showAll ? "Show less" : "View all activity"}

          <ArrowUpRight
            size={13}
            className={`transition-transform ${showAll ? "rotate-180" : ""}`}
          />
        </button>
      )}
    </div>
  );
}

export default TaskActivity;
