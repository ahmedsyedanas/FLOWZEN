import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  Search,
  Plus,
  Upload,
  Folder,
  FolderPlus,
  FileText,
  FileImage,
  FileSpreadsheet,
  FileArchive,
  File,
  MoreHorizontal,
  Download,
  Eye,
  Pencil,
  Trash2,
  X,
  Grid2X2,
  List,
  SlidersHorizontal,
  HardDrive,
  Clock3,
  ChevronRight,
  ArrowUpDown,
  FolderOpen,
  BriefcaseBusiness,
  AlertCircle,
} from "lucide-react";

const STORAGE_KEY = "flowzen_documents";
const FOLDER_KEY = "flowzen_document_folders";
const PROJECT_KEY = "flowzen_projects";

const initialFolders = [
  { id: "folder-1", name: "Design Resources", color: "#A78BFA" },
  { id: "folder-2", name: "Project Documents", color: "#60A5FA" },
  { id: "folder-3", name: "Reports", color: "#34D399" },
  { id: "folder-4", name: "Presentations", color: "#FBBF24" },
];

const initialDocuments = [
  {
    id: "doc-1",
    name: "Brand Guidelines.pdf",
    type: "pdf",
    size: 2450000,
    folderId: "folder-1",
    project: "Website Redesign",
    uploadedAt: new Date().toISOString(),
    data: "",
  },
  {
    id: "doc-2",
    name: "Website Wireframes.png",
    type: "image",
    size: 1850000,
    folderId: "folder-1",
    project: "Website Redesign",
    uploadedAt: new Date().toISOString(),
    data: "",
  },
  {
    id: "doc-3",
    name: "Q1 Financial Report.xlsx",
    type: "spreadsheet",
    size: 980000,
    folderId: "folder-3",
    project: "Finance Dashboard",
    uploadedAt: new Date().toISOString(),
    data: "",
  },
  {
    id: "doc-4",
    name: "Project Proposal.pdf",
    type: "pdf",
    size: 1250000,
    folderId: "folder-2",
    project: "Mobile App Development",
    uploadedAt: new Date().toISOString(),
    data: "",
  },
  {
    id: "doc-5",
    name: "Team Presentation.pptx",
    type: "file",
    size: 3200000,
    folderId: "folder-4",
    project: "",
    uploadedAt: new Date().toISOString(),
    data: "",
  },
];

const formatSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getFileType = (fileName = "") => {
  const extension = fileName.split(".").pop().toLowerCase();

  if (extension === "pdf") return "pdf";

  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(extension)) {
    return "image";
  }

  if (["xls", "xlsx", "csv"].includes(extension)) {
    return "spreadsheet";
  }

  if (["zip", "rar", "7z"].includes(extension)) {
    return "archive";
  }

  return "file";
};

const getFileIcon = (type, size = 21) => {
  const icons = {
    pdf: FileText,
    image: FileImage,
    spreadsheet: FileSpreadsheet,
    archive: FileArchive,
    file: File,
  };

  const Icon = icons[type] || File;

  return <Icon size={size} />;
};

const getFileColor = (type) => {
  const colors = {
    pdf: "text-[#FF8585] bg-[#FF6B6B]/10",
    image: "text-[#A78BFA] bg-[#8B5CF6]/10",
    spreadsheet: "text-[#52D6A0] bg-[#34D399]/10",
    archive: "text-[#FBBF24] bg-[#F59E0B]/10",
    file: "text-[#75B8FF] bg-[#3B82F6]/10",
  };

  return colors[type] || colors.file;
};

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

