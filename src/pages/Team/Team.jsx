import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserRound,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  Mail,
  BriefcaseBusiness,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ChevronDown,
  MapPin,
} from "lucide-react";

const STORAGE_KEY = "flowzen_team_members";

const initialMembers = [
  {
    id: 1,
    name: "Olivia Rhye",
    email: "olivia@acme.com",
    role: "Product Designer",
    department: "Design",
    status: "Active",
    phone: "+1 555 0101",
    location: "New York",
    color: "bg-rose-500/15 text-rose-500",
    initials: "OR",
  },
  {
    id: 2,
    name: "Phoenix Baker",
    email: "phoenix@acme.com",
    role: "Frontend Developer",
    department: "Engineering",
    status: "Active",
    phone: "+1 555 0102",
    location: "San Francisco",
    color: "bg-indigo-500/15 text-indigo-500",
    initials: "PB",
  },
  {
    id: 3,
    name: "Lana Steiner",
    email: "lana@acme.com",
    role: "Project Manager",
    department: "Management",
    status: "Active",
    phone: "+1 555 0103",
    location: "London",
    color: "bg-emerald-500/15 text-emerald-500",
    initials: "LS",
  },
  {
    id: 4,
    name: "Demi Wilkinson",
    email: "demi@acme.com",
    role: "UX Researcher",
    department: "Design",
    status: "Away",
    phone: "+1 555 0104",
    location: "Toronto",
    color: "bg-amber-500/15 text-amber-500",
    initials: "DW",
  },
  {
    id: 5,
    name: "Candice Wu",
    email: "candice@acme.com",
    role: "Backend Developer",
    department: "Engineering",
    status: "Active",
    phone: "+1 555 0105",
    location: "Berlin",
    color: "bg-violet-500/15 text-violet-500",
    initials: "CW",
  },
  {
    id: 6,
    name: "Natali Craig",
    email: "natali@acme.com",
    role: "Marketing Specialist",
    department: "Marketing",
    status: "Inactive",
    phone: "+1 555 0106",
    location: "Amsterdam",
    color: "bg-pink-500/15 text-pink-500",
    initials: "NC",
  },
  {
    id: 7,
    name: "Drew Cano",
    email: "drew@acme.com",
    role: "Visual Designer",
    department: "Design",
    status: "Active",
    phone: "+1 555 0107",
    location: "Paris",
    color: "bg-cyan-500/15 text-cyan-500",
    initials: "DC",
  },
  {
    id: 8,
    name: "Orlando Diggs",
    email: "orlando@acme.com",
    role: "QA Engineer",
    department: "Engineering",
    status: "Away",
    phone: "+1 555 0108",
    location: "Munich",
    color: "bg-orange-500/15 text-orange-500",
    initials: "OD",
  },
];

const colors = [
  "bg-indigo-500/15 text-indigo-500",
  "bg-rose-500/15 text-rose-500",
  "bg-emerald-500/15 text-emerald-500",
  "bg-violet-500/15 text-violet-500",
  "bg-amber-500/15 text-amber-500",
  "bg-cyan-500/15 text-cyan-500",
];

const loadMembers = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialMembers;
  } catch {
    return initialMembers;
  }
};

const inputClass =
  "w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10";

const selectClass =
  "w-full appearance-none rounded-xl border px-3 py-2.5 text-xs font-semibold outline-none transition focus:border-violet-500";

const statusStyles = {
  Active: "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
  Away: "bg-amber-500/10 text-amber-500 border border-amber-500/20",
  Inactive: "bg-gray-500/10 text-gray-500 border border-gray-500/20",
};

