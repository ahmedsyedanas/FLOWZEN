import { useEffect, useState } from "react";
import toast from "react-hot-toast";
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
  ChevronRight,
  Sparkles,
  Trash2,
  Users,
  BriefcaseBusiness,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "flowzen_settings";
const THEME_KEY = "flowzen_theme";

const defaultSettings = {
  profile: {
    name: "Anas Ahmed",
    email: "anas@example.com",
    role: "Workspace Administrator",
    bio: "Building great products and helping teams work better.",
    location: "Germany",
    avatar: "",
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
    theme: "Dark",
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

const inputClass =
  "w-full rounded-xl border border-[var(--border-color)] bg-[var(--input-bg)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10";

const labelClass =
  "mb-2 flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)]";

/* =========================================
   CONFIRMATION TOAST
========================================= */

function showConfirmation({
  title,
  description,
  confirmLabel = "Delete",
  icon: Icon = Trash2,
  onConfirm,
}) {
  toast.custom(
    (t) => (
      <div className="w-[min(360px,calc(100vw-32px))] rounded-2xl border border-[#3A3C5C] bg-[#191A30] p-4 shadow-2xl shadow-black/40">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-300">
            <Icon size={19} />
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
            <Icon size={13} />
            {confirmLabel}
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

/* =========================================
   THEME INITIALIZATION
========================================= */

function normalizeTheme(theme) {
  if (!theme) return "dark";

  const normalized = theme.toLowerCase();

  if (normalized === "soft dark") return "dark";

  if (["dark", "light", "system"].includes(normalized)) {
    return normalized;
  }

  return "dark";
}

function initializeTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedTheme) {
      const theme = normalizeTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", theme);
      return;
    }

    const savedSettings = localStorage.getItem(STORAGE_KEY);

    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      const theme = normalizeTheme(parsed.appearance?.theme);

      document.documentElement.setAttribute("data-theme", theme);
      localStorage.setItem(THEME_KEY, theme);
      return;
    }
  } catch (error) {
    console.error("Unable to initialize FLOWZEN theme:", error);
  }

  document.documentElement.setAttribute("data-theme", "dark");
}

initializeTheme();

/* =========================================
   SETTINGS STORAGE
========================================= */

function loadSettings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return defaultSettings;

    const parsed = JSON.parse(saved);

    return {
      ...defaultSettings,
      ...parsed,

      profile: {
        ...defaultSettings.profile,
        ...parsed.profile,
      },

      workspace: {
        ...defaultSettings.workspace,
        ...parsed.workspace,
      },

      notifications: {
        ...defaultSettings.notifications,
        ...parsed.notifications,
      },

      appearance: {
        ...defaultSettings.appearance,
        ...parsed.appearance,
        theme:
          parsed.appearance?.theme === "Soft Dark"
            ? "Dark"
            : parsed.appearance?.theme || "Dark",
      },
    };
  } catch {
    return defaultSettings;
  }
}

/* =========================================
   SETTINGS COMPONENT
========================================= */

