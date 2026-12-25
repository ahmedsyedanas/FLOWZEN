import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FolderKanban,
  ArrowUpRight,
  MoreHorizontal,
  CalendarDays,
  Users,
  Plus,
} from "lucide-react";

const readProjects = () => {
  try {
    const saved = localStorage.getItem("flowzen_projects");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const avatarColors = [
  "from-violet-500 to-indigo-500",
  "from-sky-500 to-blue-600",
  "from-pink-500 to-purple-600",
  "from-emerald-500 to-teal-600",
];

const projectColors = ["#8B5CF6", "#38BDF8", "#34D399", "#F59E0B", "#EC4899"];

function getProjectProgress(project) {
  const tasks = project.taskRecords || [];

  if (tasks.length > 0) {
    const completed = tasks.filter(
      (task) =>
        task.status === "Done" ||
        task.status === "Completed" ||
        task.completed === true,
    ).length;

    return Math.round((completed / tasks.length) * 100);
  }

  if (project.progress !== undefined) {
    return Math.min(100, Math.max(0, Number(project.progress) || 0));
  }

  const total = Number(project.tasks) || 0;
  const completed = Number(project.completed) || 0;

  return total > 0 ? Math.round((completed / total) * 100) : 0;
}

function getMembers(members) {
  if (!Array.isArray(members)) return [];

  return members.map((member, index) => {
    if (typeof member === "string") {
      return {
        name: member,
        initials: member.slice(0, 2).toUpperCase(),
      };
    }

    const name =
      member.name || member.fullName || member.email || `Member ${index + 1}`;

    return {
      name,
      initials: name
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
    };
  });
}

function getDeadline(deadline) {
  if (!deadline) return "No deadline";

  const date = new Date(deadline);

  if (Number.isNaN(date.getTime())) return deadline;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function ProjectOverview() {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState(null);

  const projects = useMemo(() => {
    return readProjects()
      .map((project, index) => {
        const progress = getProjectProgress(project);

        return {
          ...project,
          progress,
          members: getMembers(project.members),
          color: projectColors[index % projectColors.length],
          status:
            progress === 100 ? "Completed" : project.status || "In Progress",
        };
      })
      .slice(0, 4);
  }, []);

  return (
    <div className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] sm:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-heading text-base font-bold text-white">
              Project Overview
            </h3>

            <span className="rounded-md bg-[#7547FF]/15 px-2 py-1 text-[9px] font-bold text-[#BCA7FF]">
              {readProjects().length} PROJECTS
            </span>
          </div>

          <p className="mt-1 text-[11px] text-[#9296B5]">
            Monitor your team's ongoing projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="flex h-9 items-center gap-2 rounded-xl border border-[#393957] bg-[#252640] px-3 text-[10px] font-semibold text-[#D5D7E8] transition hover:border-[#805AFF] hover:bg-[#302E4D] hover:text-white"
        >
          View all
          <ArrowUpRight size={14} />
        </button>
      </div>

      {/* Projects */}
      {projects.length > 0 ? (
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="group relative rounded-xl border border-[#292A45] bg-[#20213A] p-4 transition duration-200 hover:border-[#49416E] hover:bg-[#242540]"
            >
              <div className="flex flex-col gap-4">
                {/* Project Top */}
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: `${project.color}20`,
                    }}
                  >
                    <FolderKanban size={19} style={{ color: project.color }} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="truncate text-[12px] font-bold text-white">
                        {project.name}
                      </h4>

                      <span
                        className={`rounded-md px-2 py-1 text-[9px] font-bold ${
                          project.status === "Completed"
                            ? "bg-[#34D399]/10 text-[#34D399]"
                            : "bg-[#A78BFA]/10 text-[#BCA7FF]"
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-[10px] text-[#9296B5]">
                      {project.description ||
                        project.category ||
                        "Project workspace"}
                    </p>
                  </div>

                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMenu(
                          activeMenu === project.id ? null : project.id,
                        )
                      }
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9296B5] transition hover:bg-white/[0.08] hover:text-white"
                    >
                      <MoreHorizontal size={17} />
                    </button>

                    {activeMenu === project.id && (
                      <div className="absolute right-0 top-9 z-20 min-w-[135px] rounded-xl border border-[#393957] bg-[#252640] p-1.5 shadow-2xl">
                        <button
                          type="button"
                          onClick={() => {
                            navigate("/projects");
                            setActiveMenu(null);
                          }}
                          className="w-full rounded-lg px-3 py-2 text-left text-[10px] font-semibold text-[#D5D7E8] transition hover:bg-[#7547FF]/15 hover:text-white"
                        >
                          View project
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[10px] font-medium text-[#9296B5]">
                      Progress
                    </span>

                    <span className="text-[11px] font-bold text-white">
                      {project.progress}%
                    </span>
                  </div>

                  <div className="h-[6px] overflow-hidden rounded-full bg-[#343550]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${project.progress}%`,
                        background: `linear-gradient(90deg, ${project.color}, ${project.color}CC)`,
                      }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#292A45] pt-3">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays size={13} className="text-[#9296B5]" />

                      <span className="text-[10px] text-[#B8BED3]">
                        {getDeadline(project.deadline)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Users size={13} className="text-[#9296B5]" />

                      <span className="text-[10px] text-[#B8BED3]">
                        {project.members.length} members
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center">
                    {project.members.slice(0, 4).map((member, index) => (
                      <div
                        key={`${project.id}-${index}`}
                        className={`-ml-2 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#20213A] bg-gradient-to-br ${
                          avatarColors[index % avatarColors.length]
                        } text-[8px] font-bold text-white first:ml-0`}
                        title={member.name}
                      >
                        {member.initials}
                      </div>
                    ))}

                    {project.members.length > 4 && (
                      <span className="ml-1 text-[9px] text-[#9296B5]">
                        +{project.members.length - 4}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#393957] px-4 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#7547FF]/10 text-[#BCA7FF]">
            <FolderKanban size={22} />
          </div>

          <h4 className="mt-4 text-sm font-bold text-white">No projects yet</h4>

          <p className="mx-auto mt-2 max-w-[230px] text-[11px] leading-5 text-[#9296B5]">
            Create your first project to see its progress and team members here.
          </p>

          <button
            type="button"
            onClick={() => navigate("/projects")}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-4 py-2.5 text-[10px] font-bold text-white transition hover:brightness-110"
          >
            <Plus size={14} />
            Create project
          </button>
        </div>
      )}

      {/* Footer */}
      {projects.length > 0 && (
        <button
          type="button"
          onClick={() => navigate("/projects")}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#45405F] py-3 text-[11px] font-semibold text-[#BCA7FF] transition hover:border-[#805AFF] hover:bg-[#7547FF]/10 hover:text-white"
        >
          <Plus size={15} />
          Explore all projects
        </button>
      )}
    </div>
  );
}

export default ProjectOverview;