function Team() {
  const [members, setMembers] = useState(loadMembers);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All Departments");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [view, setView] = useState("Grid");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [menuMember, setMenuMember] = useState(null);

  const emptyForm = {
    name: "",
    email: "",
    role: "",
    department: "Engineering",
    status: "Active",
    phone: "",
    location: "",
  };

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
    } catch {
      toast.error("Unable to save team members. Storage may be full.");
    }
  }, [members]);

  const activeCount = members.filter((m) => m.status === "Active").length;
  const awayCount = members.filter((m) => m.status === "Away").length;
  const departmentCount = new Set(members.map((m) => m.department)).size;

  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      const searchMatch = [
        member.name,
        member.email,
        member.role,
        member.department,
      ].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(search.toLowerCase()),
      );

      return (
        searchMatch &&
        (departmentFilter === "All Departments" ||
          member.department === departmentFilter) &&
        (statusFilter === "All Status" || member.status === statusFilter)
      );
    });
  }, [members, search, departmentFilter, statusFilter]);

  const openAddModal = () => {
    setEditingMember(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (member) => {
    setEditingMember(member);
    setForm({
      name: member.name,
      email: member.email,
      role: member.role,
      department: member.department,
      status: member.status,
      phone: member.phone || "",
      location: member.location || "",
    });
    setMenuMember(null);
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.role.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    const initials = form.name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    if (editingMember) {
      setMembers((current) =>
        current.map((member) =>
          member.id === editingMember.id
            ? {
                ...member,
                ...form,
                name: form.name.trim(),
                email: form.email.trim(),
                initials,
              }
            : member,
        ),
      );

      toast.success("Team member updated successfully.");
    } else {
      setMembers((current) => [
        ...current,
        {
          ...form,
          id: Date.now(),
          name: form.name.trim(),
          email: form.email.trim(),
          initials,
          color: colors[current.length % colors.length],
        },
      ]);

      toast.success("Team member added successfully.");
    }

    setIsModalOpen(false);
    setForm(emptyForm);
  };

  // Actual delete action
  const deleteMember = (id) => {
    setMembers((current) => current.filter((member) => member.id !== id));
    setMenuMember(null);
    toast.success("Team member removed successfully.");
  };

  // Confirmation toast before deleting
  const requestDeleteMember = (member) => {
    setMenuMember(null);

    toast.custom(
      (t) => (
        <div className="w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#3A3C5C] bg-[#191A30] p-4 shadow-2xl shadow-black/40">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
              <Trash2 size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-white">
                Remove team member?
              </h3>

              <p className="mt-1 break-words text-xs leading-5 text-[#A2A6C0]">
                Are you sure you want to remove{" "}
                <span className="font-bold text-white">{member.name}</span> from
                your team? This action cannot be undone.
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
                deleteMember(member.id);
              }}
              className="flex items-center gap-2 rounded-lg bg-rose-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600"
            >
              <Trash2 size={13} />
              Remove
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

  const stats = [
    {
      label: "Total Members",
      value: members.length,
      icon: Users,
      style: "bg-violet-500/15 text-violet-500",
      note: "Across all departments",
    },
    {
      label: "Active Members",
      value: activeCount,
      icon: UserCheck,
      style: "bg-emerald-500/15 text-emerald-500",
      note: "Currently active",
    },
    {
      label: "Away Members",
      value: awayCount,
      icon: UserRound,
      style: "bg-amber-500/15 text-amber-500",
      note: "Temporarily away",
    },
    {
      label: "Departments",
      value: departmentCount,
      icon: BriefcaseBusiness,
      style: "bg-blue-500/15 text-blue-500",
      note: "Across the workspace",
    },
  ];

  const surfaceStyle = {
    backgroundColor: "var(--card-bg)",
    borderColor: "var(--border-color)",
  };

  const inputStyle = {
    backgroundColor: "var(--input-bg)",
    borderColor: "var(--border-color)",
    color: "var(--text-primary)",
  };

  const secondaryText = { color: "var(--text-secondary)" };
  const mutedText = { color: "var(--text-muted)" };

  return (
    <div
      className="space-y-6 pb-10 transition-colors duration-300"
      style={{ color: "var(--text-primary)" }}
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div
            className="mb-2 flex items-center gap-2 text-sm"
            style={mutedText}
          >
            <span>Workspace</span>
            <span>/</span>
            <span className="text-violet-500">Team Members</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
            Team Members
          </h1>

          <p className="mt-1 text-sm" style={secondaryText}>
            Manage your people, roles and team collaboration.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/20 transition hover:brightness-110"
        >
          <Plus size={18} />
          Add Member
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border p-5 shadow-lg shadow-black/5 transition duration-200 hover:border-violet-500/30"
              style={surfaceStyle}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium" style={secondaryText}>
                    {stat.label}
                  </p>

                  <h3 className="mt-2 text-3xl font-extrabold">{stat.value}</h3>

                  <p className="mt-1 text-xs" style={mutedText}>
                    {stat.note}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.style}`}
                >
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Members section */}
      <div
        className="overflow-visible rounded-2xl border shadow-lg shadow-black/5"
        style={surfaceStyle}
      >
        {/* Toolbar */}
        <div
          className="flex flex-col justify-between gap-4 border-b p-5 lg:flex-row lg:items-center"
          style={{ borderColor: "var(--border-color)" }}
        >
          <div>
            <h2 className="font-heading text-lg font-extrabold">All Members</h2>

            <p className="mt-1 text-xs" style={mutedText}>
              {filteredMembers.length} members found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-56">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={mutedText}
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="w-full rounded-xl border py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                style={inputStyle}
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
                style={mutedText}
              />

              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className={`${selectClass} pl-9 pr-9 sm:w-44`}
                style={inputStyle}
              >
                <option>All Departments</option>
                <option>Engineering</option>
                <option>Design</option>
                <option>Management</option>
                <option>Marketing</option>
                <option>Sales</option>
                <option>HR</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                style={mutedText}
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={`${selectClass} pr-9 sm:w-32`}
                style={inputStyle}
              >
                <option>All Status</option>
                <option>Active</option>
                <option>Away</option>
                <option>Inactive</option>
              </select>

              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
                style={mutedText}
              />
            </div>

            <div
              className="flex rounded-xl border p-1"
              style={{
                backgroundColor: "var(--input-bg)",
                borderColor: "var(--border-color)",
              }}
            >
              <button
                onClick={() => setView("Grid")}
                className={`rounded-lg p-2 transition ${
                  view === "Grid"
                    ? "bg-violet-500/15 text-violet-500"
                    : "hover:bg-violet-500/10"
                }`}
                style={view === "Grid" ? {} : mutedText}
                title="Grid view"
              >
                <LayoutGrid size={17} />
              </button>

              <button
                onClick={() => setView("List")}
                className={`rounded-lg p-2 transition ${
                  view === "List"
                    ? "bg-violet-500/15 text-violet-500"
                    : "hover:bg-violet-500/10"
                }`}
                style={view === "List" ? {} : mutedText}
                title="List view"
              >
                <List size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Grid View */}
        {view === "Grid" && (
          <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredMembers.map((member) => (
              <div
                key={member.id}
                className={`group relative rounded-2xl border p-5 transition duration-200 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-xl hover:shadow-black/5 ${
                  menuMember === member.id ? "z-30" : "z-0"
                }`}
                style={{
                  backgroundColor: "var(--input-bg)",
                  borderColor: "var(--border-color)",
                }}
              >
                <div className="absolute right-4 top-4">
                  <button
                    onClick={() =>
                      setMenuMember(menuMember === member.id ? null : member.id)
                    }
                    className="rounded-lg p-2 transition hover:bg-violet-500/10 hover:text-violet-500"
                    style={mutedText}
                    aria-label={`Options for ${member.name}`}
                  >
                    <MoreHorizontal size={19} />
                  </button>

                  {menuMember === member.id && (
                    <div
                      className="absolute right-0 top-10 z-[100] w-40 rounded-xl border p-1 shadow-2xl"
                      style={surfaceStyle}
                    >
                      <button
                        onClick={() => openEditModal(member)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition hover:bg-violet-500/10 hover:text-violet-500"
                        style={secondaryText}
                      >
                        <Pencil size={14} />
                        Edit Member
                      </button>

                      <button
                        onClick={() => requestDeleteMember(member)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10"
                      >
                        <Trash2 size={14} />
                        Remove Member
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ${member.color || colors[0]}`}
                  >
                    {member.initials}
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-extrabold">
                      {member.name}
                    </h3>

                    <p className="mt-1 truncate text-xs" style={secondaryText}>
                      {member.role}
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[member.status] || statusStyles.Active}`}
                    >
                      {member.status}
                    </span>
                  </div>
                </div>

                <div
                  className="my-5 border-t"
                  style={{ borderColor: "var(--border-color)" }}
                />

                <div className="space-y-3">
                  <div
                    className="flex items-center gap-2.5 text-xs"
                    style={secondaryText}
                  >
                    <Mail size={15} className="shrink-0" />
                    <span className="truncate">{member.email}</span>
                  </div>

                  <div
                    className="flex items-center gap-2.5 text-xs"
                    style={secondaryText}
                  >
                    <BriefcaseBusiness size={15} className="shrink-0" />
                    <span>{member.department}</span>
                  </div>

                  {member.location && (
                    <div
                      className="flex items-center gap-2.5 text-xs"
                      style={secondaryText}
                    >
                      <MapPin size={15} className="shrink-0" />
                      <span>{member.location}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => openEditModal(member)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-bold transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-violet-500"
                  style={{
                    borderColor: "var(--border-color)",
                    color: "var(--text-secondary)",
                    backgroundColor: "var(--card-bg)",
                  }}
                >
                  <Pencil size={14} />
                  View / Edit Profile
                </button>
              </div>
            ))}
          </div>
        )}

        {/* List View */}
        {view === "List" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead style={{ backgroundColor: "var(--input-bg)" }}>
                <tr>
                  {[
                    "Member",
                    "Department",
                    "Role",
                    "Status",
                    "Contact",
                    "",
                  ].map((heading, i) => (
                    <th
                      key={`${heading}-${i}`}
                      className="px-5 py-4 text-[10px] font-extrabold uppercase tracking-wider"
                      style={mutedText}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="border-t transition hover:bg-violet-500/[0.03]"
                    style={{ borderColor: "var(--border-color)" }}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-extrabold ${member.color || colors[0]}`}
                        >
                          {member.initials}
                        </div>

                        <div>
                          <p className="text-sm font-bold">{member.name}</p>

                          <p className="mt-0.5 text-xs" style={mutedText}>
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td
                      className="px-5 py-4 text-xs font-medium"
                      style={secondaryText}
                    >
                      {member.department}
                    </td>

                    <td className="px-5 py-4 text-xs" style={secondaryText}>
                      {member.role}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[member.status] || statusStyles.Active}`}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs" style={secondaryText}>
                      {member.phone || member.email}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(member)}
                          className="rounded-lg p-2 text-violet-500 transition hover:bg-violet-500/10"
                          title="Edit member"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => requestDeleteMember(member)}
                          className="rounded-lg p-2 text-rose-500 transition hover:bg-rose-500/10"
                          title="Remove member"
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

        {/* Empty State */}
        {filteredMembers.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div
              className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border"
              style={{
                borderColor: "var(--border-color)",
                backgroundColor: "var(--input-bg)",
                color: "var(--text-muted)",
              }}
            >
              <Users size={26} />
            </div>

            <h3 className="text-sm font-bold">No members found</h3>

            <p className="mt-1 text-xs" style={mutedText}>
              Try changing your search or filters.
            </p>

            <button
              onClick={() => {
                setSearch("");
                setDepartmentFilter("All Departments");
                setStatusFilter("All Status");
              }}
              className="mt-4 text-xs font-bold text-violet-500 hover:text-violet-400"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border p-6 shadow-2xl"
            style={surfaceStyle}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/15 text-violet-500">
                  {editingMember ? (
                    <Pencil size={18} />
                  ) : (
                    <UserCheck size={18} />
                  )}
                </div>

                <h2 className="font-heading text-xl font-extrabold">
                  {editingMember ? "Edit Team Member" : "Add Team Member"}
                </h2>

                <p className="mt-1 text-xs" style={secondaryText}>
                  {editingMember
                    ? "Update this member’s information."
                    : "Add a new person to your workspace."}
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 transition hover:bg-violet-500/10 hover:text-violet-500"
                style={mutedText}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    className="mb-2 block text-xs font-bold"
                    style={secondaryText}
                  >
                    Full Name *
                  </label>

                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter full name"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    className="mb-2 block text-xs font-bold"
                    style={secondaryText}
                  >
                    Email Address *
                  </label>

                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="name@company.com"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    className="mb-2 block text-xs font-bold"
                    style={secondaryText}
                  >
                    Job Role *
                  </label>

                  <input
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. Developer"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    className="mb-2 block text-xs font-bold"
                    style={secondaryText}
                  >
                    Department
                  </label>

                  <select
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className={inputClass}
                    style={inputStyle}
                  >
                    <option>Engineering</option>
                    <option>Design</option>
                    <option>Management</option>
                    <option>Marketing</option>
                    <option>Sales</option>
                    <option>HR</option>
                  </select>
                </div>

                <div>
                  <label
                    className="mb-2 block text-xs font-bold"
                    style={secondaryText}
                  >
                    Status
                  </label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className={inputClass}
                    style={inputStyle}
                  >
                    <option>Active</option>
                    <option>Away</option>
                    <option>Inactive</option>
                  </select>
                </div>

                <div>
                  <label
                    className="mb-2 block text-xs font-bold"
                    style={secondaryText}
                  >
                    Phone Number
                  </label>

                  <input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+1 555 0000"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    className="mb-2 block text-xs font-bold"
                    style={secondaryText}
                  >
                    Location
                  </label>

                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="City, Country"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div
                className="flex justify-end gap-3 border-t pt-5"
                style={{ borderColor: "var(--border-color)" }}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border px-5 py-2.5 text-sm font-bold transition hover:border-violet-500/50 hover:text-violet-500"
                  style={{
                    borderColor: "var(--border-color)",
                    color: "var(--text-secondary)",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-900/20 transition hover:brightness-110"
                >
                  {editingMember ? "Save Changes" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Team;
