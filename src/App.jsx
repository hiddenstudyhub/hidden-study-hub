import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './services/firebase';
import {
  signInWithGoogle,
  signInStudent,
  signOutGoogle,
  findRootFolder,
  listFolderContents,
} from './services/googleDrive';
import {
  Home,
  BookOpen,
  Code2,
  ClipboardList,
  FileQuestion,
  Library,
  Folder,
  FolderOpen,
  FolderPlus,
  Upload,
  Search,
  Sun,
  Moon,
  FileText,
  FileCode2,
  File,
  Trash2,
  Edit3,
  Download,
  Eye,
  X,
  ChevronRight,
  ChevronLeft,
  Menu,
  Cloud,
  CloudOff,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  Terminal,
  Cpu,
  Coffee,
  Copy,
  Check,
  ShieldCheck,
  Info,
  Clock,
  LayoutGrid,
  List,
  MessageSquare,
} from 'lucide-react';

/* ============================================================================
 * 0. CENTRALIZED GOOGLE MATERIAL MINIMAL THEME TOKENS
 * ============================================================================ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

:root {
  --background: #F8FAFD;
  --surface: #FFFFFF;
  --surface-secondary: #F1F3F4;
  --text-primary: #1F1F1F;
  --text-secondary: #5F6368;
  --primary: #0B57D0;
  --primary-hover: #0842A0;
  --primary-container: #C2E7FF;
  --border: #DADCE0;
  --success: #188038;
  --warning: #B06000;
  --danger: #D93025;
  --sidebar: #F8FAFD;
  --active-navigation: #C2E7FF;
  --shadow: 0 1px 2px rgba(60, 64, 67, 0.12);

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;

  --radius-sm: 6px;
  --radius-btn: 8px;
  --radius-card: 10px;
  --radius-modal: 12px;

  --overlay: rgba(31, 31, 31, 0.45);
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

[data-theme="dark"] {
  --background: #202124;
  --surface: #292A2D;
  --surface-secondary: #303134;
  --text-primary: #E8EAED;
  --text-secondary: #BDC1C6;
  --primary: #A8C7FA;
  --primary-hover: #D3E3FD;
  --primary-container: #304A68;
  --border: #3C4043;
  --success: #81C995;
  --warning: #FDD663;
  --danger: #F28B82;
  --sidebar: #202124;
  --active-navigation: #304A68;
  --shadow: none;

  --overlay: rgba(0, 0, 0, 0.65);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: var(--font-sans);
  background-color: var(--background);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
}

.app-shell {
  font-family: var(--font-sans);
  background-color: var(--background);
  color: var(--text-primary);
  min-height: 100vh;
  font-size: 14px;
  line-height: 1.5;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.page-title {
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.25;
  color: var(--text-primary);
  margin: 0;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.3;
  color: var(--text-primary);
  margin: 0;
}

.card-title {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--text-primary);
  margin: 0;
}

.meta-text {
  font-size: 12px;
  color: var(--text-secondary);
}

.m-card {
  background-color: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-card);
  box-shadow: var(--shadow);
  color: var(--text-primary);
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.m-card-interactive {
  cursor: pointer;
}

.m-card-interactive:hover {
  border-color: var(--primary);
}

.m-sidebar {
  background-color: var(--sidebar);
  border-right: 1px solid var(--border);
}

.m-navbar {
  background-color: var(--surface);
  border-bottom: 1px solid var(--border);
}

.m-input {
  background-color: var(--surface-secondary);
  border: 1px solid transparent;
  color: var(--text-primary);
  border-radius: var(--radius-btn);
  font-size: 14px;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.m-input::placeholder {
  color: var(--text-secondary);
}

.m-input:focus {
  background-color: var(--surface);
  border-color: var(--primary);
  outline: none;
}

.m-input-bordered {
  background-color: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-primary);
  border-radius: var(--radius-sm);
  font-size: 14px;
}

.m-input-bordered:focus {
  border-color: var(--primary);
  outline: none;
}

.m-btn-primary {
  background-color: var(--primary);
  color: #FFFFFF;
  border: 1px solid transparent;
  border-radius: var(--radius-btn);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

[data-theme="dark"] .m-btn-primary {
  color: #202124;
}

.m-btn-primary:hover {
  background-color: var(--primary-hover);
}

.m-btn-secondary {
  background-color: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border);
  border-radius: var(--radius-btn);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.m-btn-secondary:hover {
  background-color: var(--surface-secondary);
}

.m-btn-danger {
  background-color: var(--danger);
  color: #FFFFFF;
  border: 1px solid transparent;
  border-radius: var(--radius-btn);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

[data-theme="dark"] .m-btn-danger {
  color: #202124;
}

.m-btn-danger:hover {
  opacity: 0.9;
}

.m-icon-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.m-icon-btn:hover {
  background-color: var(--surface-secondary);
  color: var(--text-primary);
}

.m-nav-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 9999px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  text-align: left;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.m-nav-item:hover {
  background-color: var(--surface-secondary);
}

.m-nav-item-active {
  background-color: var(--active-navigation);
  color: var(--primary);
}

.m-nav-item-active:hover {
  background-color: var(--active-navigation);
}

.m-table-row {
  border-bottom: 1px solid var(--border);
  transition: background-color 0.12s ease;
}

.m-table-row:last-child {
  border-bottom: none;
}

.m-table-row:hover {
  background-color: var(--surface-secondary);
}

.m-modal {
  background-color: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-modal);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  color: var(--text-primary);
}

.m-chip {
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  padding: 5px 12px;
  border: 1px solid var(--border);
  background-color: var(--surface);
  color: var(--text-secondary);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.m-chip:hover {
  background-color: var(--surface-secondary);
  color: var(--text-primary);
}

.m-chip-active {
  background-color: var(--primary-container);
  color: var(--primary);
  border-color: transparent;
}

.m-chip-active:hover {
  background-color: var(--primary-container);
  color: var(--primary);
}
`;

/* ============================================================================
 * 1. NAVIGATION & FOLDER STRUCTURE CONFIGURATION
 * ============================================================================ */

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'sppu-materials', label: 'SPPU Materials', icon: BookOpen },
  { id: 'programming', label: 'Programming', icon: Code2 },
  { id: 'assignments', label: 'Assignments', icon: ClipboardList },
  { id: 'question-papers', label: 'Question Papers', icon: FileQuestion },
  { id: 'resources', label: 'Resources', icon: Library },
];

