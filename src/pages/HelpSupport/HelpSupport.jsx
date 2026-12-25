import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Search,
  MessageCircle,
  Mail,
  BookOpen,
  Headphones,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  Send,
  Clock3,
  CheckCircle2,
  CircleHelp,
  FolderKanban,
  Users,
  FileText,
  CreditCard,
  Settings,
  Zap,
  LifeBuoy,
  Plus,
  X,
  Ticket,
  MessageSquareText,
  Sparkles,
  ExternalLink,
  Filter,
} from "lucide-react";

const categories = [
  { name: "All Topics", icon: BookOpen },
  { name: "Getting Started", icon: Zap },
  { name: "Projects", icon: FolderKanban },
  { name: "Tasks & Workflow", icon: CheckCircle2 },
  { name: "Team Management", icon: Users },
  { name: "Documents", icon: FileText },
  { name: "Account & Settings", icon: Settings },
];

const articles = [
  {
    id: 1,
    title: "Getting started with FLOWZEN",
    description: "Learn the basics and set up your workspace.",
    category: "Getting Started",
    readTime: "4 min read",
    icon: Zap,
  },
  {
    id: 2,
    title: "Creating and managing projects",
    description: "Organize your work with projects and milestones.",
    category: "Projects",
    readTime: "5 min read",
    icon: FolderKanban,
  },
  {
    id: 3,
    title: "Managing tasks and deadlines",
    description: "Create tasks, assign work and track progress.",
    category: "Tasks & Workflow",
    readTime: "4 min read",
    icon: CheckCircle2,
  },
  {
    id: 4,
    title: "Inviting and managing team members",
    description: "Keep your team connected and organized.",
    category: "Team Management",
    readTime: "3 min read",
    icon: Users,
  },
  {
    id: 5,
    title: "Uploading and organizing documents",
    description: "Manage files and keep everything in one place.",
    category: "Documents",
    readTime: "4 min read",
    icon: FileText,
  },
  {
    id: 6,
    title: "Customizing your workspace",
    description: "Configure your profile, theme and preferences.",
    category: "Account & Settings",
    readTime: "3 min read",
    icon: Settings,
  },
];

const faqs = [
  {
    id: 1,
    question: "How do I create a new project?",
    answer:
      "Open Projects from the sidebar and select the New Project button. Enter your project details, choose a status and save. Your project will appear in the Projects dashboard.",
    category: "Projects",
  },
  {
    id: 2,
    question: "Can I assign tasks to team members?",
    answer:
      "Yes. Open the Tasks section, create or edit a task and select an assignee. You can also set a priority, due date and project.",
    category: "Tasks & Workflow",
  },
  {
    id: 3,
    question: "How can I change the application theme?",
    answer:
      "Go to Settings, open Appearance and select Dark, Light or System. Your selected theme is saved in your browser.",
    category: "Account & Settings",
  },
  {
    id: 4,
    question: "Can I upload documents?",
    answer:
      "Yes. Open Documents and use the Upload button. You can organize files into folders, preview supported files and download them.",
    category: "Documents",
  },
  {
    id: 5,
    question: "How do I invite a team member?",
    answer:
      "Open Team Members and use the Add Member option. Enter the member's details and save their profile.",
    category: "Team Management",
  },
  {
    id: 6,
    question: "Where can I see my productivity?",
    answer:
      "Visit Dashboard and Reports & Analytics to review project progress, task distribution and productivity information.",
    category: "Getting Started",
  },
  {
    id: 7,
    question: "Can I track working hours?",
    answer:
      "Yes. Open Time Tracking from the sidebar. You can start the timer or add a time entry manually.",
    category: "Tasks & Workflow",
  },
  {
    id: 8,
    question: "Is my data stored online?",
    answer:
      "This portfolio version currently stores application data locally in your browser. Cloud synchronization and server-side storage are not connected.",
    category: "Account & Settings",
  },
];

const supportOptions = [
  "General Question",
  "Technical Issue",
  "Account & Settings",
  "Feature Request",
  "Other",
];

const priorityColors = {
  Low: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  Medium: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  High: "bg-rose-500/10 text-rose-300 border-rose-500/20",
};

