import { useEffect, useMemo, useState } from "react";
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
  Phone,
  MapPin,
  ShieldCheck,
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
    color: "bg-rose-100 text-rose-600",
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
    color: "bg-indigo-100 text-indigo-600",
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
    color: "bg-emerald-100 text-emerald-600",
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
    color: "bg-amber-100 text-amber-600",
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
    color: "bg-violet-100 text-violet-600",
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
    color: "bg-pink-100 text-pink-600",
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
    color: "bg-cyan-100 text-cyan-600",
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
    color: "bg-orange-100 text-orange-600",
    initials: "OD",
  },
];

const colors = [
  "bg-indigo-100 text-indigo-600",
  "bg-rose-100 text-rose-600",
  "bg-emerald-100 text-emerald-600",
  "bg-violet-100 text-violet-600",
  "bg-amber-100 text-amber-600",
  "bg-cyan-100 text-cyan-600",
];

const loadMembers = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialMembers;
  } catch {
    return initialMembers;
  }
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  }, [members]);

  const activeCount = members.filter(
    (member) => member.status === "Active",
  ).length;
  const awayCount = members.filter((member) => member.status === "Away").length;
  const departmentCount = new Set(members.map((member) => member.department))
    .size;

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

      const departmentMatch =
        departmentFilter === "All Departments" ||
        member.department === departmentFilter;

      const statusMatch =
        statusFilter === "All Status" || member.status === statusFilter;

      return searchMatch && departmentMatch && statusMatch;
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

    if (!form.name.trim() || !form.email.trim() || !form.role.trim()) return;

    if (editingMember) {
      setMembers((current) =>
        current.map((member) =>
          member.id === editingMember.id
            ? {
                ...member,
                ...form,
                name: form.name.trim(),
                email: form.email.trim(),
                initials: form.name
                  .trim()
                  .split(/\s+/)
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase(),
              }
            : member,
        ),
      );
    } else {
      const initials = form.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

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
    }

    setIsModalOpen(false);
    setForm(emptyForm);
  };

  const deleteMember = (id) => {
    if (!window.confirm("Are you sure you want to remove this team member?")) {
      return;
    }

    setMembers((current) => current.filter((member) => member.id !== id));
    setMenuMember(null);
  };

  const statusStyles = {
    Active: "bg-emerald-50 text-emerald-700",
    Away: "bg-amber-50 text-amber-700",
    Inactive: "bg-gray-100 text-gray-500",
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-gray-700">Team Members</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Team Members
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your people, roles and team collaboration.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add Member
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Members",
            value: members.length,
            icon: Users,
            style: "bg-indigo-50 text-indigo-600",
            note: "Across all departments",
          },
          {
            label: "Active Members",
            value: activeCount,
            icon: UserCheck,
            style: "bg-emerald-50 text-emerald-600",
            note: "Currently active",
          },
          {
            label: "Away Members",
            value: awayCount,
            icon: UserRound,
            style: "bg-amber-50 text-amber-600",
            note: "Temporarily away",
          },
          {
            label: "Departments",
            value: departmentCount,
            icon: BriefcaseBusiness,
            style: "bg-violet-50 text-violet-600",
            note: "Across the workspace",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {stat.label}
                  </p>
                  <h3 className="mt-2 text-3xl font-extrabold text-gray-900">
                    {stat.value}
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">{stat.note}</p>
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
      <div className="overflow-visible rounded-2xl border border-gray-100 bg-white shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-heading text-lg font-extrabold text-gray-900">
              All Members
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              {filteredMembers.length} members found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative min-w-0 sm:w-56">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="relative">
              <SlidersHorizontal
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-9 pr-9 text-xs font-semibold text-gray-600 outline-none focus:border-indigo-500 sm:w-44"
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
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-2.5 pl-3 pr-9 text-xs font-semibold text-gray-600 outline-none focus:border-indigo-500 sm:w-32"
              >
                <option>All Status</option>
                <option>Active</option>
                <option>Away</option>
                <option>Inactive</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            <div className="flex rounded-xl border border-gray-200 p-1">
              <button
                onClick={() => setView("Grid")}
                className={`rounded-lg p-2 transition ${
                  view === "Grid"
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-gray-400 hover:bg-gray-50"
                }`}
                title="Grid view"
              >
                <LayoutGrid size={17} />
              </button>

              <button
                onClick={() => setView("List")}
                className={`rounded-lg p-2 transition ${
                  view === "List"
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-gray-400 hover:bg-gray-50"
                }`}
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
                className="group relative rounded-2xl border border-gray-100 p-5 transition duration-200 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-lg hover:shadow-indigo-50"
              >
                <div className="absolute right-4 top-4">
                  <button
                    onClick={() =>
                      setMenuMember(menuMember === member.id ? null : member.id)
                    }
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                  >
                    <MoreHorizontal size={19} />
                  </button>

                  {menuMember === member.id && (
                    <div className="absolute right-0 top-10 z-20 w-40 rounded-xl border border-gray-100 bg-white p-1 shadow-xl">
                      <button
                        onClick={() => openEditModal(member)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                      >
                        <Pencil size={14} /> Edit Member
                      </button>
                      <button
                        onClick={() => deleteMember(member.id)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 size={14} /> Remove Member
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
                    <h3 className="truncate text-sm font-extrabold text-gray-900">
                      {member.name}
                    </h3>
                    <p className="mt-1 truncate text-xs text-gray-400">
                      {member.role}
                    </p>
                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[member.status] || statusStyles.Active}`}
                    >
                      {member.status}
                    </span>
                  </div>
                </div>

                <div className="my-5 border-t border-gray-100" />

                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 text-xs text-gray-500">
                    <Mail size={15} className="shrink-0 text-gray-400" />
                    <span className="truncate">{member.email}</span>
                  </div>

                  <div className="flex items-center gap-2.5 text-xs text-gray-500">
                    <BriefcaseBusiness
                      size={15}
                      className="shrink-0 text-gray-400"
                    />
                    <span>{member.department}</span>
                  </div>

                  {member.location && (
                    <div className="flex items-center gap-2.5 text-xs text-gray-500">
                      <MapPin size={15} className="shrink-0 text-gray-400" />
                      <span>{member.location}</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => openEditModal(member)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 py-2.5 text-xs font-bold text-gray-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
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
              <thead className="bg-gray-50/70">
                <tr>
                  {[
                    "Member",
                    "Department",
                    "Role",
                    "Status",
                    "Contact",
                    "",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-5 py-4 text-[10px] font-extrabold uppercase tracking-wider text-gray-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="transition hover:bg-gray-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-extrabold ${member.color || colors[0]}`}
                        >
                          {member.initials}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">
                            {member.name}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-400">
                            {member.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs font-medium text-gray-600">
                      {member.department}
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {member.role}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[member.status] || statusStyles.Active}`}
                      >
                        {member.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {member.phone || member.email}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEditModal(member)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => deleteMember(member.id)}
                          className="rounded-lg p-2 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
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

        {filteredMembers.length === 0 && (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
              <Users size={26} />
            </div>
            <h3 className="text-sm font-bold text-gray-800">
              No members found
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              Try changing your search or filters.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setDepartmentFilter("All Departments");
                setStatusFilter("All Status");
              }}
              className="mt-4 text-xs font-bold text-indigo-600"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  {editingMember ? (
                    <Pencil size={18} />
                  ) : (
                    <UserCheck size={18} />
                  )}
                </div>
                <h2 className="font-heading text-xl font-extrabold text-gray-900">
                  {editingMember ? "Edit Team Member" : "Add Team Member"}
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  {editingMember
                    ? "Update this member’s information."
                    : "Add a new person to your workspace."}
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Enter full name"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-bold text-gray-600">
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
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Job Role *
                  </label>
                  <input
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="e.g. Developer"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Department
                  </label>
                  <select
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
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
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-indigo-500"
                  >
                    <option>Active</option>
                    <option>Away</option>
                    <option>Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Phone Number
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+1 555 0000"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Location
                  </label>
                  <input
                    value={form.location}
                    onChange={(e) =>
                      setForm({ ...form, location: e.target.value })
                    }
                    placeholder="City, Country"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-100 hover:bg-indigo-700"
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