const PROGRAMMING_SUBJECTS = [
  {
    id: 'c-programming',
    driveFolderName: 'C PROGRAMMING',
    name: 'C Programming',
    description: 'Procedural programming, pointers, memory management, and lab programs.',
    iconType: 'c',
  },
  {
    id: 'cpp',
    driveFolderName: 'C++',
    name: 'C++',
    description: 'Object-oriented design, STL containers, templates, and DSA practice.',
    iconType: 'cpp',
  },
  {
    id: 'java',
    driveFolderName: 'JAVA',
    name: 'Java',
    description: 'JVM fundamentals, OOP principles, collections, and multithreading.',
    iconType: 'java',
  },
  {
    id: 'python',
    driveFolderName: 'PYTHON',
    name: 'Python',
    description: 'Scripting, data structures, automation, and problem solving.',
    iconType: 'python',
  },
];

const SECTION_FOLDERS = {
  'sppu-materials': {
    id: 'sppu-materials',
    driveFolderName: 'SPPU MATERIALS',
    name: 'SPPU Materials',
    description: 'Syllabus PDFs, unit notes, and reference handouts.',
  },
  assignments: {
    id: 'assignments',
    driveFolderName: 'ASSIGNMENTS',
    name: 'Assignments',
    description: 'Lab submissions, problem statements, and practice sheets.',
  },
  'question-papers': {
    id: 'question-papers',
    driveFolderName: 'QUESTION PAPERS',
    name: 'Question Papers',
    description: 'Previous semester exam papers and model question banks.',
  },
  resources: {
    id: 'resources',
    driveFolderName: 'RESOURCES',
    name: 'Resources',
    description: 'Cheat sheets, e-books, and curated study guides.',
  },
};

const ADMIN_EMAIL = 'punammaske045@gmail.com';

/* ============================================================================
 * 2. GOOGLE DRIVE SERVICE MODULE (OAuth 2.0 + Drive API v3 Ready)
 * ============================================================================ */

const googleDriveService = {
  getConfigTemplate() {
    return `# .env (Frontend - Public variables only, NEVER put Client Secret here!)
VITE_GOOGLE_CLIENT_ID="YOUR_OAUTH_2_CLIENT_ID.apps.googleusercontent.com"
VITE_GOOGLE_API_KEY="YOUR_GOOGLE_DRIVE_API_KEY"
VITE_DRIVE_ROOT_FOLDER_ID="YOUR_VISION_ACADEMY_FOLDER_ID"
VITE_DRIVE_ROOT_FOLDER_NAME="VISION ACADEMY"`;
  },
};

/* ============================================================================
 * 3. HELPER UTILITIES
 * ============================================================================ */

const CODE_EXTENSIONS = new Set([
  'c', 'h', 'cpp', 'cc', 'cxx', 'hpp', 'java', 'py', 'txt', 'md', 'json', 'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'sql', 'sh',
]);

