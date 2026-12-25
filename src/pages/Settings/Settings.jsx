import { useEffect, useState } from "react";
import {
  User,
  Building2,
  Bell,
  Palette,
  ShieldCheck,
  Camera,
  Save,
  Mail,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Check,
  Moon,
  Sun,
  Monitor,
  Smartphone,
  MessageSquare,
  CalendarDays,
  AlertCircle,
  ChevronRight,
  Sparkles,
  Trash2,
} from "lucide-react";

const STORAGE_KEY = "flowzen_settings";

const defaultSettings = {
  profile: {
    name: "Anas Ahmed",
    email: "anas@example.com",
    role: "Workspace Administrator",
    bio: "Building great products and helping teams work better.",
    location: "Germany",
  },
  workspace: {
    name: "Acme Studio",
    description: "Creative workspace for building amazing products.",
    website: "https://acmestudio.com",
    timezone: "Europe/Berlin",
    language: "English",
  },
  notifications: {
    emailUpdates: true,
    taskAssignments: true,
    projectUpdates: true,
    deadlineReminders: true,
    teamActivity: false,
    weeklySummary: true,
    desktopNotifications: true,
  },
  appearance: {
    theme: "Light",
    density: "Comfortable",
  },
};

const sections = [
  {
    id: "profile",
    label: "My Profile",
    description: "Personal information",
    icon: User,
  },
  {
    id: "workspace",
    label: "Workspace",
    description: "Workspace preferences",
    icon: Building2,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Manage your alerts",
    icon: Bell,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Customize your experience",
    icon: Palette,
  },
  {
    id: "security",
    label: "Security",
    description: "Password and account safety",
    icon: ShieldCheck,
  },
];

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return defaultSettings;

    const parsed = JSON.parse(saved);

    return {
      ...defaultSettings,
      ...parsed,
      profile: { ...defaultSettings.profile, ...parsed.profile },
      workspace: { ...defaultSettings.workspace, ...parsed.workspace },
      notifications: {
        ...defaultSettings.notifications,
        ...parsed.notifications,
      },
      appearance: { ...defaultSettings.appearance, ...parsed.appearance },
    };
  } catch {
    return defaultSettings;
  }
}