function HelpSupport() {
  const [activeCategory, setActiveCategory] = useState("All Topics");
  const [search, setSearch] = useState("");
  const [activeFaq, setActiveFaq] = useState(null);
  const [showContact, setShowContact] = useState(false);
  const [showTickets, setShowTickets] = useState(false);
  const [tickets, setTickets] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("flowzen_support_tickets") || "[]",
      );
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    name: "",
    email: "",
    category: "General Question",
    priority: "Medium",
    subject: "",
    message: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem("flowzen_support_tickets", JSON.stringify(tickets));
    } catch {
      toast.error("Unable to save support requests.");
    }
  }, [tickets]);

  const filteredArticles = useMemo(() => {
    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === "All Topics" || article.category === activeCategory;

      const matchesSearch =
        article.title.toLowerCase().includes(search.toLowerCase()) ||
        article.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All Topics" || faq.category === activeCategory;

      const matchesSearch =
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const submitTicket = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Please enter your name and email.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!form.subject.trim() || !form.message.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    const newTicket = {
      id: `FZ-${Date.now().toString().slice(-7)}`,
      ...form,
      status: "Open",
      createdAt: new Date().toISOString(),
    };

    setTickets((prev) => [newTicket, ...prev]);

    setForm({
      name: "",
      email: "",
      category: "General Question",
      priority: "Medium",
      subject: "",
      message: "",
    });

    setShowContact(false);
    toast.success("Support request created successfully!");
  };

  const openContact = () => {
    setShowTickets(false);
    setShowContact(true);
  };

  const closeModals = () => {
    setShowContact(false);
    setShowTickets(false);
  };

  return (
    <div className="min-h-full space-y-7 pb-10 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[26px] border border-[#39345E] bg-gradient-to-br from-[#29204D] via-[#242044] to-[#191A30] px-6 py-9 sm:px-9 sm:py-11">
        <div className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#7547FF]/25 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-60 w-60 rounded-full bg-[#287BFF]/15 blur-[85px]" />

        <div className="relative z-10 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/25 bg-[#7547FF]/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1.4px] text-[#C9B9FF]">
            <Sparkles size={13} />
            FLOWZEN Help Center
          </div>

          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            How can we help you
            <span className="block bg-gradient-to-r from-[#B69AFF] to-[#65A5FF] bg-clip-text text-transparent">
              today?
            </span>
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-[#B8B8D2]">
            Find answers, explore helpful guides or reach out for support. We're
            here to make your workflow easier.
          </p>

          <div className="relative mt-7 max-w-xl">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9296B7]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search help articles, FAQs and topics..."
              className="h-14 w-full rounded-2xl border border-[#484269] bg-[#17172D]/80 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-[#8589A8] focus:border-[#906BFF] focus:ring-4 focus:ring-[#7547FF]/10"
            />
            <kbd className="absolute right-4 top-1/2 hidden -translate-y-1/2 rounded-md border border-[#45405F] bg-[#34334D] px-2 py-1 text-[10px] font-bold text-[#C6C5DA] sm:block">
              Search
            </kbd>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-[10px] text-[#B8B8D2]">
            <span>Popular:</span>
            {["Projects", "Tasks", "Documents", "Settings"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSearch(item)}
                className="rounded-full border border-[#555075]/60 bg-white/[0.04] px-3 py-1.5 transition hover:border-[#9B7AFF] hover:bg-[#7547FF]/15 hover:text-white"
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-7 right-9 hidden h-36 w-36 items-center justify-center rounded-[34px] border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/20 lg:flex">
          <div className="flex h-24 w-24 items-center justify-center rounded-[27px] bg-gradient-to-br from-[#9D70FF] to-[#5541D8] shadow-[0_12px_40px_rgba(117,71,255,0.4)]">
            <LifeBuoy size={47} strokeWidth={1.5} />
          </div>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          type="button"
          onClick={openContact}
          className="group rounded-2xl border border-[#292A45] bg-[#191A30] p-5 text-left transition hover:-translate-y-1 hover:border-[#7547FF]/50 hover:bg-[#20213B]"
        >
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#7547FF]/15 text-[#B69AFF] transition group-hover:bg-[#7547FF]/25">
            <MessageCircle size={21} />
          </div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Contact Support</h3>
            <ArrowUpRight
              size={17}
              className="text-[#8D91B0] transition group-hover:text-white"
            />
          </div>
          <p className="mt-2 text-xs leading-5 text-[#9298B5]">
            Send us your question or report an issue.
          </p>
          <p className="mt-4 text-[11px] font-bold text-[#A98AFF]">
            Create a request
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setShowContact(false);
            setShowTickets(true);
          }}
          className="group rounded-2xl border border-[#292A45] bg-[#191A30] p-5 text-left transition hover:-translate-y-1 hover:border-[#287BFF]/50 hover:bg-[#20213B]"
        >
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#287BFF]/15 text-[#75B3FF] transition group-hover:bg-[#287BFF]/25">
            <Ticket size={21} />
          </div>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">My Requests</h3>
            <ArrowUpRight
              size={17}
              className="text-[#8D91B0] transition group-hover:text-white"
            />
          </div>
          <p className="mt-2 text-xs leading-5 text-[#9298B5]">
            View the support requests saved in this browser.
          </p>
          <p className="mt-4 text-[11px] font-bold text-[#75B3FF]">
            View requests ({tickets.length})
          </p>
        </button>

        <div className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#18B98B]/15 text-[#4CE0B0]">
            <BookOpen size={21} />
          </div>
          <h3 className="text-sm font-bold">Help Articles</h3>
          <p className="mt-2 text-xs leading-5 text-[#9298B5]">
            Browse useful guides and frequently asked questions.
          </p>
          <p className="mt-4 text-[11px] font-bold text-[#4CE0B0]">
            {articles.length} helpful guides available
          </p>
        </div>
      </section>

      {/* Category Filters */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold">Browse by category</h2>
            <p className="mt-1 text-xs text-[#8F95B3]">
              Find help for the area you need.
            </p>
          </div>
          <Filter size={17} className="text-[#858BA9]" />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
          {categories.map((category) => {
            const Icon = category.icon;
            const active = activeCategory === category.name;

            return (
              <button
                key={category.name}
                type="button"
                onClick={() => {
                  setActiveCategory(category.name);
                  setActiveFaq(null);
                }}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-3 text-[11px] font-bold transition ${
                  active
                    ? "border-[#7547FF]/60 bg-[#7547FF]/20 text-[#C9B9FF]"
                    : "border-[#292A45] bg-[#191A30] text-[#A4A9C3] hover:border-[#514477] hover:text-white"
                }`}
              >
                <Icon size={15} />
                {category.name}
              </button>
            );
          })}
        </div>
      </section>

      {/* Articles */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold">Helpful articles</h2>
            <p className="mt-1 text-xs text-[#8F95B3]">
              Step-by-step guides to help you work smarter.
            </p>
          </div>
          <span className="rounded-lg border border-[#393957] bg-[#252640] px-3 py-1.5 text-[10px] font-bold text-[#B8BED3]">
            {filteredArticles.length} Articles
          </span>
        </div>

        {filteredArticles.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {filteredArticles.map((article) => {
              const Icon = article.icon;

              return (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => {
                    setSearch(article.title);
                    setActiveCategory("All Topics");
                    toast("Article details are available in the FAQs below.", {
                      icon: "📖",
                    });
                  }}
                  className="group flex items-center gap-4 rounded-2xl border border-[#292A45] bg-[#191A30] p-4 text-left transition hover:border-[#7547FF]/40 hover:bg-[#20213B]"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#7547FF]/15 text-[#AD92FF] transition group-hover:bg-[#7547FF]/25">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-bold text-[#F0F0FA]">
                      {article.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#9298B5]">
                      {article.description}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-[10px] text-[#A98AFF]">
                      <Clock3 size={11} />
                      {article.readTime}
                    </span>
                  </div>

                  <ChevronRight
                    size={18}
                    className="shrink-0 text-[#777D9D] transition group-hover:translate-x-1 group-hover:text-white"
                  />
                </button>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#292A45] bg-[#191A30] px-5 py-12 text-center">
            <Search size={30} className="mx-auto text-[#777D9D]" />
            <h3 className="mt-3 text-sm font-bold">No articles found</h3>
            <p className="mt-1 text-xs text-[#9298B5]">
              Try another search or choose a different category.
            </p>
          </div>
        )}
      </section>

      {/* FAQs */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-extrabold">Frequently asked questions</h2>
          <p className="mt-1 text-xs text-[#8F95B3]">
            Quick answers to common questions.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#292A45] bg-[#191A30]">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => {
              const isOpen = activeFaq === faq.id;

              return (
                <div
                  key={faq.id}
                  className={index !== 0 ? "border-t border-[#292A45]" : ""}
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(isOpen ? null : faq.id)}
                    className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-white/[0.025]"
                  >
                    <CircleHelp size={17} className="shrink-0 text-[#A98AFF]" />
                    <span className="flex-1 text-xs font-semibold text-[#E4E5F2] sm:text-sm">
                      {faq.question}
                    </span>
                    <ChevronDown
                      size={17}
                      className={`shrink-0 text-[#9298B5] transition-transform ${
                        isOpen ? "rotate-180 text-[#B69AFF]" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pl-12">
                      <p className="text-xs leading-6 text-[#A5ABC4]">
                        {faq.answer}
                      </p>
                      <span className="mt-3 inline-block rounded-md bg-[#7547FF]/10 px-2.5 py-1 text-[9px] font-bold text-[#B69AFF]">
                        {faq.category}
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="px-5 py-10 text-center text-xs text-[#9298B5]">
              No FAQs match your search.
            </div>
          )}
        </div>
      </section>

      {/* Bottom Support Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#39345E] bg-gradient-to-r from-[#30215E] via-[#29234E] to-[#20254B] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[#7547FF]/20 blur-[65px]" />

        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#7547FF]/25 text-[#C3AFFF]">
            <Headphones size={24} />
          </div>
          <div>
            <h3 className="text-base font-extrabold">Still need a hand?</h3>
            <p className="mt-1 max-w-md text-xs leading-5 text-[#B9B8D7]">
              Can't find what you're looking for? Create a support request and
              describe how we can help.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openContact}
          className="relative mt-5 flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9468FF] to-[#6558E8] px-5 text-xs font-bold text-white shadow-lg shadow-[#7547FF]/20 transition hover:brightness-110 sm:mt-0"
        >
          <MessageCircle size={15} />
          Contact Support
          <ArrowUpRight size={15} />
        </button>
      </section>

      {/* Contact Modal */}
      {showContact && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModals();
          }}
        >
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-[#393957] bg-[#191A30] shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between border-b border-[#292A45] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-extrabold">Contact Support</h2>
                <p className="mt-1 text-[11px] text-[#9298B5]">
                  Tell us how we can help you.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModals}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9298B5] transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={submitTicket} className="space-y-4 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[11px] font-semibold text-[#C2C5DB]">
                    Full Name *
                  </label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none transition placeholder:text-[#777D9D] focus:border-[#906BFF]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-semibold text-[#C2C5DB]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none transition placeholder:text-[#777D9D] focus:border-[#906BFF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[11px] font-semibold text-[#C2C5DB]">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none focus:border-[#906BFF]"
                  >
                    {supportOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-[11px] font-semibold text-[#C2C5DB]">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) =>
                      setForm({ ...form, priority: e.target.value })
                    }
                    className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none focus:border-[#906BFF]"
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-semibold text-[#C2C5DB]">
                  Subject *
                </label>
                <input
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  placeholder="What do you need help with?"
                  className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none transition placeholder:text-[#777D9D] focus:border-[#906BFF]"
                />
              </div>

              <div>
                <label className="mb-2 block text-[11px] font-semibold text-[#C2C5DB]">
                  Message *
                </label>
                <textarea
                  rows={5}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Describe your question or issue in detail..."
                  className="w-full resize-none rounded-xl border border-[#393957] bg-[#252640] p-3 text-xs leading-5 text-white outline-none transition placeholder:text-[#777D9D] focus:border-[#906BFF]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-[#292A45] pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModals}
                  className="h-10 rounded-xl border border-[#393957] px-5 text-xs font-bold text-[#B8BED3] transition hover:bg-white/5 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#9066FF] to-[#6558E8] px-5 text-xs font-bold text-white shadow-lg shadow-[#7547FF]/20 transition hover:brightness-110"
                >
                  <Send size={14} />
                  Submit Request
                </button>
              </div>

              <p className="text-center text-[10px] text-[#777D9D]">
                Demo mode: requests are saved locally in this browser.
              </p>
            </form>
          </div>
        </div>
      )}

      {/* Support Tickets Modal */}
      {showTickets && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModals();
          }}
        >
          <div className="my-auto max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-[#393957] bg-[#191A30] shadow-2xl shadow-black/50">
            <div className="flex items-center justify-between border-b border-[#292A45] px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-extrabold">
                  My Support Requests
                </h2>
                <p className="mt-1 text-[11px] text-[#9298B5]">
                  {tickets.length} request{tickets.length !== 1 ? "s" : ""}{" "}
                  saved locally
                </p>
              </div>
              <button
                type="button"
                onClick={closeModals}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#9298B5] transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-3 overflow-y-auto p-5 sm:p-6">
              {tickets.length > 0 ? (
                tickets.map((ticket) => (
                  <div
                    key={ticket.id}
                    className="rounded-xl border border-[#30314D] bg-[#22233C] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#A98AFF]">
                        {ticket.id}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-md border px-2 py-1 text-[9px] font-bold ${priorityColors[ticket.priority]}`}
                        >
                          {ticket.priority}
                        </span>
                        <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-[9px] font-bold text-emerald-300">
                          {ticket.status}
                        </span>
                      </div>
                    </div>

                    <h3 className="mt-3 text-sm font-bold text-white">
                      {ticket.subject}
                    </h3>
                    <p className="mt-2 text-xs leading-5 text-[#A5ABC4]">
                      {ticket.message}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#343653] pt-3 text-[10px] text-[#858BA9]">
                      <span>{ticket.category}</span>
                      <span>
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#7547FF]/15 text-[#B69AFF]">
                    <Ticket size={25} />
                  </div>
                  <h3 className="mt-4 text-sm font-bold">
                    No support requests yet
                  </h3>
                  <p className="mt-2 text-xs text-[#9298B5]">
                    Your submitted requests will appear here.
                  </p>
                  <button
                    type="button"
                    onClick={openContact}
                    className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-[#7547FF] px-4 text-xs font-bold text-white transition hover:bg-[#6840E8]"
                  >
                    <Plus size={15} />
                    Create Request
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HelpSupport;