function getExtension(filename = '') {
  const parts = filename.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

function classifyFileCategory(item) {
  if (item.kind === 'folder') return 'folder';
  const ext = getExtension(item.name);
  if (ext === 'pdf' || item.mimeType === 'application/pdf') return 'pdf';
  if (CODE_EXTENSIONS.has(ext) || item.mimeType?.startsWith('text/')) return 'code';
  return 'other';
}

function formatBytes(bytes = 0) {
  if (!bytes) return '—';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function formatDate(isoString) {
  try {
    return new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function SubjectIcon({ type, className = 'w-5 h-5' }) {
  switch (type) {
    case 'c':
      return <Terminal className={className} />;
    case 'cpp':
      return <Cpu className={className} />;
    case 'java':
      return <Coffee className={className} />;
    case 'python':
      return <Code2 className={className} />;
    default:
      return <Folder className={className} />;
  }
}

/* ============================================================================
 * 4. COMPONENT: Sidebar
 * ============================================================================ */

function Sidebar({
  activeView,
  onNavigate,
  isCollapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenDriveModal,
  isDriveConnected,
}) {
  const isNavActive = (navId) => {
    if (navId === 'programming') {
      return activeView === 'programming' || PROGRAMMING_SUBJECTS.some((s) => s.id === activeView);
    }
    return activeView === navId;
  };

  const renderContent = () => (
    <div className="flex flex-col h-full">
      <div
        className="h-16 px-4 flex items-center justify-between shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <button
          onClick={() => {
            onNavigate('home');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 min-w-0 bg-transparent border-0 cursor-pointer p-0 text-left"
        >
          <div
            className="w-8 h-8 flex items-center justify-center shrink-0 rounded-lg font-semibold text-sm"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--surface)' }}
          >
            H
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <div
                className="text-sm font-semibold tracking-tight truncate"
                style={{ color: 'var(--text-primary)' }}
              >
                HIDDEN STUDY HUB
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                Your Knowledge. Your Future.
              </div>
            </div>
          )}
        </button>

        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1.5 m-icon-btn"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 m-icon-btn"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                onCloseMobile();
              }}
              className={`m-nav-item ${active ? 'm-nav-item-active' : ''}`}
              title={item.label}
              style={{ justifyContent: isCollapsed ? 'center' : 'flex-start' }}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      <div className="p-3 shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
        <button
          onClick={() => {
            onOpenDriveModal();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 p-2.5 rounded-lg m-btn-secondary text-left"
          style={{ justifyContent: isCollapsed ? 'center' : 'flex-start' }}
          title="Google Drive Integration Status"
        >
          {isDriveConnected ? (
            <Cloud className="w-4 h-4 shrink-0" style={{ color: 'var(--success)' }} />
          ) : (
            <CloudOff className="w-4 h-4 shrink-0" style={{ color: 'var(--warning)' }} />
          )}
          {!isCollapsed && (
            <div className="min-w-0">
              <div className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                {isDriveConnected ? 'Drive Connected' : 'Local Mode'}
              </div>
              <div className="text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                {isDriveConnected ? 'VISION ACADEMY' : 'Connect Google Drive'}
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col shrink-0 m-sidebar transition-all duration-150 ${
          isCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        {renderContent()}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0"
            style={{ backgroundColor: 'var(--overlay)' }}
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[82vw] h-full m-sidebar shadow-xl">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
}

/* ============================================================================
 * 5. COMPONENT: Navbar
 * ============================================================================ */

function Navbar({
  globalSearch,
  onGlobalSearchChange,
  isDark,
  onToggleTheme,
  onOpenMobileMenu,
  onOpenDriveModal,
  onOpenFeedback,
  isDriveConnected,
}) {
  return (
    <header className="h-16 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30 m-navbar">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 m-icon-btn"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative flex-1 max-w-lg">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            placeholder="Search materials, folders, or code..."
            className="m-input w-full pl-9 pr-8 py-2"
            style={{ borderRadius: '9999px' }}
          />
          {globalSearch && (
            <button
              onClick={() => onGlobalSearchChange('')}
              aria-label="Clear search"
              className="m-icon-btn absolute right-2 top-1/2 -translate-y-1/2 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenFeedback}
          className="m-btn-secondary inline-flex items-center gap-2 px-3 py-1.5 text-sm"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="hidden sm:inline">Feedback</span>
        </button>

        <button
          onClick={onToggleTheme}
          className="p-2 m-icon-btn"
          title={isDark ? 'Switch to Light theme' : 'Switch to Dark theme'}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <button
          onClick={onOpenDriveModal}
          className="m-btn-secondary hidden sm:inline-flex items-center gap-2 px-3 py-1.5 text-sm"
        >
          <Cloud
            className="w-4 h-4"
            style={{ color: isDriveConnected ? 'var(--success)' : 'var(--primary)' }}
          />
          <span>{isDriveConnected ? 'Drive Connected' : 'Drive Setup'}</span>
        </button>
      </div>
    </header>
  );
}

/* ============================================================================
 * 6. COMPONENT: SubjectCard
 * ============================================================================ */

function SubjectCard({ subject, fileCount, onOpen }) {
  return (
    <div
      onClick={() => onOpen(subject.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(subject.id);
        }
      }}
      className="m-card m-card-interactive p-5 flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div
            className="w-10 h-10 flex items-center justify-center rounded-lg shrink-0"
            style={{
              backgroundColor: 'var(--primary-container)',
              color: 'var(--primary)',
            }}
          >
            <SubjectIcon type={subject.iconType} className="w-5 h-5" />
          </div>
          <span className="meta-text font-medium">
            {fileCount} {fileCount === 1 ? 'material' : 'materials'}
          </span>
        </div>

        <div>
          <h3 className="card-title">{subject.name}</h3>
          <p className="meta-text mt-1 leading-relaxed">{subject.description}</p>
        </div>
      </div>

      <div
        className="flex items-center gap-1 text-sm font-medium pt-2"
        style={{ color: 'var(--primary)', borderTop: '1px solid var(--border)' }}
      >
        <span>View materials</span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. COMPONENT: PdfViewer Modal
 * ============================================================================ */

function PdfViewer({ item, onClose, onDownload }) {
  const [textContent, setTextContent] = useState('');
  const [loadingText, setLoadingText] = useState(false);
  const category = item ? classifyFileCategory(item) : null;

  useEffect(() => {
    if (!item || category !== 'code' || !item.url || item.fromDrive) {
      setTextContent('');
      return;
    }
    let cancelled = false;
    setLoadingText(true);
    fetch(item.url)
      .then((res) => res.text())
      .then((txt) => {
        if (!cancelled) {
          setTextContent(txt);
          setLoadingText(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTextContent('Unable to read file preview.');
          setLoadingText(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [item, category]);

  if (!item) return null;

  const previewUrl = item.fromDrive
    ? `https://drive.google.com/file/d/${item.id}/preview`
    : item.url;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--overlay)' }}
    >
      <div className="m-modal w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
        <div
          className="px-5 py-3 flex items-center justify-between gap-4 shrink-0"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {category === 'pdf' ? (
              <FileText className="w-5 h-5 shrink-0" style={{ color: 'var(--danger)' }} />
            ) : (
              <FileCode2 className="w-5 h-5 shrink-0" style={{ color: 'var(--primary)' }} />
            )}
            <div className="min-w-0">
              <div className="card-title truncate">{item.name}</div>
              <div className="meta-text">
                {formatBytes(item.size)} · {formatDate(item.createdAt)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onDownload(item)}
              className="m-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button onClick={onClose} className="m-icon-btn p-1.5" aria-label="Close preview">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto" style={{ backgroundColor: 'var(--background)' }}>
          {item.fromDrive || category === 'pdf' ? (
            <iframe
              src={previewUrl}
              title={item.name}
              className="w-full h-full border-0 bg-white"
              allow="autoplay"
            />
          ) : category === 'code' ? (
            loadingText ? (
              <div className="h-full flex items-center justify-center meta-text">
                Loading file preview...
              </div>
            ) : (
              <pre
                className="p-6 text-xs sm:text-sm font-mono whitespace-pre-wrap break-words leading-relaxed m-0"
                style={{ color: 'var(--text-primary)' }}
              >
                {textContent}
              </pre>
            )
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center">
              <File className="w-10 h-10 mb-3" style={{ color: 'var(--text-secondary)' }} />
              <div className="card-title mb-1">Preview not available</div>
              <p className="meta-text mb-4">Download this file to view it on your device.</p>
              <button onClick={() => onDownload(item)} className="m-btn-primary px-4 py-2">
                Download {item.name}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 8. COMPONENT: DriveConnectModal
 * ============================================================================ */

function DriveConnectModal({
  open,
  onClose,
  isDriveConnected,
  driveError,
  onConnectDrive,
  onDisconnectDrive,
}) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const envTemplate = googleDriveService.getConfigTemplate();

  const handleCopy = () => {
    navigator.clipboard?.writeText(envTemplate);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--overlay)' }}
    >
      <div className="m-modal w-full max-w-2xl overflow-hidden">
        <div
          className="px-6 py-4 flex items-center justify-between"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div>
            <h2 className="section-title">Google Drive Integration</h2>
            <p className="meta-text mt-0.5">
              Status: {isDriveConnected ? 'Connected to Google Drive' : 'Local Mode · Ready for OAuth 2.0 setup'}
            </p>
          </div>
          <button onClick={onClose} className="m-icon-btn p-1.5" aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto text-sm">
          {driveError && (
            <div
              className="p-3 rounded-lg text-xs"
              style={{
                backgroundColor: 'var(--surface-secondary)',
                border: '1px solid var(--danger)',
                color: 'var(--danger)',
              }}
            >
              {driveError}
            </div>
          )}

          <div
            className="p-3.5 rounded-lg flex gap-3"
            style={{
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border)',
            }}
          >
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--warning)' }} />
            <div className="text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
              <strong>Security reminder:</strong> Never expose OAuth Client Secrets or Service Account keys in
              frontend code. Use Google Identity Services (GIS) with OAuth 2.0.
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="card-title">Setup steps</h3>
            <ol
              className="space-y-1.5 list-decimal list-inside text-xs leading-relaxed pl-0"
              style={{ color: 'var(--text-secondary)' }}
            >
              <li>Create or select a project in Google Cloud Console.</li>
              <li>Enable the Google Drive API under APIs &amp; Services.</li>
              <li>Configure the OAuth consent screen and add your email as a test user.</li>
              <li>Create an OAuth 2.0 Client ID (Web application) with your site origin.</li>
              <li>Add these public variables to your local <code>.env</code> file:</li>
            </ol>
          </div>

          <div className="relative">
            <pre
              className="p-4 rounded-lg text-xs font-mono overflow-x-auto m-0"
              style={{
                backgroundColor: 'var(--surface-secondary)',
                border: '1px solid var(--border)',
                color: 'var(--text-primary)',
              }}
            >
              {envTemplate}
            </pre>
            <button
              onClick={handleCopy}
              className="m-btn-secondary absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--success)' }} /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="meta-text flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--primary)' }} />
            <span>
              Public study materials load automatically using your restricted Google Drive API key. Sign in only for admin Drive actions.
            </span>
          </div>
        </div>

        <div
          className="px-6 py-3 flex items-center justify-end gap-2"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <button onClick={onClose} className="m-btn-secondary px-4 py-2">
            Close
          </button>
          {isDriveConnected ? (
            <button onClick={onDisconnectDrive} className="m-btn-danger px-4 py-2">
              Disconnect
            </button>
          ) : (
            <button onClick={onConnectDrive} className="m-btn-primary px-4 py-2">
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. COMPONENT: ActionModal (Create Folder / Rename / Delete)
 * ============================================================================ */

function ActionModal({ modal, onClose, onConfirm }) {
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    setInputValue(modal?.initialValue ?? '');
  }, [modal]);

  if (!modal) return null;
  const isDelete = modal.type === 'delete';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isDelete && !inputValue.trim()) return;
    onConfirm(isDelete ? true : inputValue.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--overlay)' }}
    >
      <form onSubmit={handleSubmit} className="m-modal w-full max-w-md overflow-hidden">
        <div
          className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="flex items-center gap-2">
            {isDelete && <AlertTriangle className="w-5 h-5" style={{ color: 'var(--danger)' }} />}
            <h3 className="card-title font-semibold">{modal.title}</h3>
          </div>
          <button type="button" onClick={onClose} className="m-icon-btn p-1" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {isDelete ? (
            <p className="text-sm m-0 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {modal.description}
            </p>
          ) : (
            <div className="space-y-2">
              <label className="meta-text font-medium block">{modal.label}</label>
              <input
                type="text"
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={modal.placeholder}
                className="m-input-bordered w-full px-3 py-2"
              />
            </div>
          )}
        </div>

        <div
          className="px-5 py-3 flex items-center justify-end gap-2"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <button type="button" onClick={onClose} className="m-btn-secondary px-4 py-1.5">
            Cancel
          </button>
          <button
            type="submit"
            className={`px-4 py-1.5 ${isDelete ? 'm-btn-danger' : 'm-btn-primary'}`}
          >
            {modal.confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
 * 9b. COMPONENT: FeedbackModal (Student Feedback & Requests -> Firestore)
 * ============================================================================ */

function FeedbackModal({ open, onClose, studentUser, onSignIn, onSubmit }) {
  const [topic, setTopic] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        topic: topic.trim() || 'General',
        comment: comment.trim(),
      });
      setTopic('');
      setComment('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--overlay)' }}
    >
      <div className="m-modal w-full max-w-md overflow-hidden">
        <div
          className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <h3 className="card-title font-semibold">Student Feedback</h3>
          <button type="button" onClick={onClose} className="m-icon-btn p-1" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!studentUser ? (
            <div className="text-center space-y-3 py-2">
              <p className="text-sm m-0" style={{ color: 'var(--text-secondary)' }}>
                Sign in with your Google account to request materials or report an issue with a file.
              </p>
              <button onClick={onSignIn} className="m-btn-primary px-4 py-2">
                Sign in with Google
              </button>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-3">
              <div className="meta-text">
                Signed in as <strong>{studentUser.name}</strong> ({studentUser.email})
              </div>
              <div className="space-y-1">
                <label className="meta-text font-medium block">File or Topic Name (optional)</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., C Programming - Loops Notes"
                  className="m-input-bordered w-full px-3 py-2"
                />
              </div>
              <div className="space-y-1">
                <label className="meta-text font-medium block">Feedback / Request</label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What content do you need, or what needs fixing?"
                  className="m-input-bordered w-full px-3 py-2"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="m-btn-secondary px-4 py-1.5">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="m-btn-primary px-4 py-1.5">
                  {submitting ? 'Sending...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 10. PAGE: Home
 * ============================================================================ */

function HomePage({ recentItems, onNavigate, onPreviewItem }) {
  const quickSections = [
    {
      id: 'sppu-materials',
      title: 'SPPU Study Materials',
      description: 'Syllabus PDFs, unit notes, and university reference handouts.',
      icon: BookOpen,
    },
    {
      id: 'programming',
      title: 'Programming Practice',
      description: 'C, C++, Java, and Python notes, lab programs, and source files.',
      icon: Code2,
    },
    {
      id: 'assignments',
      title: 'Assignments',
      description: 'Problem statements, lab submissions, and practice exercises.',
      icon: ClipboardList,
    },
    {
      id: 'question-papers',
      title: 'Previous Question Papers',
      description: 'Past exam papers and revision question banks.',
      icon: FileQuestion,
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-1">
        <h1 className="page-title">Welcome to Hidden Study Hub</h1>
        <p className="text-sm m-0" style={{ color: 'var(--text-secondary)' }}>
          Your Knowledge. Your Future.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="section-title">Study Sections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickSections.map((sec) => {
            const Icon = sec.icon;
            return (
              <div
                key={sec.id}
                onClick={() => onNavigate(sec.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigate(sec.id);
                  }
                }}
                className="m-card m-card-interactive p-5 flex items-start gap-4"
              >
                <div
                  className="w-10 h-10 flex items-center justify-center rounded-lg shrink-0"
                  style={{
                    backgroundColor: 'var(--primary-container)',
                    color: 'var(--primary)',
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="card-title">{sec.title}</h3>
                  <p className="meta-text mt-1 leading-relaxed">{sec.description}</p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--text-secondary)' }} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="section-title">Recently Accessed Materials</h2>
        <div className="m-card overflow-hidden">
          {recentItems.length === 0 ? (
            <div className="p-8 text-center">
              <Clock className="w-6 h-6 mx-auto mb-2" style={{ color: 'var(--text-secondary)' }} />
              <div className="card-title">No recently accessed files yet</div>
              <p className="meta-text mt-1 mb-4">
                Open a section folder to preview or download your PDFs and source code.
              </p>
              <button
                onClick={() => onNavigate('programming')}
                className="m-btn-secondary px-4 py-1.5"
              >
                Browse Programming
              </button>
            </div>
          ) : (
            <div>
              {recentItems.map((item) => {
                const cat = classifyFileCategory(item);
                return (
                  <div
                    key={item.id}
                    onClick={() => onPreviewItem(item)}
                    className="m-table-row px-5 py-3 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {cat === 'pdf' ? (
                        <FileText className="w-4 h-4 shrink-0" style={{ color: 'var(--danger)' }} />
                      ) : (
                        <FileCode2 className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} />
                      )}
                      <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.name}
                      </span>
                    </div>
                    <span className="meta-text shrink-0">{formatDate(item.createdAt)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 11. PAGE: ProgrammingPage
 * ============================================================================ */

function ProgrammingPage({ items, onOpenSubject }) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="space-y-1">
        <h1 className="page-title">Programming</h1>
        <p className="text-sm m-0" style={{ color: 'var(--text-secondary)' }}>
          Select a language folder to access notes, practice questions, and source code.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PROGRAMMING_SUBJECTS.map((subject) => {
          const count = items.filter((it) => it.subjectId === subject.id && it.kind === 'file').length;
          return (
            <SubjectCard
              key={subject.id}
              subject={subject}
              fileCount={count}
              onOpen={onOpenSubject}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 12. PAGE: DocumentLibrary
 * ============================================================================ */

function DocumentLibrary({
  folderId,
  folderName,
  parentLabel,
  onBackParent,
  items,
  onUploadFiles,
  onCreateFolder,
  onRenameItem,
  onDeleteItem,
  onPreviewItem,
  onDownloadItem,
  isDriveConnected,
  isAdmin,
}) {
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [folderSearch, setFolderSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name-asc');
  const [viewMode, setViewMode] = useState('list');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    setCurrentFolderId(null);
    setFolderSearch('');
    setCategoryFilter('all');
  }, [folderId]);

  const breadcrumbs = useMemo(() => {
    const trail = [];
    let cursor = currentFolderId;
    const itemMap = new Map(items.map((it) => [it.id, it]));
    while (cursor && itemMap.has(cursor)) {
      const node = itemMap.get(cursor);
      trail.unshift(node);
      cursor = node.parentId;
    }
    return trail;
  }, [currentFolderId, items]);

  const visibleItems = useMemo(() => {
    const q = folderSearch.trim().toLowerCase();
    let list = q
      ? items.filter((it) => it.subjectId === folderId && it.name.toLowerCase().includes(q))
      : items.filter((it) => it.subjectId === folderId && it.parentId === currentFolderId);

    if (categoryFilter !== 'all') {
      list = list.filter((it) => classifyFileCategory(it) === categoryFilter);
    }

    list = [...list].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'size-desc') return (b.size || 0) - (a.size || 0);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return list;
  }, [items, folderId, currentFolderId, folderSearch, categoryFilter, sortBy]);

  const handleFilePick = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) onUploadFiles(folderId, currentFolderId, files);
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!isAdmin) return;
    const files = Array.from(e.dataTransfer.files || []);
    if (files.length > 0) onUploadFiles(folderId, currentFolderId, files);
  };

  const renderFileIcon = (item) => {
    const cat = classifyFileCategory(item);
    if (cat === 'folder') return <Folder className="w-5 h-5 shrink-0" style={{ color: 'var(--text-secondary)' }} />;
    if (cat === 'pdf') return <FileText className="w-5 h-5 shrink-0" style={{ color: 'var(--danger)' }} />;
    if (cat === 'code') return <FileCode2 className="w-5 h-5 shrink-0" style={{ color: 'var(--primary)' }} />;
    return <File className="w-5 h-5 shrink-0" style={{ color: 'var(--text-secondary)' }} />;
  };

  const filterChips = [
    { id: 'all', label: 'All' },
    { id: 'folder', label: 'Folders' },
    { id: 'pdf', label: 'PDFs' },
    { id: 'code', label: 'Code' },
    { id: 'other', label: 'Other' },
  ];

  return (
    <div
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5"
      onDragOver={(e) => {
        if (!isAdmin) return;
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => {
        if (!isAdmin) return;
        setIsDragging(false);
      }}
      onDrop={isAdmin ? handleDrop : undefined}
    >
      {isAdmin && (
        <input ref={fileInputRef} type="file" multiple onChange={handleFilePick} className="hidden" />
      )}

      <nav className="flex items-center flex-wrap gap-1.5 text-sm">
        <button
          onClick={onBackParent}
          className="bg-transparent border-0 p-0 cursor-pointer hover:underline"
          style={{ color: 'var(--text-secondary)' }}
        >
          {parentLabel}
        </button>
        <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
        <button
          onClick={() => setCurrentFolderId(null)}
          className="bg-transparent border-0 p-0 cursor-pointer font-medium hover:underline"
          style={{ color: breadcrumbs.length === 0 ? 'var(--primary)' : 'var(--text-primary)' }}
        >
          {folderName}
        </button>
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={crumb.id}>
            <ChevronRight className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            <button
              onClick={() => setCurrentFolderId(crumb.id)}
              className="bg-transparent border-0 p-0 cursor-pointer font-medium truncate max-w-[180px] hover:underline"
              style={{ color: idx === breadcrumbs.length - 1 ? 'var(--primary)' : 'var(--text-primary)' }}
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">{folderName}</h1>
          <p className="meta-text mt-1">
            {items.filter((i) => i.subjectId === folderId && i.kind === 'file').length} files ·{' '}
            {isDriveConnected ? 'Google Drive Connected' : 'Local Mode'}
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onCreateFolder(folderId, currentFolderId)}
              className="m-btn-secondary inline-flex items-center gap-2 px-3.5 py-2"
            >
              <FolderPlus className="w-4 h-4" />
              <span>New Folder</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="m-btn-primary inline-flex items-center gap-2 px-4 py-2"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Files</span>
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              onClick={() => setCategoryFilter(chip.id)}
              className={`m-chip ${categoryFilter === chip.id ? 'm-chip-active' : ''}`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-secondary)' }}
            />
            <input
              type="text"
              value={folderSearch}
              onChange={(e) => setFolderSearch(e.target.value)}
              placeholder="Filter in folder..."
              className="m-input-bordered pl-8 pr-3 py-1.5 text-xs w-44"
            />
          </div>

          <div className="flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="m-input-bordered px-2 py-1.5 text-xs"
            >
              <option value="name-asc">Name (A–Z)</option>
              <option value="name-desc">Name (Z–A)</option>
              <option value="date-desc">Newest</option>
              <option value="size-desc">Size</option>
            </select>
          </div>

          <div
            className="inline-flex p-0.5 rounded-md"
            style={{ border: '1px solid var(--border)', backgroundColor: 'var(--surface)' }}
          >
            <button
              onClick={() => setViewMode('list')}
              className="p-1.5 m-icon-btn"
              title="List view"
              style={{
                backgroundColor: viewMode === 'list' ? 'var(--primary-container)' : 'transparent',
                color: viewMode === 'list' ? 'var(--primary)' : 'var(--text-secondary)',
              }}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className="p-1.5 m-icon-btn"
              title="Grid view"
              style={{
                backgroundColor: viewMode === 'grid' ? 'var(--primary-container)' : 'transparent',
                color: viewMode === 'grid' ? 'var(--primary)' : 'var(--text-secondary)',
              }}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {isAdmin && isDragging && (
        <div
          className="rounded-lg p-8 text-center"
          style={{
            border: '2px dashed var(--primary)',
            backgroundColor: 'var(--primary-container)',
            color: 'var(--primary)',
          }}
        >
          <Upload className="w-6 h-6 mx-auto mb-2" />
          <div className="text-sm font-medium">Drop files to upload into {folderName}</div>
        </div>
      )}

      {visibleItems.length === 0 ? (
        <div
          className="m-card p-12 text-center"
          style={{ borderStyle: 'dashed', backgroundColor: 'var(--surface)' }}
        >
          <FolderOpen className="w-10 h-10 mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
          <h3 className="card-title mb-1">
            {folderSearch || categoryFilter !== 'all' ? 'No matching items found' : 'This folder is empty'}
          </h3>
          <p className="meta-text mb-5">
            {folderSearch || categoryFilter !== 'all'
              ? 'Try clearing your filter or search query.'
              : isAdmin
              ? 'Upload PDFs, source code, or create subfolders to organize your study materials.'
              : 'No study materials have been added to this folder yet.'}
          </p>
          {isAdmin && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="m-btn-primary inline-flex items-center gap-2 px-4 py-2"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Files</span>
              </button>
              <button
                onClick={() => onCreateFolder(folderId, currentFolderId)}
                className="m-btn-secondary inline-flex items-center gap-2 px-4 py-2"
              >
                <FolderPlus className="w-4 h-4" />
                <span>New Folder</span>
              </button>
            </div>
          )}
        </div>
      ) : viewMode === 'list' ? (
        <div className="m-card overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr
                className="meta-text"
                style={{
                  borderBottom: '1px solid var(--border)',
                  backgroundColor: 'var(--surface-secondary)',
                }}
              >
                <th className="py-2.5 px-4 font-medium">Name</th>
                <th className="py-2.5 px-4 font-medium hidden sm:table-cell">Date</th>
                <th className="py-2.5 px-4 font-medium hidden md:table-cell">Size</th>
                <th className="py-2.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map((item) => {
                const isFolder = item.kind === 'folder';
                return (
                  <tr key={item.id} className="m-table-row">
                    <td className="py-3 px-4">
                      <button
                        onClick={() => (isFolder ? setCurrentFolderId(item.id) : onPreviewItem(item))}
                        className="flex items-center gap-3 min-w-0 bg-transparent border-0 p-0 cursor-pointer text-left"
                      >
                        {renderFileIcon(item)}
                        <span
                          className="text-sm font-medium truncate max-w-[240px] sm:max-w-md"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {item.name}
                        </span>
                      </button>
                    </td>
                    <td className="py-3 px-4 meta-text hidden sm:table-cell whitespace-nowrap">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-3 px-4 meta-text hidden md:table-cell whitespace-nowrap">
                      {isFolder ? '—' : formatBytes(item.size)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {!isFolder && (
                          <>
                            <button
                              onClick={() => onPreviewItem(item)}
                              className="m-icon-btn p-1.5"
                              title="Preview"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDownloadItem(item)}
                              className="m-icon-btn p-1.5"
                              title="Download"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => onRenameItem(item)}
                              className="m-icon-btn p-1.5"
                              title="Rename"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteItem(item)}
                              className="m-icon-btn p-1.5"
                              style={{ color: 'var(--danger)' }}
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {visibleItems.map((item) => {
            const isFolder = item.kind === 'folder';
            return (
              <div key={item.id} className="m-card p-4 flex flex-col justify-between gap-3">
                <button
                  onClick={() => (isFolder ? setCurrentFolderId(item.id) : onPreviewItem(item))}
                  className="flex items-start gap-3 bg-transparent border-0 p-0 cursor-pointer text-left min-w-0"
                >
                  {renderFileIcon(item)}
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.name}
                    </div>
                    <div className="meta-text mt-0.5">
                      {isFolder ? 'Folder' : formatBytes(item.size)}
                    </div>
                  </div>
                </button>
                <div
                  className="flex items-center justify-end gap-1 pt-2"
                  style={{ borderTop: '1px solid var(--border)' }}
                >
                  {!isFolder && (
                    <>
                      <button
                        onClick={() => onPreviewItem(item)}
                        className="m-icon-btn p-1.5"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDownloadItem(item)}
                        className="m-icon-btn p-1.5"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => onRenameItem(item)}
                        className="m-icon-btn p-1.5"
                        title="Rename"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteItem(item)}
                        className="m-icon-btn p-1.5"
                        style={{ color: 'var(--danger)' }}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 13. MAIN APPLICATION
 * ============================================================================ */

export default function App() {
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('hidden-study-hub-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // Ignore storage errors
    }
    return false;
  });

  useEffect(() => {
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('hidden-study-hub-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  const [activeView, setActiveView] = useState('home');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [driveModalOpen, setDriveModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [actionModal, setActionModal] = useState(null);
  const [toast, setToast] = useState(null);

  const [items, setItems] = useState([]);
  const [recentIds, setRecentIds] = useState([]);

  const [isDriveConnected, setIsDriveConnected] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [studentUser, setStudentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hidden-study-hub-student');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [driveRootId, setDriveRootId] = useState(null);
  const [driveError, setDriveError] = useState('');

  const showToast = useCallback((message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2400);
  }, []);

  const handleSubmitFeedback = async ({ topic, comment }) => {
    if (!studentUser) return;
    await addDoc(collection(db, 'feedback'), {
      userEmail: studentUser.email,
      userName: studentUser.name,
      fileName: topic,
      comment,
      createdAt: serverTimestamp(),
    });
    showToast('Feedback submitted! Thank you.');
  };

  const handleStudentSignIn = async () => {
    try {
      const profile = await signInStudent();
      setStudentUser(profile);
      localStorage.setItem('hidden-study-hub-student', JSON.stringify(profile));
      // Only grant admin controls if the signed-in email matches yours
      if (profile.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setIsAdmin(true);
      }
      showToast(`Signed in as ${profile.name}`);
    } catch (err) {
      console.error(err);
      showToast('Sign-in cancelled or failed');
    }
  };

  const handleStudentSignOut = () => {
    setStudentUser(null);
    setIsAdmin(false);
    localStorage.removeItem('hidden-study-hub-student');
    showToast('Signed out');
  };

  // Recursively load folders and files from Google Drive (works with API key OR OAuth)
  const loadDriveMaterials = useCallback(async (rootFolderId) => {
    const loadedItems = [];

    const fetchChildrenRecursively = async (driveFolderId, subjectId, parentId) => {
      const children = await listFolderContents(driveFolderId);
      for (const child of children) {
        const isFolder = child.mimeType === 'application/vnd.google-apps.folder';
        loadedItems.push({
          id: child.id,
          subjectId,
          parentId,
          kind: isFolder ? 'folder' : 'file',
          name: child.name,
          size: Number(child.size || 0),
          mimeType: child.mimeType,
          url: child.webViewLink || null,
          downloadUrl: child.webContentLink || `https://drive.google.com/uc?export=download&id=${child.id}`,
          createdAt: child.modifiedTime || child.createdTime || new Date().toISOString(),
          fromDrive: true,
        });

        if (isFolder) {
          await fetchChildrenRecursively(child.id, subjectId, child.id);
        }
      }
    };

    const topLevelFolders = await listFolderContents(rootFolderId);

    for (const folder of topLevelFolders) {
      const matchedSubject = PROGRAMMING_SUBJECTS.find(
        (s) => s.driveFolderName.toLowerCase() === folder.name.toLowerCase()
      );
      const matchedSection = Object.values(SECTION_FOLDERS).find(
        (s) => s.driveFolderName.toLowerCase() === folder.name.toLowerCase()
      );
      const subjectId = matchedSubject?.id || matchedSection?.id;
      if (!subjectId) continue;

      await fetchChildrenRecursively(folder.id, subjectId, null);
    }

    setItems(loadedItems);
    return loadedItems;
  }, []);

  // Auto-load public study materials on page load using VITE_GOOGLE_API_KEY
  useEffect(() => {
    const rootFolderId = import.meta.env.VITE_DRIVE_ROOT_FOLDER_ID;
    const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;

    if (!rootFolderId || !apiKey) return;

    let cancelled = false;
    loadDriveMaterials(rootFolderId)
      .then((loaded) => {
        if (!cancelled) {
          setDriveRootId(rootFolderId);
          setIsDriveConnected(true);
          if (loaded.length > 0) {
            showToast(`Loaded ${loaded.length} items from Google Drive`);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error('Failed to auto-load Drive materials:', err);
          setDriveError(err.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [loadDriveMaterials, showToast]);

  const handleConnectDrive = async () => {
    try {
      setDriveError('');
      await signInWithGoogle();
      const rootFolder = await findRootFolder();
      if (!rootFolder) {
        setDriveError('Could not find the "VISION ACADEMY" folder in your Google Drive.');
        return;
      }
      setIsAdmin(true);
      setDriveRootId(rootFolder.id);
      setIsDriveConnected(true);
      showToast('Connected to Google Drive (Admin)');

      const loadedItems = await loadDriveMaterials(rootFolder.id);
      showToast(`Loaded ${loadedItems.length} items from Google Drive`);
    } catch (err) {
      console.error(err);
      setDriveError(err.message);
    }
  };

  const handleDisconnectDrive = () => {
    setIsAdmin(false);
    signOutGoogle();
    setIsDriveConnected(false);
    setDriveRootId(null);
    setDriveError('');
    showToast('Disconnected from Google Drive');
  };

  const recordRecent = useCallback((item) => {
    if (!item || item.kind === 'folder') return;
    setRecentIds((prev) => [item.id, ...prev.filter((id) => id !== item.id)].slice(0, 5));
  }, []);

  const recentItems = useMemo(() => {
    const map = new Map(items.map((i) => [i.id, i]));
    return recentIds.map((id) => map.get(id)).filter(Boolean);
  }, [recentIds, items]);

  const globalResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return [];
    return items.filter((it) => it.name.toLowerCase().includes(q));
  }, [globalSearch, items]);

  const handleUploadFiles = (subjectId, parentId, fileList) => {
    const created = fileList.map((file) => ({
      id: generateId(),
      subjectId,
      parentId,
      kind: 'file',
      name: file.name,
      size: file.size,
      mimeType: file.type,
      url: URL.createObjectURL(file),
      createdAt: new Date().toISOString(),
    }));
    setItems((prev) => [...created, ...prev]);
    showToast(`Added ${created.length} file${created.length > 1 ? 's' : ''}`);
  };

  const handlePreviewItem = (item) => {
    recordRecent(item);
    setPreviewItem(item);
  };

  const handleCreateFolderPrompt = (subjectId, parentId) => {
    setActionModal({
      type: 'create-folder',
      title: 'New Folder',
      label: 'Folder name',
      placeholder: 'e.g., Unit 1 Notes',
      confirmLabel: 'Create',
      subjectId,
      parentId,
    });
  };

  const handleRenamePrompt = (item) => {
    setActionModal({
      type: 'rename',
      title: `Rename ${item.kind === 'folder' ? 'Folder' : 'File'}`,
      label: 'New name',
      initialValue: item.name,
      placeholder: 'Enter a name',
      confirmLabel: 'Save',
      item,
    });
  };

  const handleDeletePrompt = (item) => {
    setActionModal({
      type: 'delete',
      title: `Delete ${item.kind === 'folder' ? 'Folder' : 'File'}`,
      description:
        item.kind === 'folder'
          ? `Delete "${item.name}" and all contents inside it? This cannot be undone.`
          : `Delete "${item.name}"? This cannot be undone.`,
      confirmLabel: 'Delete',
      item,
    });
  };

  const handleModalConfirm = (value) => {
    if (!actionModal) return;

    if (actionModal.type === 'create-folder') {
      const folder = {
        id: generateId(),
        subjectId: actionModal.subjectId,
        parentId: actionModal.parentId,
        kind: 'folder',
        name: value,
        size: 0,
        createdAt: new Date().toISOString(),
      };
      setItems((prev) => [folder, ...prev]);
      showToast(`Created folder "${value}"`);
    } else if (actionModal.type === 'rename') {
      setItems((prev) =>
        prev.map((it) => (it.id === actionModal.item.id ? { ...it, name: value } : it))
      );
      showToast(`Renamed to "${value}"`);
    } else if (actionModal.type === 'delete') {
      const target = actionModal.item;
      const toDelete = new Set([target.id]);
      if (target.kind === 'folder') {
        let added = true;
        while (added) {
          added = false;
          items.forEach((it) => {
            if (it.parentId && toDelete.has(it.parentId) && !toDelete.has(it.id)) {
              toDelete.add(it.id);
              added = true;
            }
          });
        }
      }
      items.forEach((it) => {
        if (toDelete.has(it.id) && it.url && !it.fromDrive) URL.revokeObjectURL(it.url);
      });
      setItems((prev) => prev.filter((it) => !toDelete.has(it.id)));
      setRecentIds((prev) => prev.filter((id) => !toDelete.has(id)));
      showToast(`Deleted "${target.name}"`);
    }

    setActionModal(null);
  };

  const handleDownloadItem = (item) => {
    const targetUrl = item.fromDrive
      ? item.downloadUrl || `https://drive.google.com/uc?export=download&id=${item.id}`
      : item.url;
    if (!targetUrl) return;
    recordRecent(item);
    const a = document.createElement('a');
    a.href = targetUrl;
    a.download = item.name;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const activeSubject = PROGRAMMING_SUBJECTS.find((s) => s.id === activeView);
  const activeSectionFolder = SECTION_FOLDERS[activeView];

  return (
    <div data-theme={isDark ? 'dark' : 'light'} className="app-shell flex">
      <style>{THEME_CSS}</style>

      <Sidebar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          setGlobalSearch('');
        }}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenDriveModal={() => setDriveModalOpen(true)}
        isDriveConnected={isDriveConnected}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenDriveModal={() => setDriveModalOpen(true)}
          onOpenFeedback={() => setFeedbackModalOpen(true)}
          isDriveConnected={isDriveConnected}
        />

        <main className="flex-1 overflow-y-auto">
          {globalSearch.trim() ? (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="section-title">Search results for &ldquo;{globalSearch}&rdquo;</h2>
                <button
                  onClick={() => setGlobalSearch('')}
                  className="bg-transparent border-0 text-sm font-medium cursor-pointer hover:underline"
                  style={{ color: 'var(--primary)' }}
                >
                  Clear
                </button>
              </div>
              <div className="m-card overflow-hidden">
                {globalResults.length === 0 ? (
                  <div className="p-10 text-center meta-text">No matching files or folders found.</div>
                ) : (
                  globalResults.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (item.kind === 'folder') {
                          setActiveView(item.subjectId);
                          setGlobalSearch('');
                        } else {
                          handlePreviewItem(item);
                        }
                      }}
                      className="m-table-row px-5 py-3 flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm font-medium truncate">{item.name}</span>
                      <span className="meta-text shrink-0">
                        {item.kind === 'folder' ? 'Folder' : formatBytes(item.size)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : activeView === 'programming' ? (
            <ProgrammingPage items={items} onOpenSubject={(id) => setActiveView(id)} />
          ) : activeSubject ? (
            <DocumentLibrary
              folderId={activeSubject.id}
              folderName={activeSubject.name}
              parentLabel="Programming"
              onBackParent={() => setActiveView('programming')}
              items={items}
              onUploadFiles={handleUploadFiles}
              onCreateFolder={handleCreateFolderPrompt}
              onRenameItem={handleRenamePrompt}
              onDeleteItem={handleDeletePrompt}
              onPreviewItem={handlePreviewItem}
              onDownloadItem={handleDownloadItem}
              isDriveConnected={isDriveConnected}
              isAdmin={isAdmin}
            />
          ) : activeSectionFolder ? (
            <DocumentLibrary
              folderId={activeSectionFolder.id}
              folderName={activeSectionFolder.name}
              parentLabel="Home"
              onBackParent={() => setActiveView('home')}
              items={items}
              onUploadFiles={handleUploadFiles}
              onCreateFolder={handleCreateFolderPrompt}
              onRenameItem={handleRenamePrompt}
              onDeleteItem={handleDeletePrompt}
              onPreviewItem={handlePreviewItem}
              onDownloadItem={handleDownloadItem}
              isDriveConnected={isDriveConnected}
              isAdmin={isAdmin}
            />
          ) : (
            <HomePage
              recentItems={recentItems}
              onNavigate={(view) => setActiveView(view)}
              onPreviewItem={handlePreviewItem}
            />
          )}
        </main>
      </div>

      <PdfViewer item={previewItem} onClose={() => setPreviewItem(null)} onDownload={handleDownloadItem} />
      <DriveConnectModal
        open={driveModalOpen}
        onClose={() => setDriveModalOpen(false)}
        isDriveConnected={isDriveConnected}
        driveError={driveError}
        onConnectDrive={handleConnectDrive}
        onDisconnectDrive={handleDisconnectDrive}
      />
      <ActionModal modal={actionModal} onClose={() => setActionModal(null)} onConfirm={handleModalConfirm} />
      <FeedbackModal
        open={feedbackModalOpen}
        onClose={() => setFeedbackModalOpen(false)}
        studentUser={studentUser}
        onSignIn={handleStudentSignIn}
        onSubmit={handleSubmitFeedback}
      />

      {toast && (
        <div
          className="m-card fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium"
          style={{ borderLeft: '3px solid var(--success)' }}
        >
          <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--success)' }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}