function Settings() {
  const [settings, setSettings] = useState(loadSettings);
  const [activeSection, setActiveSection] = useState("profile");
  const [savedMessage, setSavedMessage] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });
  const [passwordMessage, setPasswordMessage] = useState("");
  const [avatar, setAvatar] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings]);

  const updateSection = (section, field, value) => {
    setSettings((current) => ({
      ...current,
      [section]: {
        ...current[section],
        [field]: value,
      },
    }));
    setSavedMessage(false);
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    setSavedMessage(true);
    window.setTimeout(() => setSavedMessage(false), 3000);
  };

  const handleAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result);
    reader.readAsDataURL(file);
  };

  const handlePasswordChange = (event) => {
    event.preventDefault();
    setPasswordMessage("");

    if (!passwords.current || !passwords.newPassword || !passwords.confirm) {
      setPasswordMessage("Please fill in all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordMessage("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      setPasswordMessage("New passwords do not match.");
      return;
    }

    setPasswordMessage(
      "Password form validated. Connect a backend to securely update your password.",
    );
    setPasswords({ current: "", newPassword: "", confirm: "" });
  };

  const currentSection = sections.find((item) => item.id === activeSection);

  return (
    <div className="space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-gray-400">
            <span>Workspace</span>
            <span>/</span>
            <span className="text-indigo-600">Settings</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Settings
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your account, workspace and preferences.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          {savedMessage ? <Check size={17} /> : <Save size={17} />}
          {savedMessage ? "Changes Saved" : "Save Changes"}
        </button>
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
        {/* Navigation */}
        <aside className="rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
          <p className="px-3 pb-3 pt-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-gray-400">
            Preferences
          </p>

          <div className="space-y-1">
            {sections.map((section) => {
              const Icon = section.icon;
              const active = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? "bg-white text-indigo-600 shadow-sm"
                        : "bg-gray-50 text-gray-500"
                    }`}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-bold ${active ? "text-indigo-700" : "text-gray-700"}`}
                    >
                      {section.label}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-gray-400">
                      {section.description}
                    </p>
                  </div>

                  {active && <ChevronRight size={16} />}
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 p-4 text-white">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
              <Sparkles size={18} />
            </div>
            <p className="text-sm font-extrabold">FLOWZEN Pro</p>
            <p className="mt-1 text-xs leading-5 text-indigo-100">
              Get more control over your team's productivity.
            </p>
            <button className="mt-3 text-xs font-bold text-white underline underline-offset-4">
              Explore features
            </button>
          </div>
        </aside>

        {/* Content */}
        <main className="min-w-0 space-y-5">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 border-b border-gray-100 pb-5">
              <h2 className="font-heading text-lg font-extrabold text-gray-900">
                {currentSection?.label}
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                {currentSection?.description}
              </p>
            </div>

            {/* Profile */}
            {activeSection === "profile" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-5">
                  <div className="relative">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Profile"
                        className="h-20 w-20 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-extrabold text-white">
                        {settings.profile.name
                          .split(" ")
                          .map((part) => part[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </div>
                    )}

                    <label className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-white bg-indigo-600 text-white shadow-md transition hover:bg-indigo-700">
                      <Camera size={14} />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatar}
                      />
                    </label>
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-gray-800">
                      Profile photo
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      JPG, PNG or GIF. Maximum 2 MB.
                    </p>
                    <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50">
                      <Camera size={14} />
                      Upload photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatar}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Full name" icon={User}>
                    <input
                      value={settings.profile.name}
                      onChange={(e) =>
                        updateSection("profile", "name", e.target.value)
                      }
                      className="field-input"
                      placeholder="Your full name"
                    />
                  </Field>

                  <Field label="Email address" icon={Mail}>
                    <input
                      type="email"
                      value={settings.profile.email}
                      onChange={(e) =>
                        updateSection("profile", "email", e.target.value)
                      }
                      className="field-input"
                      placeholder="you@example.com"
                    />
                  </Field>

                  <Field label="Job title" icon={Building2}>
                    <input
                      value={settings.profile.role}
                      onChange={(e) =>
                        updateSection("profile", "role", e.target.value)
                      }
                      className="field-input"
                      placeholder="Your role"
                    />
                  </Field>

                  <Field label="Location" icon={Globe}>
                    <input
                      value={settings.profile.location}
                      onChange={(e) =>
                        updateSection("profile", "location", e.target.value)
                      }
                      className="field-input"
                      placeholder="Your location"
                    />
                  </Field>
                </div>

                <Field label="About me">
                  <textarea
                    rows={4}
                    value={settings.profile.bio}
                    onChange={(e) =>
                      updateSection("profile", "bio", e.target.value)
                    }
                    className="field-input resize-none"
                    placeholder="Write something about yourself..."
                  />
                </Field>
              </div>
            )}

            {/* Workspace */}
            {activeSection === "workspace" && (
              <div className="space-y-5">
                <div className="flex items-center gap-4 rounded-xl border border-gray-100 bg-gray-50/70 p-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-600 text-xl font-extrabold text-white">
                    {settings.workspace.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-gray-800">
                      {settings.workspace.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Workspace identity
                    </p>
                  </div>
                </div>

                <Field label="Workspace name" icon={Building2}>
                  <input
                    value={settings.workspace.name}
                    onChange={(e) =>
                      updateSection("workspace", "name", e.target.value)
                    }
                    className="field-input"
                  />
                </Field>

                <Field label="Description">
                  <textarea
                    rows={3}
                    value={settings.workspace.description}
                    onChange={(e) =>
                      updateSection("workspace", "description", e.target.value)
                    }
                    className="field-input resize-none"
                  />
                </Field>

                <Field label="Website" icon={Globe}>
                  <input
                    value={settings.workspace.website}
                    onChange={(e) =>
                      updateSection("workspace", "website", e.target.value)
                    }
                    className="field-input"
                  />
                </Field>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Timezone" icon={ClockIcon}>
                    <select
                      value={settings.workspace.timezone}
                      onChange={(e) =>
                        updateSection("workspace", "timezone", e.target.value)
                      }
                      className="field-input"
                    >
                      <option value="Europe/Berlin">Berlin (GMT+1/+2)</option>
                      <option value="Europe/London">London (GMT+0/+1)</option>
                      <option value="America/New_York">
                        New York (GMT-5/-4)
                      </option>
                      <option value="Asia/Karachi">Karachi (GMT+5)</option>
                      <option value="Asia/Dubai">Dubai (GMT+4)</option>
                      <option value="Asia/Tokyo">Tokyo (GMT+9)</option>
                    </select>
                  </Field>

                  <Field label="Language" icon={Globe}>
                    <select
                      value={settings.workspace.language}
                      onChange={(e) =>
                        updateSection("workspace", "language", e.target.value)
                      }
                      className="field-input"
                    >
                      <option>English</option>
                      <option>German</option>
                      <option>Urdu</option>
                      <option>French</option>
                    </select>
                  </Field>
                </div>
              </div>
            )}

            {/* Notifications */}
            {activeSection === "notifications" && (
              <div className="space-y-1">
                <p className="mb-4 text-sm text-gray-500">
                  Choose which updates you want to receive.
                </p>

                <NotificationToggle
                  icon={Mail}
                  title="Email notifications"
                  description="Receive important updates in your inbox."
                  checked={settings.notifications.emailUpdates}
                  onChange={(value) =>
                    updateSection("notifications", "emailUpdates", value)
                  }
                />

                <NotificationToggle
                  icon={Check}
                  title="Task assignments"
                  description="Get notified when a task is assigned to you."
                  checked={settings.notifications.taskAssignments}
                  onChange={(value) =>
                    updateSection("notifications", "taskAssignments", value)
                  }
                />

                <NotificationToggle
                  icon={Building2}
                  title="Project updates"
                  description="Updates when projects change or are completed."
                  checked={settings.notifications.projectUpdates}
                  onChange={(value) =>
                    updateSection("notifications", "projectUpdates", value)
                  }
                />

                <NotificationToggle
                  icon={CalendarDays}
                  title="Deadline reminders"
                  description="Reminders for approaching deadlines."
                  checked={settings.notifications.deadlineReminders}
                  onChange={(value) =>
                    updateSection("notifications", "deadlineReminders", value)
                  }
                />

                <NotificationToggle
                  icon={Users}
                  title="Team activity"
                  description="Stay informed about your team's activity."
                  checked={settings.notifications.teamActivity}
                  onChange={(value) =>
                    updateSection("notifications", "teamActivity", value)
                  }
                />

                <NotificationToggle
                  icon={MessageSquare}
                  title="Weekly summary"
                  description="Receive a weekly productivity summary."
                  checked={settings.notifications.weeklySummary}
                  onChange={(value) =>
                    updateSection("notifications", "weeklySummary", value)
                  }
                />

                <NotificationToggle
                  icon={Smartphone}
                  title="Desktop notifications"
                  description="Show notifications on your device."
                  checked={settings.notifications.desktopNotifications}
                  onChange={(value) =>
                    updateSection(
                      "notifications",
                      "desktopNotifications",
                      value,
                    )
                  }
                />
              </div>
            )}

            {/* Appearance */}
            {activeSection === "appearance" && (
              <div className="space-y-7">
                <div>
                  <h3 className="text-sm font-extrabold text-gray-800">
                    Interface theme
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Choose how FLOWZEN looks on your device.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        name: "Light",
                        icon: Sun,
                        description: "Bright and clean",
                      },
                      {
                        name: "Dark",
                        icon: Moon,
                        description: "Easy on the eyes",
                      },
                      {
                        name: "System",
                        icon: Monitor,
                        description: "Follow device settings",
                      },
                    ].map((theme) => {
                      const Icon = theme.icon;
                      const active = settings.appearance.theme === theme.name;

                      return (
                        <button
                          key={theme.name}
                          onClick={() =>
                            updateSection("appearance", "theme", theme.name)
                          }
                          className={`rounded-xl border p-4 text-left transition ${
                            active
                              ? "border-indigo-500 bg-indigo-50/50 ring-2 ring-indigo-100"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div
                            className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${
                              active
                                ? "bg-indigo-600 text-white"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            <Icon size={19} />
                          </div>
                          <p className="text-sm font-extrabold text-gray-800">
                            {theme.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            {theme.description}
                          </p>
                          {active && (
                            <div className="mt-3 flex items-center gap-1 text-xs font-bold text-indigo-600">
                              <Check size={13} /> Selected
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {settings.appearance.theme !== "Light" && (
                    <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-700">
                      Theme preference is saved. Full dark/system theme
                      rendering requires additional theme integration.
                    </p>
                  )}
                </div>

                <div className="border-t border-gray-100 pt-6">
                  <h3 className="text-sm font-extrabold text-gray-800">
                    Display density
                  </h3>
                  <p className="mt-1 text-xs text-gray-400">
                    Adjust the spacing of interface elements.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3">
                    {["Comfortable", "Compact"].map((density) => (
                      <button
                        key={density}
                        onClick={() =>
                          updateSection("appearance", "density", density)
                        }
                        className={`rounded-xl border px-5 py-3 text-sm font-bold transition ${
                          settings.appearance.density === density
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                            : "border-gray-200 text-gray-500 hover:bg-gray-50"
                        }`}
                      >
                        {density}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Security */}
            {activeSection === "security" && (
              <div className="space-y-6">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                  <ShieldCheck className="mt-0.5 text-emerald-600" size={20} />
                  <div>
                    <p className="text-sm font-extrabold text-emerald-800">
                      Account security
                    </p>
                    <p className="mt-1 text-xs leading-5 text-emerald-700">
                      Your account settings are stored locally in this frontend
                      demo.
                    </p>
                  </div>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-5">
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-800">
                      Change password
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                      Use a strong password with at least 8 characters.
                    </p>
                  </div>

                  {[
                    { key: "current", label: "Current password" },
                    { key: "newPassword", label: "New password" },
                    { key: "confirm", label: "Confirm new password" },
                  ].map((item) => (
                    <Field key={item.key} label={item.label} icon={Lock}>
                      <div className="relative">
                        <input
                          type={passwordVisible ? "text" : "password"}
                          value={passwords[item.key]}
                          onChange={(e) =>
                            setPasswords((current) => ({
                              ...current,
                              [item.key]: e.target.value,
                            }))
                          }
                          className="field-input pr-11"
                          placeholder="Enter password"
                        />
                        <button
                          type="button"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                        >
                          {passwordVisible ? (
                            <EyeOff size={17} />
                          ) : (
                            <Eye size={17} />
                          )}
                        </button>
                      </div>
                    </Field>
                  ))}

                  {passwordMessage && (
                    <p className="rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-600">
                      {passwordMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
                  >
                    Update password
                  </button>
                </form>

                <div className="border-t border-gray-100 pt-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-extrabold text-gray-800">
                        Delete account
                      </p>
                      <p className="mt-1 text-xs leading-5 text-gray-400">
                        Account deletion is not available in this frontend
                        demonstration.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled
                      className="flex shrink-0 items-center gap-2 rounded-xl border border-rose-100 px-3 py-2 text-xs font-bold text-rose-400 opacity-60"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Save footer */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-bold text-gray-800">
                Unsaved changes?
              </p>
              <p className="mt-1 text-xs text-gray-400">
                Save your preferences to keep them in this browser.
              </p>
            </div>

            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
            >
              <Save size={16} />
              Save Changes
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-600">
        {Icon && <Icon size={14} className="text-gray-400" />}
        {label}
      </label>
      {children}
    </div>
  );
}

function NotificationToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-50 py-4 last:border-0">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-50 text-gray-500">
          <Icon size={17} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-gray-800">{title}</p>
          <p className="mt-1 text-xs leading-5 text-gray-400">{description}</p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-indigo-600" : "bg-gray-200"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

function ClockIcon(props) {
  return <CalendarDays {...props} />;
}

export default Settings;