function Documents() {
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState(() =>
    readStorage(STORAGE_KEY, initialDocuments),
  );

  const [folders, setFolders] = useState(() =>
    readStorage(FOLDER_KEY, initialFolders),
  );

  const [projects] = useState(() => readStorage(PROJECT_KEY, []));

  const [activeFolder, setActiveFolder] = useState("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [showFolderModal, setShowFolderModal] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderColor, setFolderColor] = useState("#A78BFA");

  const [editingDocument, setEditingDocument] = useState(null);
  const [documentName, setDocumentName] = useState("");
  const [documentFolder, setDocumentFolder] = useState("");
  const [documentProject, setDocumentProject] = useState("");

  const [previewDocument, setPreviewDocument] = useState(null);
  const [menuDocument, setMenuDocument] = useState(null);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(documents));
      setStorageError("");
    } catch {
      setStorageError("Storage limit reached. Try removing some large files.");
      toast.error("Unable to save documents. Browser storage may be full.");
    }
  }, [documents]);

  useEffect(() => {
    try {
      localStorage.setItem(FOLDER_KEY, JSON.stringify(folders));
    } catch {
      setStorageError("Unable to save folder changes.");
      toast.error("Unable to save folder changes.");
    }
  }, [folders]);

  const filteredDocuments = useMemo(() => {
    let result = [...documents];

    if (activeFolder !== "all") {
      if (activeFolder === "recent") {
        result = result.filter(
          (doc) =>
            Date.now() - new Date(doc.uploadedAt).getTime() <
            7 * 24 * 60 * 60 * 1000,
        );
      } else {
        result = result.filter((doc) => doc.folderId === activeFolder);
      }
    }

    if (typeFilter !== "all") {
      result = result.filter((doc) => doc.type === typeFilter);
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (doc) =>
          doc.name.toLowerCase().includes(query) ||
          (doc.project || "").toLowerCase().includes(query),
      );
    }

    result.sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name);
      }

      if (sortBy === "size") {
        return b.size - a.size;
      }

      return new Date(b.uploadedAt) - new Date(a.uploadedAt);
    });

    return result;
  }, [documents, activeFolder, search, typeFilter, sortBy]);

  const totalSize = documents.reduce((sum, doc) => sum + (doc.size || 0), 0);
  const imageCount = documents.filter((doc) => doc.type === "image").length;
  const pdfCount = documents.filter((doc) => doc.type === "pdf").length;

  const getFolderName = (folderId) =>
    folders.find((folder) => folder.id === folderId)?.name || "Uncategorized";

  const getRelativeDate = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days <= 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;

    return new Date(date).toLocaleDateString();
  };

  // Custom confirmation toast
  const showDeleteConfirmation = ({ title, description, onConfirm }) => {
    toast.custom(
      (t) => (
        <div
          className={`pointer-events-auto w-[min(370px,calc(100vw-32px))] rounded-2xl border border-[#454563] bg-[#20213A] p-4 shadow-[0_15px_50px_rgba(0,0,0,0.45)] transition-all ${
            t.visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6B6B]/10 text-[#FF8585]">
              <Trash2 size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-bold text-white">{title}</h4>

              <p className="mt-1 text-[11px] leading-relaxed text-[#A5AAC5]">
                {description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="rounded-lg p-1 text-[#9298B5] transition hover:bg-[#363653] hover:text-white"
              aria-label="Close confirmation"
            >
              <X size={16} />
            </button>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => toast.dismiss(t.id)}
              className="h-9 rounded-lg border border-[#454563] px-4 text-[11px] font-semibold text-[#C4C8DE] transition hover:bg-[#30314E]"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                toast.dismiss(t.id);
                onConfirm();
              }}
              className="flex h-9 items-center gap-2 rounded-lg bg-[#E34F5F] px-4 text-[11px] font-bold text-white transition hover:bg-[#F05D6C]"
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
  };

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const maxSize = 10 * 1024 * 1024;
    const validFiles = files.filter((file) => file.size <= maxSize);

    if (validFiles.length !== files.length) {
      toast.error("Some files exceeded the 10 MB upload limit.");
    }

    const uploaded = await Promise.all(
      validFiles.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();

            reader.onload = () => {
              resolve({
                id: crypto.randomUUID(),
                name: file.name,
                type: getFileType(file.name),
                size: file.size,
                folderId:
                  activeFolder === "all" || activeFolder === "recent"
                    ? ""
                    : activeFolder,
                project: "",
                uploadedAt: new Date().toISOString(),
                data: reader.result,
                mimeType: file.type,
              });
            };

            reader.onerror = () => resolve(null);

            reader.readAsDataURL(file);
          }),
      ),
    );

    const successful = uploaded.filter(Boolean);

    if (successful.length) {
      setDocuments((prev) => [...successful, ...prev]);

      toast.success(
        `${successful.length} file${successful.length > 1 ? "s" : ""} uploaded successfully.`,
      );
    }

    if (validFiles.length && successful.length === 0) {
      toast.error("Unable to read the selected files.");
    }

    event.target.value = "";
  };

  const createFolder = (event) => {
    event.preventDefault();

    if (!folderName.trim()) {
      toast.error("Please enter a folder name.");
      return;
    }

    const exists = folders.some(
      (folder) => folder.name.toLowerCase() === folderName.trim().toLowerCase(),
    );

    if (exists) {
      toast.error("A folder with this name already exists.");
      return;
    }

    const newFolder = {
      id: crypto.randomUUID(),
      name: folderName.trim(),
      color: folderColor,
    };

    setFolders((prev) => [...prev, newFolder]);
    setFolderName("");
    setShowFolderModal(false);
    setActiveFolder(newFolder.id);

    toast.success("Folder created successfully.");
  };

  const openEditModal = (doc) => {
    setEditingDocument(doc);
    setDocumentName(doc.name);
    setDocumentFolder(doc.folderId || "");
    setDocumentProject(doc.project || "");
    setMenuDocument(null);
  };

  const saveDocumentChanges = (event) => {
    event.preventDefault();

    if (!documentName.trim() || !editingDocument) {
      toast.error("Please enter a valid document name.");
      return;
    }

    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === editingDocument.id
          ? {
              ...doc,
              name: documentName.trim(),
              folderId: documentFolder,
              project: documentProject,
            }
          : doc,
      ),
    );

    setEditingDocument(null);
    toast.success("Document updated successfully.");
  };

  const deleteDocument = (id) => {
    const doc = documents.find((item) => item.id === id);

    if (!doc) return;

    setDocuments((prev) => prev.filter((item) => item.id !== id));

    setMenuDocument(null);

    setPreviewDocument((current) => (current?.id === id ? null : current));

    toast.success("Document deleted successfully.");
  };

  const requestDeleteDocument = (doc) => {
    setMenuDocument(null);

    showDeleteConfirmation({
      title: "Delete document?",
      description: `"${doc.name}" will be permanently removed from your workspace.`,
      onConfirm: () => deleteDocument(doc.id),
    });
  };

  const deleteFolder = (folder) => {
    setFolders((prev) => prev.filter((item) => item.id !== folder.id));

    setDocuments((prev) =>
      prev.map((doc) =>
        doc.folderId === folder.id ? { ...doc, folderId: "" } : doc,
      ),
    );

    if (activeFolder === folder.id) {
      setActiveFolder("all");
    }

    toast.success("Folder deleted. Its documents are now uncategorized.");
  };

  const requestDeleteFolder = (folder) => {
    showDeleteConfirmation({
      title: "Delete folder?",
      description: `"${folder.name}" will be deleted. Documents inside will become uncategorized.`,
      onConfirm: () => deleteFolder(folder),
    });
  };

  const downloadDocument = (doc) => {
    if (!doc.data) {
      toast.error("This sample file has no downloadable content.");
      return;
    }

    const link = document.createElement("a");

    link.href = doc.data;
    link.download = doc.name;

    document.body.appendChild(link);
    link.click();
    link.remove();

    toast.success("Download started.");
  };

  const openPreview = (doc) => {
    setPreviewDocument(doc);
    setMenuDocument(null);
  };

  const folderCount = (folderId) =>
    documents.filter((doc) => doc.folderId === folderId).length;

  const pageTitle =
    activeFolder === "all"
      ? "All Documents"
      : activeFolder === "recent"
        ? "Recent Files"
        : getFolderName(activeFolder);

  return (
    <div className="flowzen-documents space-y-7 pb-10 text-[#F4F4FB]">
      <style>{`
        .flowzen-documents {
          color: var(--text-primary);
        }

        .flowzen-documents .doc-panel {
          background: var(--card-bg);
          border-color: var(--border-color);
        }

        .flowzen-documents .doc-surface {
          background: var(--input-bg);
          border-color: var(--border-color);
        }

        .flowzen-documents .doc-primary {
          color: var(--text-primary);
        }

        .flowzen-documents .doc-secondary {
          color: var(--text-secondary);
        }

        .flowzen-documents .doc-muted {
          color: var(--text-muted);
        }

        .flowzen-documents .doc-hover:hover {
          background: var(--card-hover);
        }

        .flowzen-documents input,
        .flowzen-documents select {
          color-scheme: inherit;
        }

        [data-theme="light"] .flowzen-documents {
          color: var(--text-primary);
        }

        [data-theme="light"] .flowzen-documents [class~="bg-[#191A30]"],
        [data-theme="light"] .flowzen-documents [class~="bg-[#1D1E35]"] {
          background-color: var(--card-bg) !important;
        }

        [data-theme="light"] .flowzen-documents [class~="bg-[#20213A]"],
        [data-theme="light"] .flowzen-documents [class~="bg-[#22243D]"],
        [data-theme="light"] .flowzen-documents [class~="bg-[#252640]"],
        [data-theme="light"] .flowzen-documents [class~="bg-[#292943]"] {
          background-color: var(--input-bg) !important;
        }

        [data-theme="light"] .flowzen-documents [class~="bg-[#151629]"] {
          background-color: var(--app-bg) !important;
        }

        [data-theme="light"] .flowzen-documents [class~="border-[#292A45]"],
        [data-theme="light"] .flowzen-documents [class~="border-[#30314E]"],
        [data-theme="light"] .flowzen-documents [class~="border-[#343451]"],
        [data-theme="light"] .flowzen-documents [class~="border-[#393957]"],
        [data-theme="light"] .flowzen-documents [class~="border-[#41415D]"],
        [data-theme="light"] .flowzen-documents [class~="border-[#454563]"] {
          border-color: var(--border-color) !important;
        }

        [data-theme="light"] .flowzen-documents [class~="text-white"],
        [data-theme="light"] .flowzen-documents [class~="text-[#F4F4FB]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#D8D9EA]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#D1D3E5]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#C4C8DE]"] {
          color: var(--text-primary) !important;
        }

        [data-theme="light"] .flowzen-documents [class~="text-[#A5AAC5]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#AEB3CD]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#B7BCD3]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#9298B5]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#9A9FBD]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#A0A5C0]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#858BA9]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#777D9C]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#8F95B2]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#9EA4C0]"],
        [data-theme="light"] .flowzen-documents [class~="text-[#9DA3BE]"] {
          color: var(--text-secondary) !important;
        }

        [data-theme="light"] .flowzen-documents input,
        [data-theme="light"] .flowzen-documents select {
          background-color: var(--input-bg) !important;
          border-color: var(--border-color) !important;
          color: var(--text-primary) !important;
        }

        [data-theme="light"] .flowzen-documents input::placeholder {
          color: var(--text-muted) !important;
        }

        [data-theme="light"] .flowzen-documents option {
          background: var(--card-bg);
          color: var(--text-primary);
        }

        [data-theme="light"] .flowzen-documents [class~="hover:bg-[#252640]"]:hover,
        [data-theme="light"] .flowzen-documents [class~="hover:bg-[#22243D]"]:hover,
        [data-theme="light"] .flowzen-documents [class~="hover:bg-[#30314E]"]:hover,
        [data-theme="light"] .flowzen-documents [class~="hover:bg-[#363653]"]:hover,
        [data-theme="light"] .flowzen-documents [class~="hover:bg-[#3A3857]"]:hover {
          background-color: var(--card-hover) !important;
        }

        [data-theme="light"] .flowzen-documents [class~="border-t"],
        [data-theme="light"] .flowzen-documents [class~="border-b"] {
          border-color: var(--border-color);
        }

        [data-theme="light"] .flowzen-documents button[class*="bg-gradient"],
        [data-theme="light"] .flowzen-documents button[class~="bg-[#7547FF]"],
        [data-theme="light"] .flowzen-documents button[class~="bg-[#855EFF]"] {
          color: #FFFFFF !important;
        }

        [data-theme="light"] .flowzen-documents [class~="bg-black/70"],
        [data-theme="light"] .flowzen-documents [class~="bg-black/80"] {
          background-color: rgba(15, 17, 35, 0.62) !important;
        }

        [data-theme="light"] .flowzen-documents [class~="border-dashed"] {
          border-color: var(--border-color) !important;
        }

        [data-theme="light"] .flowzen-documents table tbody tr:hover {
          background-color: var(--card-hover);
        }

        .flowzen-documents button:focus-visible,
        .flowzen-documents input:focus-visible,
        .flowzen-documents select:focus-visible {
          outline: 2px solid #805AFF;
          outline-offset: 2px;
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-[#9A9FBD]">
            <span>Workspace</span>
            <ChevronRight size={13} />
            <span className="text-[#B9A5FF]">Documents</span>
          </div>

          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Documents & Files
          </h1>

          <p className="mt-2 text-sm text-[#A0A5C0]">
            Keep your workspace files organized and accessible.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowFolderModal(true)}
            className="flex h-11 items-center gap-2 rounded-xl border border-[#393957] bg-[#20213A] px-4 text-xs font-bold text-[#D8D9EA] transition hover:border-[#805AFF] hover:bg-[#292744]"
          >
            <FolderPlus size={16} />
            New Folder
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[#7547FF] to-[#5936D9] px-5 text-xs font-bold text-white shadow-[0_6px_20px_rgba(117,71,255,0.25)] transition hover:brightness-110"
          >
            <Upload size={16} />
            Upload Files
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
        </div>
      </div>

      {/* Storage Warning */}
      {storageError && (
        <div className="flex items-center gap-2 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-xs text-[#FBBF24]">
          <AlertCircle size={16} />
          {storageError}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Files",
            value: documents.length,
            icon: FileText,
            color: "#A78BFA",
            detail: "Files in workspace",
          },
          {
            label: "Storage Used",
            value: formatSize(totalSize),
            icon: HardDrive,
            color: "#60A5FA",
            detail: "Browser storage estimate",
          },
          {
            label: "Images",
            value: imageCount,
            icon: FileImage,
            color: "#F59E0B",
            detail: "Image files",
          },
          {
            label: "PDF Documents",
            value: pdfCount,
            icon: FileText,
            color: "#34D399",
            detail: "PDF files",
          },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#292A45] bg-[#191A30] p-5 transition hover:border-[#48416F]"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#A5AAC5]">
                  {stat.label}
                </p>

                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${stat.color}18`,
                    color: stat.color,
                  }}
                >
                  <Icon size={19} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-extrabold text-white">
                {stat.value}
              </h2>

              <p className="mt-1 text-[10px] text-[#858BA9]">{stat.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[245px_minmax(0,1fr)]">
        {/* Sidebar */}
        <aside className="rounded-2xl border border-[#292A45] bg-[#191A30] p-4">
          <div className="mb-4 flex items-center justify-between px-1">
            <h3 className="text-[11px] font-extrabold uppercase tracking-[1.5px] text-[#A5AAC5]">
              File Library
            </h3>

            <FolderOpen size={16} className="text-[#A78BFA]" />
          </div>

          <div className="space-y-1">
            <button
              onClick={() => setActiveFolder("all")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${
                activeFolder === "all"
                  ? "bg-[#7547FF]/15 text-[#C5B5FF]"
                  : "text-[#B7BCD3] hover:bg-[#252640] hover:text-white"
              }`}
            >
              <Folder size={17} />
              <span className="flex-1">All Documents</span>
              <span className="text-[10px]">{documents.length}</span>
            </button>

            <button
              onClick={() => setActiveFolder("recent")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${
                activeFolder === "recent"
                  ? "bg-[#7547FF]/15 text-[#C5B5FF]"
                  : "text-[#B7BCD3] hover:bg-[#252640] hover:text-white"
              }`}
            >
              <Clock3 size={17} />
              <span className="flex-1">Recent Files</span>
            </button>
          </div>

          <div className="mb-3 mt-7 flex items-center justify-between px-2">
            <h3 className="text-[10px] font-extrabold uppercase tracking-[1.4px] text-[#9298B5]">
              My Folders
            </h3>

            <button
              onClick={() => setShowFolderModal(true)}
              className="rounded-md p-1 text-[#9298B5] transition hover:bg-[#30304D] hover:text-white"
              title="Create folder"
            >
              <Plus size={15} />
            </button>
          </div>

          <div className="space-y-1">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className={`group flex items-center gap-2 rounded-xl px-2 py-2 transition ${
                  activeFolder === folder.id
                    ? "bg-[#7547FF]/15"
                    : "hover:bg-[#252640]"
                }`}
              >
                <button
                  onClick={() => setActiveFolder(folder.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 py-1 text-left"
                >
                  <Folder
                    size={17}
                    style={{ color: folder.color }}
                    fill={`${folder.color}25`}
                  />

                  <span
                    className={`min-w-0 flex-1 truncate text-[11px] font-semibold ${
                      activeFolder === folder.id
                        ? "text-[#D2C6FF]"
                        : "text-[#B7BCD3]"
                    }`}
                  >
                    {folder.name}
                  </span>

                  <span className="text-[9px] text-[#858BA9]">
                    {folderCount(folder.id)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => requestDeleteFolder(folder)}
                  title="Delete folder"
                  className="rounded-md p-1 text-[#777D9C] opacity-100 transition hover:bg-[#FF6B6B]/10 hover:text-[#FF8585] sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}

            {folders.length === 0 && (
              <p className="px-3 py-3 text-[10px] text-[#858BA9]">
                No folders created yet.
              </p>
            )}
          </div>

          <div className="mt-7 rounded-xl border border-[#343451] bg-[#22243D] p-3">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold text-[#D1D3E5]">
                Browser Storage
              </span>

              <HardDrive size={15} className="text-[#A78BFA]" />
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-[#393957]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7547FF] to-[#A78BFA]"
                style={{
                  width: `${Math.min(
                    (totalSize / (50 * 1024 * 1024)) * 100,
                    100,
                  )}%`,
                }}
              />
            </div>

            <p className="mt-2 text-[9px] text-[#9298B5]">
              {formatSize(totalSize)} used · 50 MB display target
            </p>
          </div>
        </aside>

        {/* File Content */}
        <section className="min-w-0 rounded-2xl border border-[#292A45] bg-[#191A30] p-4 sm:p-5">
          <div className="mb-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  {pageTitle}
                </h2>

                <p className="mt-1 text-[10px] text-[#9298B5]">
                  {filteredDocuments.length} files found
                </p>
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-[#343451] bg-[#22243D] p-1">
                <button
                  onClick={() => setView("grid")}
                  className={`rounded-lg p-2 transition ${
                    view === "grid"
                      ? "bg-[#7547FF] text-white"
                      : "text-[#9EA4C0] hover:text-white"
                  }`}
                  title="Grid view"
                >
                  <Grid2X2 size={16} />
                </button>

                <button
                  onClick={() => setView("list")}
                  className={`rounded-lg p-2 transition ${
                    view === "list"
                      ? "bg-[#7547FF] text-white"
                      : "text-[#9EA4C0] hover:text-white"
                  }`}
                  title="List view"
                >
                  <List size={16} />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#858BA9]"
                />

                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search documents or projects..."
                  className="h-11 w-full rounded-xl border border-[#343451] bg-[#22243D] pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-[#777D9C] focus:border-[#805AFF]"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <div className="relative">
                  <SlidersHorizontal
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9DA3BE]"
                  />

                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="h-11 appearance-none rounded-xl border border-[#343451] bg-[#22243D] pl-9 pr-8 text-[11px] font-semibold text-[#D1D3E5] outline-none focus:border-[#805AFF]"
                  >
                    <option value="all">All Types</option>
                    <option value="pdf">PDF</option>
                    <option value="image">Images</option>
                    <option value="spreadsheet">Spreadsheets</option>
                    <option value="archive">Archives</option>
                    <option value="file">Other Files</option>
                  </select>
                </div>

                <div className="relative">
                  <ArrowUpDown
                    size={14}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9DA3BE]"
                  />

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="h-11 appearance-none rounded-xl border border-[#343451] bg-[#22243D] pl-9 pr-8 text-[11px] font-semibold text-[#D1D3E5] outline-none focus:border-[#805AFF]"
                  >
                    <option value="newest">Newest</option>
                    <option value="name">Name</option>
                    <option value="size">Largest</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {filteredDocuments.length > 0 ? (
            view === "grid" ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {filteredDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className={`group relative min-w-0 rounded-2xl border border-[#30314E] bg-[#20213A] p-4 transition hover:-translate-y-1 hover:border-[#6550A5] hover:bg-[#252640] ${
                      menuDocument === doc.id ? "z-40" : "z-0"
                    }`}
                  >
                    <div className="mb-4 flex items-start justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${getFileColor(doc.type)}`}
                      >
                        {getFileIcon(doc.type, 22)}
                      </div>

                      <div className="relative z-50">
                        <button
                          type="button"
                          onClick={() =>
                            setMenuDocument(
                              menuDocument === doc.id ? null : doc.id,
                            )
                          }
                          className="rounded-lg p-2 text-[#8F95B2] transition hover:bg-[#363653] hover:text-white"
                          aria-label="Document actions"
                        >
                          <MoreHorizontal size={18} />
                        </button>

                        {menuDocument === doc.id && (
                          <div className="absolute right-0 top-10 z-[80] w-44 overflow-hidden rounded-xl border border-[#454563] bg-[#292943] p-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.45)]">
                            <button
                              type="button"
                              onClick={() => openPreview(doc)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] text-[#D1D3E5] transition hover:bg-[#3A3857] hover:text-white"
                            >
                              <Eye size={14} />
                              Preview
                            </button>

                            <button
                              type="button"
                              onClick={() => downloadDocument(doc)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] text-[#D1D3E5] transition hover:bg-[#3A3857] hover:text-white"
                            >
                              <Download size={14} />
                              Download
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(doc)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] text-[#D1D3E5] transition hover:bg-[#3A3857] hover:text-white"
                            >
                              <Pencil size={14} />
                              Edit Details
                            </button>

                            <div className="my-1 border-t border-[#454563]" />

                            <button
                              type="button"
                              onClick={() => requestDeleteDocument(doc)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[11px] font-semibold text-[#FF8585] transition hover:bg-[#FF6B6B]/10"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openPreview(doc)}
                      className="block w-full min-w-0 text-left"
                    >
                      <h3 className="truncate text-[12px] font-bold text-white transition group-hover:text-[#C7B6FF]">
                        {doc.name}
                      </h3>
                    </button>

                    <p className="mt-2 flex items-center gap-2 text-[10px] text-[#9298B5]">
                      <span>{formatSize(doc.size)}</span>
                      <span className="h-1 w-1 rounded-full bg-[#777D9C]" />
                      <span>{getRelativeDate(doc.uploadedAt)}</span>
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#343451] pt-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <Folder size={13} className="shrink-0 text-[#A78BFA]" />

                        <span className="truncate text-[9px] text-[#AEB3CD]">
                          {getFolderName(doc.folderId)}
                        </span>
                      </div>

                      {doc.project && (
                        <span
                          title={doc.project}
                          className="max-w-[45%] truncate rounded-md bg-[#7547FF]/10 px-2 py-1 text-[9px] font-semibold text-[#BCA9FF]"
                        >
                          {doc.project}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead>
                    <tr className="border-b border-[#343451] text-[10px] uppercase tracking-wider text-[#858BA9]">
                      <th className="px-3 py-4 font-bold">Name</th>
                      <th className="px-3 py-4 font-bold">Folder</th>
                      <th className="px-3 py-4 font-bold">Size</th>
                      <th className="px-3 py-4 font-bold">Date</th>
                      <th className="px-3 py-4 text-right font-bold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDocuments.map((doc) => (
                      <tr
                        key={doc.id}
                        className="border-b border-[#292A45] transition hover:bg-[#22243D]"
                      >
                        <td className="px-3 py-4">
                          <button
                            type="button"
                            onClick={() => openPreview(doc)}
                            className="flex items-center gap-3 text-left"
                          >
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${getFileColor(doc.type)}`}
                            >
                              {getFileIcon(doc.type, 18)}
                            </div>

                            <span className="max-w-[230px] truncate text-xs font-semibold text-white">
                              {doc.name}
                            </span>
                          </button>
                        </td>

                        <td className="px-3 py-4 text-[11px] text-[#A5AAC5]">
                          {getFolderName(doc.folderId)}
                        </td>

                        <td className="px-3 py-4 text-[11px] text-[#A5AAC5]">
                          {formatSize(doc.size)}
                        </td>

                        <td className="px-3 py-4 text-[11px] text-[#A5AAC5]">
                          {getRelativeDate(doc.uploadedAt)}
                        </td>

                        <td className="px-3 py-4">
                          <div className="flex justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openPreview(doc)}
                              className="rounded-lg p-2 text-[#A5AAC5] hover:bg-[#363653] hover:text-white"
                              title="Preview"
                            >
                              <Eye size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => downloadDocument(doc)}
                              className="rounded-lg p-2 text-[#A5AAC5] hover:bg-[#363653] hover:text-white"
                              title="Download"
                            >
                              <Download size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditModal(doc)}
                              className="rounded-lg p-2 text-[#A5AAC5] hover:bg-[#363653] hover:text-white"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>

                            <button
                              type="button"
                              onClick={() => requestDeleteDocument(doc)}
                              className="rounded-lg p-2 text-[#FF8585] hover:bg-[#FF6B6B]/10"
                              title="Delete"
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
            )
          ) : (
            <div className="flex min-h-[310px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#41415D] bg-[#20213A]/40 px-5 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#7547FF]/10 text-[#A78BFA]">
                <FolderOpen size={30} />
              </div>

              <h3 className="text-sm font-bold text-white">
                No documents found
              </h3>

              <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-[#9298B5]">
                Try changing your search or upload a new file to get started.
              </p>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 flex h-10 items-center gap-2 rounded-xl bg-[#7547FF] px-4 text-[11px] font-bold text-white transition hover:bg-[#855EFF]"
              >
                <Upload size={15} />
                Upload a File
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={createFolder}
            className="w-full max-w-md rounded-2xl border border-[#41415D] bg-[#1D1E35] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  Create Folder
                </h3>

                <p className="mt-1 text-[11px] text-[#9298B5]">
                  Organize your workspace documents.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="rounded-lg p-2 text-[#A5AAC5] hover:bg-[#30314E] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <label className="mb-2 block text-[11px] font-bold text-[#C4C8DE]">
              Folder Name
            </label>

            <input
              autoFocus
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g. Marketing Assets"
              className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none focus:border-[#805AFF]"
              required
            />

            <label className="mb-3 mt-5 block text-[11px] font-bold text-[#C4C8DE]">
              Folder Color
            </label>

            <div className="flex gap-3">
              {[
                "#A78BFA",
                "#60A5FA",
                "#34D399",
                "#FBBF24",
                "#F87171",
                "#F472B6",
              ].map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFolderColor(color)}
                  className={`h-7 w-7 rounded-full transition ${
                    folderColor === color
                      ? "ring-2 ring-white ring-offset-2 ring-offset-[#1D1E35]"
                      : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="h-10 rounded-xl border border-[#393957] px-4 text-xs font-bold text-[#C4C8DE] hover:bg-[#30314E]"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="h-10 rounded-xl bg-[#7547FF] px-5 text-xs font-bold text-white hover:bg-[#855EFF]"
              >
                Create Folder
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Document Modal */}
      {editingDocument && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveDocumentChanges}
            className="w-full max-w-md rounded-2xl border border-[#41415D] bg-[#1D1E35] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-white">
                Edit Document
              </h3>

              <button
                type="button"
                onClick={() => setEditingDocument(null)}
                className="rounded-lg p-2 text-[#A5AAC5] hover:bg-[#30314E] hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <label className="mb-2 block text-[11px] font-bold text-[#C4C8DE]">
              File Name
            </label>

            <input
              value={documentName}
              onChange={(e) => setDocumentName(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none focus:border-[#805AFF]"
              required
            />

            <label className="mb-2 mt-5 block text-[11px] font-bold text-[#C4C8DE]">
              Folder
            </label>

            <select
              value={documentFolder}
              onChange={(e) => setDocumentFolder(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none focus:border-[#805AFF]"
            >
              <option value="">Uncategorized</option>

              {folders.map((folder) => (
                <option key={folder.id} value={folder.id}>
                  {folder.name}
                </option>
              ))}
            </select>

            <label className="mb-2 mt-5 block text-[11px] font-bold text-[#C4C8DE]">
              Associated Project
            </label>

            <select
              value={documentProject}
              onChange={(e) => setDocumentProject(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#393957] bg-[#252640] px-3 text-xs text-white outline-none focus:border-[#805AFF]"
            >
              <option value="">No project</option>

              {projects.map((project) => (
                <option key={project.id} value={project.name}>
                  {project.name}
                </option>
              ))}
            </select>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingDocument(null)}
                className="h-10 rounded-xl border border-[#393957] px-4 text-xs font-bold text-[#C4C8DE] hover:bg-[#30314E]"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="h-10 rounded-xl bg-[#7547FF] px-5 text-xs font-bold text-white hover:bg-[#855EFF]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Preview Modal */}
      {previewDocument && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#41415D] bg-[#1D1E35] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-[#343451] p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${getFileColor(previewDocument.type)}`}
                >
                  {getFileIcon(previewDocument.type, 19)}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-white">
                    {previewDocument.name}
                  </h3>

                  <p className="mt-1 text-[10px] text-[#9298B5]">
                    {formatSize(previewDocument.size)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadDocument(previewDocument)}
                  className="rounded-lg p-2 text-[#A5AAC5] hover:bg-[#30314E] hover:text-white"
                  title="Download"
                >
                  <Download size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewDocument(null)}
                  className="rounded-lg p-2 text-[#A5AAC5] hover:bg-[#30314E] hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex min-h-[300px] flex-1 items-center justify-center overflow-auto bg-[#151629] p-5">
              {previewDocument.data && previewDocument.type === "image" ? (
                <img
                  src={previewDocument.data}
                  alt={previewDocument.name}
                  className="max-h-[60vh] max-w-full rounded-lg object-contain"
                />
              ) : previewDocument.data && previewDocument.type === "pdf" ? (
                <iframe
                  src={previewDocument.data}
                  title={previewDocument.name}
                  className="h-[60vh] w-full rounded-lg bg-white"
                />
              ) : (
                <div className="max-w-sm text-center">
                  <div
                    className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl ${getFileColor(previewDocument.type)}`}
                  >
                    {getFileIcon(previewDocument.type, 36)}
                  </div>

                  <h4 className="text-sm font-bold text-white">
                    Preview not available
                  </h4>

                  <p className="mt-2 text-[11px] leading-relaxed text-[#9298B5]">
                    {previewDocument.data
                      ? "This file format cannot be previewed here. You can download the original file."
                      : "This is a sample document. Upload a real file to preview its contents."}
                  </p>

                  {previewDocument.data && (
                    <button
                      type="button"
                      onClick={() => downloadDocument(previewDocument)}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7547FF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#855EFF]"
                    >
                      <Download size={15} />
                      Download File
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#343451] px-5 py-3">
              <div className="flex min-w-0 items-center gap-2 text-[10px] text-[#9298B5]">
                <Folder size={13} />

                <span className="truncate">
                  {getFolderName(previewDocument.folderId)}
                </span>

                {previewDocument.project && (
                  <>
                    <span>·</span>
                    <BriefcaseBusiness size={12} />
                    <span className="truncate">{previewDocument.project}</span>
                  </>
                )}
              </div>

              <span className="shrink-0 text-[10px] text-[#858BA9]">
                {getRelativeDate(previewDocument.uploadedAt)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Documents;
