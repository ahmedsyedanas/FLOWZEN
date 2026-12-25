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
    <div className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] sm:p-6">
      {/* Header */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-base font-bold text-white">
              Recent Activity
            </h3>

            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#7547FF]/15 px-1.5 text-[9px] font-bold text-[#BCA7FF]">
              {activities.length}
            </span>
          </div>

          <p className="mt-1 text-[11px] text-[#9296B5]">
            Stay updated with your team's latest work.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/reports")}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9296B5] transition hover:bg-[#292A45] hover:text-white"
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
                : "border border-[#343550] bg-[#20213A] text-[#A7ABC5] hover:border-[#62518F] hover:text-white"
            }`}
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
                className="group flex gap-3 rounded-xl px-2 py-3 transition hover:bg-[#22233D]"
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${activity.color} text-[10px] font-bold text-white shadow-lg`}
                  >
                    {activity.initials}
                  </div>

                  {index !== visibleActivities.length - 1 && (
                    <div className="absolute left-1/2 top-11 h-5 w-px -translate-x-1/2 bg-[#343550]" />
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] leading-5 text-[#C4C8DE]">
                    <span className="font-bold text-white">
                      {activity.name}
                    </span>{" "}
                    {activity.action}{" "}
                    <span className="font-semibold text-[#BCA7FF]">
                      {activity.target}
                    </span>
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex items-center gap-1 text-[9px] text-[#858AA9]">
                      <FolderKanban size={11} />
                      {activity.project}
                    </span>

                    <span className="flex items-center gap-1 text-[9px] text-[#858AA9]">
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
          <div className="rounded-xl border border-dashed border-[#393957] py-10 text-center">
            <Activity size={25} className="mx-auto text-[#777C9D]" />
            <p className="mt-3 text-xs font-semibold text-white">
              No activity found
            </p>
            <p className="mt-1 text-[10px] text-[#9296B5]">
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
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#343550] bg-[#20213A] py-3 text-[10px] font-semibold text-[#BCA7FF] transition hover:border-[#7547FF] hover:bg-[#7547FF]/10 hover:text-white"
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