function Settings() {
  const [settings, setSettings] = useState(loadSettings);
  const [activeSection, setActiveSection] = useState("profile");
  const [savedMessage, setSavedMessage] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [avatarError, setAvatarError] = useState("");

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: "",
  });

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const currentSection = sections.find((item) => item.id === activeSection);

  /* Save settings */

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Unable to save settings:", error);
    }
  }, [settings]);

  /* Apply global theme immediately */

  useEffect(() => {
    const selectedTheme = normalizeTheme(settings.appearance.theme);

    document.documentElement.setAttribute("data-theme", selectedTheme);

    try {
      localStorage.setItem(THEME_KEY, selectedTheme);
    } catch (error) {
      console.error("Unable to save theme preference:", error);
    }
  }, [settings.appearance.theme]);

  /* Update settings */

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

  /* Save button */

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

      const theme = normalizeTheme(settings.appearance.theme);

      localStorage.setItem(THEME_KEY, theme);
      document.documentElement.setAttribute("data-theme", theme);

      setSavedMessage(true);

      window.setTimeout(() => {
        setSavedMessage(false);
      }, 3000);

      toast.success("Settings saved successfully.");
    } catch {
      toast.error("Unable to save. Your browser storage may be full.");
    }
  };

  /* Reset settings with confirmation */

  const handleReset = () => {
    showConfirmation({
      title: "Reset all settings?",
      description:
        "This will restore your profile, workspace, notifications and appearance preferences to their default values.",
      confirmLabel: "Reset",
      icon: RotateCcw,
      onConfirm: () => {
        setSettings(defaultSettings);
        setSavedMessage(false);
        setPasswordMessage("");
        setPasswordSuccess(false);
        setAvatarError("");

        document.documentElement.setAttribute("data-theme", "dark");

        try {
          localStorage.setItem(THEME_KEY, "dark");
          localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));

          toast.success("Settings restored to defaults.");
        } catch (error) {
          console.error("Unable to reset settings:", error);
          toast.error("Unable to reset settings.");
        }
      },
    });
  };

  /* Remove profile photo with confirmation */

  const handleRemoveAvatar = () => {
    showConfirmation({
      title: "Remove profile photo?",
      description:
        "Are you sure you want to remove your current profile photo?",
      confirmLabel: "Remove",
      icon: Trash2,
      onConfirm: () => {
        updateSection("profile", "avatar", "");
        setAvatarError("");
        toast.success("Profile photo removed.");
      },
    });
  };

  /* Profile avatar */

  const handleAvatar = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select a valid image.");
      toast.error("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setAvatarError("Please select an image smaller than 2 MB.");
      toast.error("Image must be smaller than 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateSection("profile", "avatar", reader.result);
      setAvatarError("");
      toast.success("Profile photo updated.");
    };

    reader.onerror = () => {
      setAvatarError("Unable to read this image.");
      toast.error("Unable to read this image.");
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  };

  /* Password validation */

  const handlePasswordChange = (event) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordSuccess(false);

    if (!passwords.current || !passwords.newPassword || !passwords.confirm) {
      setPasswordMessage("Please fill in all password fields.");
      toast.error("Please fill in all password fields.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordMessage("New password must contain at least 8 characters.");
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword === passwords.current) {
      setPasswordMessage(
        "Your new password must be different from the current password.",
      );
      toast.error("Choose a different new password.");
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      setPasswordMessage("New passwords do not match.");
      toast.error("New passwords do not match.");
      return;
    }

    setPasswordSuccess(true);

    setPasswordMessage(
      "Validation successful. A secure backend is required to actually update your account password.",
    );

    setPasswords({
      current: "",
      newPassword: "",
      confirm: "",
    });

    toast.success("Password validation successful.");
  };

  const initials = settings.profile.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="space-y-6 pb-10"
      style={{
        color: "var(--text-primary)",
      }}
    >
      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div
            className="mb-2 flex items-center gap-2 text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            <span>Workspace</span>
            <span>/</span>
            <span className="text-violet-400">Settings</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
            Settings
          </h1>

          <p
            className="mt-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Manage your account, workspace and preferences.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleReset}
            className="flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition hover:border-rose-500/40 hover:text-rose-400"
            style={{
              borderColor: "var(--border-color)",
              background: "var(--card-bg)",
              color: "var(--text-secondary)",
            }}
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            onClick={handleSave}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-violet-900/20 transition hover:brightness-110"
          >
            {savedMessage ? <Check size={17} /> : <Save size={17} />}
            {savedMessage ? "Saved" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* MAIN LAYOUT */}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* NAVIGATION */}

        <aside
          className="rounded-2xl border p-3 shadow-lg"
          style={{
            background: "var(--sidebar-bg)",
            borderColor: "var(--border-color)",
            boxShadow: "0 10px 30px var(--shadow-color)",
          }}
        >
          <p
            className="px-3 pb-3 pt-2 text-[10px] font-extrabold uppercase tracking-[0.15em]"
            style={{ color: "var(--text-muted)" }}
          >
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
                      ? "bg-violet-500/15 text-violet-400"
                      : "hover:bg-violet-500/5"
                  }`}
                  style={{
                    color: active ? "#A78BFA" : "var(--text-secondary)",
                  }}
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      background: active
                        ? "rgba(117,71,255,0.17)"
                        : "var(--card-hover)",
                      color: active ? "#A78BFA" : "var(--text-secondary)",
                    }}
                  >
                    <Icon size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{section.label}</p>

                    <p
                      className="mt-0.5 truncate text-[11px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {section.description}
                    </p>
                  </div>

                  {active && <ChevronRight size={16} />}
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-600/20 to-indigo-600/10 p-4">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/20 text-violet-400">
              <Sparkles size={18} />
            </div>

            <p className="text-sm font-extrabold">FLOWZEN Pro</p>

            <p
              className="mt-1 text-xs leading-5"
              style={{ color: "var(--text-secondary)" }}
            >
              More control over your team's productivity.
            </p>

            <span className="mt-3 inline-flex text-xs font-bold text-violet-400">
              Pro features preview
            </span>
          </div>
        </aside>

        {/* CONTENT */}

        <main className="min-w-0 space-y-5">
          <div
            className="rounded-2xl border p-5 shadow-lg sm:p-6"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--border-color)",
              boxShadow: "0 10px 30px var(--shadow-color)",
            }}
          >
            <div
              className="mb-6 border-b pb-5"
              style={{ borderColor: "var(--border-color)" }}
            >
              <h2 className="font-heading text-lg font-extrabold">
                {currentSection?.label}
              </h2>

              <p
                className="mt-1 text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                {currentSection?.description}
              </p>
            </div>

            {/* PROFILE */}

            {activeSection === "profile" && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-5">
                  <div className="relative">
                    {settings.profile.avatar ? (
                      <img
                        src={settings.profile.avatar}
                        alt="Profile"
                        className="h-20 w-20 rounded-2xl border object-cover"
                        style={{
                          borderColor: "var(--border-color)",
                        }}
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-2xl font-extrabold text-white">
                        {initials || "U"}
                      </div>
                    )}

                    <label className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-2 bg-violet-600 text-white shadow-md transition hover:bg-violet-500">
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
                    <p className="text-sm font-extrabold">Profile photo</p>

                    <p
                      className="mt-1 text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      JPG, PNG or GIF. Maximum 2 MB.
                    </p>

                    <label
                      className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold transition hover:border-violet-500/50 hover:text-violet-400"
                      style={{
                        borderColor: "var(--border-color)",
                        background: "var(--card-hover)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <Camera size={14} />
                      Upload photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatar}
                      />
                    </label>

                    {settings.profile.avatar && (
                      <button
                        onClick={handleRemoveAvatar}
                        className="ml-3 text-xs font-semibold text-rose-400 hover:text-rose-300"
                      >
                        Remove photo
                      </button>
                    )}

                    {avatarError && (
                      <p className="mt-2 text-xs text-rose-400">
                        {avatarError}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Full name" icon={User}>
                    <input
                      value={settings.profile.name}
                      onChange={(e) =>
                        updateSection("profile", "name", e.target.value)
                      }
                      className={inputClass}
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
                      className={inputClass}
                      placeholder="you@example.com"
                    />
                  </Field>

                  <Field label="Job title" icon={BriefcaseBusiness}>
                    <input
                      value={settings.profile.role}
                      onChange={(e) =>
                        updateSection("profile", "role", e.target.value)
                      }
                      className={inputClass}
                      placeholder="Your role"
                    />
                  </Field>

                  <Field label="Location" icon={Globe}>
                    <input
                      value={settings.profile.location}
                      onChange={(e) =>
                        updateSection("profile", "location", e.target.value)
                      }
                      className={inputClass}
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
                    className={`${inputClass} resize-none`}
                    placeholder="Write something about yourself..."
                  />
                </Field>
              </div>
            )}

            {/* WORKSPACE */}

            {activeSection === "workspace" && (
              <div className="space-y-5">
                <div
                  className="flex items-center gap-4 rounded-xl border p-4"
                  style={{
                    background: "var(--card-hover)",
                    borderColor: "var(--border-color)",
                  }}
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-xl font-extrabold text-white">
                    {settings.workspace.name.slice(0, 1).toUpperCase() || "W"}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">
                      {settings.workspace.name}
                    </p>

                    <p
                      className="mt-1 text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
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
                    className={inputClass}
                  />
                </Field>

                <Field label="Description">
                  <textarea
                    rows={3}
                    value={settings.workspace.description}
                    onChange={(e) =>
                      updateSection("workspace", "description", e.target.value)
                    }
                    className={`${inputClass} resize-none`}
                  />
                </Field>

                <Field label="Website" icon={Globe}>
                  <input
                    value={settings.workspace.website}
                    onChange={(e) =>
                      updateSection("workspace", "website", e.target.value)
                    }
                    className={inputClass}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="Timezone" icon={CalendarDays}>
                    <select
                      value={settings.workspace.timezone}
                      onChange={(e) =>
                        updateSection("workspace", "timezone", e.target.value)
                      }
                      className={inputClass}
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
                      className={inputClass}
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

            {/* NOTIFICATIONS */}

            {activeSection === "notifications" && (
              <div className="space-y-1">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Choose which updates you want to receive.
                  </p>

                  <button
                    onClick={() =>
                      updateSection("notifications", "emailUpdates", true)
                    }
                    className="shrink-0 text-xs font-bold text-violet-400 hover:text-violet-300"
                  >
                    Enable email
                  </button>
                </div>

                <NotificationToggle
                  icon={Mail}
                  title="Email notifications"
                  description="Receive important updates in your inbox."
                  checked={settings.notifications.emailUpdates}
                  onChange={(v) =>
                    updateSection("notifications", "emailUpdates", v)
                  }
                />

                <NotificationToggle
                  icon={Check}
                  title="Task assignments"
                  description="Get notified when a task is assigned to you."
                  checked={settings.notifications.taskAssignments}
                  onChange={(v) =>
                    updateSection("notifications", "taskAssignments", v)
                  }
                />

                <NotificationToggle
                  icon={Building2}
                  title="Project updates"
                  description="Updates when projects change or are completed."
                  checked={settings.notifications.projectUpdates}
                  onChange={(v) =>
                    updateSection("notifications", "projectUpdates", v)
                  }
                />

                <NotificationToggle
                  icon={CalendarDays}
                  title="Deadline reminders"
                  description="Reminders for approaching deadlines."
                  checked={settings.notifications.deadlineReminders}
                  onChange={(v) =>
                    updateSection("notifications", "deadlineReminders", v)
                  }
                />

                <NotificationToggle
                  icon={Users}
                  title="Team activity"
                  description="Stay informed about your team's activity."
                  checked={settings.notifications.teamActivity}
                  onChange={(v) =>
                    updateSection("notifications", "teamActivity", v)
                  }
                />

                <NotificationToggle
                  icon={MessageSquare}
                  title="Weekly summary"
                  description="Receive a weekly productivity summary."
                  checked={settings.notifications.weeklySummary}
                  onChange={(v) =>
                    updateSection("notifications", "weeklySummary", v)
                  }
                />

                <NotificationToggle
                  icon={Smartphone}
                  title="Desktop notifications"
                  description="Allow browser notifications when supported and permission is granted."
                  checked={settings.notifications.desktopNotifications}
                  onChange={(v) =>
                    updateSection("notifications", "desktopNotifications", v)
                  }
                />

                <div className="mt-5 rounded-xl border border-violet-500/20 bg-violet-500/5 p-4">
                  <p
                    className="text-xs leading-5"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    These preferences are saved in this browser. Actual email
                    delivery and automatic push notifications require a backend
                    or notification service.
                  </p>
                </div>
              </div>
            )}

            {/* APPEARANCE */}

            {activeSection === "appearance" && (
              <div className="space-y-7">
                <div>
                  <h3 className="text-sm font-extrabold">Interface theme</h3>

                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Choose a theme for your entire FLOWZEN application.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        name: "Dark",
                        icon: Moon,
                        description: "Soft Dark interface",
                      },
                      {
                        name: "Light",
                        icon: Sun,
                        description: "Bright interface",
                      },
                      {
                        name: "System",
                        icon: Monitor,
                        description: "Follow device settings",
                      },
                    ].map((theme) => {
                      const Icon = theme.icon;

                      const active =
                        normalizeTheme(settings.appearance.theme) ===
                        theme.name.toLowerCase();

                      return (
                        <button
                          key={theme.name}
                          onClick={() =>
                            updateSection("appearance", "theme", theme.name)
                          }
                          className={`rounded-xl border p-4 text-left transition ${
                            active
                              ? "border-violet-500/60 bg-violet-500/10 ring-2 ring-violet-500/10"
                              : "hover:border-violet-500/40"
                          }`}
                          style={{
                            background: active
                              ? "rgba(117,71,255,0.10)"
                              : "var(--card-hover)",
                            borderColor: active
                              ? "rgba(117,71,255,0.65)"
                              : "var(--border-color)",
                          }}
                        >
                          <div
                            className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl"
                            style={{
                              background: active
                                ? "rgba(117,71,255,0.2)"
                                : "var(--card-bg)",
                              color: active
                                ? "#A78BFA"
                                : "var(--text-secondary)",
                            }}
                          >
                            <Icon size={19} />
                          </div>

                          <p className="text-sm font-extrabold">{theme.name}</p>

                          <p
                            className="mt-1 text-xs"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {theme.description}
                          </p>

                          {active && (
                            <div className="mt-3 flex items-center gap-1 text-xs font-bold text-violet-400">
                              <Check size={13} />
                              Selected
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    className="mt-4 rounded-xl border p-4"
                    style={{
                      borderColor: "var(--border-color)",
                      background: "var(--card-hover)",
                    }}
                  >
                    <div className="flex items-center gap-3">
                      {settings.appearance.theme === "System" ? (
                        <Monitor size={18} className="text-violet-400" />
                      ) : settings.appearance.theme === "Light" ? (
                        <Sun size={18} className="text-violet-400" />
                      ) : (
                        <Moon size={18} className="text-violet-400" />
                      )}

                      <div>
                        <p className="text-sm font-bold">
                          {settings.appearance.theme === "System"
                            ? "System appearance enabled"
                            : `${settings.appearance.theme} theme enabled`}
                        </p>

                        <p
                          className="mt-1 text-xs"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {settings.appearance.theme === "System"
                            ? "FLOWZEN follows your Windows or browser appearance preference."
                            : "Your selected theme is applied across the application."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className="border-t pt-6"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  <h3 className="text-sm font-extrabold">Display density</h3>

                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Choose your preferred spacing.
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
                            ? "border-violet-500/60 bg-violet-500/10 text-violet-400"
                            : "hover:border-violet-500/40"
                        }`}
                        style={{
                          borderColor:
                            settings.appearance.density === density
                              ? "rgba(117,71,255,0.65)"
                              : "var(--border-color)",
                          color:
                            settings.appearance.density === density
                              ? "#A78BFA"
                              : "var(--text-secondary)",
                          background:
                            settings.appearance.density === density
                              ? "rgba(117,71,255,0.10)"
                              : "var(--card-hover)",
                        }}
                      >
                        {density}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* SECURITY */}

            {activeSection === "security" && (
              <div className="space-y-6">
                <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                  <ShieldCheck className="mt-0.5 text-emerald-400" size={20} />

                  <div>
                    <p className="text-sm font-extrabold text-emerald-400">
                      Account security
                    </p>

                    <p
                      className="mt-1 text-xs leading-5"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      This is a frontend demonstration. Account authentication
                      is not connected to a server.
                    </p>
                  </div>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-5">
                  <div>
                    <h3 className="text-sm font-extrabold">Change password</h3>

                    <p
                      className="mt-1 text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Use at least 8 characters.
                    </p>
                  </div>

                  {[
                    {
                      key: "current",
                      label: "Current password",
                    },
                    {
                      key: "newPassword",
                      label: "New password",
                    },
                    {
                      key: "confirm",
                      label: "Confirm new password",
                    },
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
                          className={`${inputClass} pr-11`}
                          placeholder="Enter password"
                        />

                        <button
                          type="button"
                          onClick={() => setPasswordVisible(!passwordVisible)}
                          className="absolute right-3 top-1/2 -translate-y-1/2"
                          style={{ color: "var(--text-muted)" }}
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
                    <p
                      className={`rounded-lg border p-3 text-xs leading-5 ${
                        passwordSuccess
                          ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
                          : "border-rose-500/20 bg-rose-500/5 text-rose-400"
                      }`}
                    >
                      {passwordMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
                  >
                    Validate password
                  </button>
                </form>

                <div
                  className="border-t pt-5"
                  style={{ borderColor: "var(--border-color)" }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-extrabold">Delete account</p>

                      <p
                        className="mt-1 text-xs leading-5"
                        style={{ color: "var(--text-muted)" }}
                      >
                        Account deletion requires a connected backend.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled
                      className="flex shrink-0 cursor-not-allowed items-center gap-2 rounded-xl border border-rose-500/20 px-3 py-2 text-xs font-bold text-rose-400 opacity-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* FOOTER */}

          <div
            className="flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-lg sm:flex-row sm:items-center"
            style={{
              background: "var(--card-bg)",
              borderColor: "var(--border-color)",
              boxShadow: "0 10px 30px var(--shadow-color)",
            }}
          >
            <div>
              <p className="text-sm font-bold">Keep your settings updated</p>

              <p
                className="mt-1 text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                Preferences are stored in this browser.
              </p>
            </div>

            <button
              onClick={handleSave}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
            >
              {savedMessage ? <Check size={16} /> : <Save size={16} />}
              {savedMessage ? "Saved" : "Save Changes"}
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

/* =========================================
   REUSABLE FIELD
========================================= */

function Field({ label, icon: Icon, children }) {
  return (
    <div className="min-w-0">
      <label className={labelClass}>
        {Icon && <Icon size={14} style={{ color: "var(--text-muted)" }} />}
        {label}
      </label>

      {children}
    </div>
  );
}

/* =========================================
   NOTIFICATION TOGGLE
========================================= */

function NotificationToggle({
  icon: Icon,
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div
      className="flex items-center justify-between gap-4 border-b py-4 last:border-0"
      style={{ borderColor: "var(--border-color)" }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
          style={{
            borderColor: "var(--border-color)",
            background: "var(--card-hover)",
            color: "var(--text-secondary)",
          }}
        >
          <Icon size={17} />
        </div>

        <div className="min-w-0">
          <p
            className="text-sm font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            {title}
          </p>

          <p
            className="mt-1 text-xs leading-5"
            style={{ color: "var(--text-muted)" }}
          >
            {description}
          </p>
        </div>
      </div>

      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-violet-600" : "bg-gray-400"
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

export default Settings;
