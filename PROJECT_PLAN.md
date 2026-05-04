# 📄 DiffZ — File Difference Checker Website
## Comprehensive Project Plan

---

## 1. 🎯 Project Vision

**DiffZ** is a modern, feature-rich web application that allows users to upload files and instantly visualize differences between them. It goes beyond basic diffing with intelligent enhancements like syntax highlighting, merge suggestions, and collaborative reviewing.

---

## 2. 🧩 Core Features

### 2.1 File Upload & Comparison (MVP)
| Feature | Description | Priority |
|---|---|---|
| **Dual File Upload** | Drag-and-drop or click-to-upload two files for comparison | 🔴 P0 |
| **Text Input Mode** | Paste text directly into two editor panels | 🔴 P0 |
| **Side-by-Side Diff View** | Show both files with highlighted additions, deletions, and changes | 🔴 P0 |
| **Inline/Unified Diff View** | Toggle between side-by-side and unified (single column) diff views | 🔴 P0 |
| **Line-by-Line Comparison** | Precise line-level diff with line numbers | 🔴 P0 |
| **Character-Level Diff** | Highlight exact changed characters within modified lines | 🟡 P1 |
| **Diff Summary Stats** | Show count of additions, deletions, modifications | 🔴 P0 |

### 2.2 Supported File Types
| File Type | Extensions | Priority |
|---|---|---|
| **Plain Text** | `.txt`, `.md`, `.csv` | 🔴 P0 |
| **Code Files** | `.js`, `.ts`, `.py`, `.java`, `.html`, `.css`, `.json`, `.xml` | 🔴 P0 |
| **Documents** | `.pdf` (text extraction), `.docx` | 🟡 P1 |
| **Config Files** | `.yml`, `.yaml`, `.toml`, `.ini`, `.env` | 🟡 P1 |
| **Images** | `.png`, `.jpg`, `.svg` (visual overlay diff) | 🟢 P2 |

### 2.3 Enhancing Features
| Feature | Description | Priority |
|---|---|---|
| **Syntax Highlighting** | Language-aware syntax coloring in diff view | 🟡 P1 |
| **Folder/Directory Comparison** | Upload two ZIP files and compare all files inside | 🟡 P1 |
| **Smart Merge Editor** | Accept/reject individual changes to produce a merged output | 🟡 P1 |
| **Ignore Options** | Ignore whitespace, case, blank lines, comments | 🟡 P1 |
| **Search Within Diff** | Ctrl+F style search inside the diff view | 🟡 P1 |
| **Diff Navigation** | Jump to next/previous change buttons | 🔴 P0 |
| **Export Diff Report** | Download diff as HTML, PDF, or patch file | 🟡 P1 |
| **File History (Local)** | Store recent comparisons in browser localStorage | 🟢 P2 |
| **Shareable Diff Links** | Generate a unique URL to share a diff result | 🟢 P2 |
| **Three-Way Merge** | Compare base + two variants (like Git merge conflicts) | 🟢 P2 |
| **Real-Time Collaboration** | Multiple users view/annotate the same diff | 🔵 P3 |
| **Dark/Light Theme** | Toggle between themes | 🟡 P1 |
| **Keyboard Shortcuts** | Power-user navigation and actions | 🟢 P2 |
| **JSON/XML Structured Diff** | Tree-based semantic diff for structured data | 🟢 P2 |
| **Image Diff** | Overlay, side-by-side, or slider comparison for images | 🟢 P2 |

---

## 3. 🏗️ Architecture & Tech Stack

### 3.1 Recommended Tech Stack

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                          │
│  Framework  : React 18+ (with Vite)                 │
│  Language   : TypeScript                             │
│  Styling    : Tailwind CSS + shadcn/ui              │
│  Diff Engine: diff (npm) + diff2html                │
│  Code Editor: Monaco Editor (VS Code's editor)      │
│  State Mgmt : Zustand (lightweight)                 │
│  Routing    : React Router v6                       │
│  File Upload: react-dropzone                        │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│                    BACKEND (Optional - Phase 2+)     │
│  Runtime    : Node.js + Express/Fastify             │
│  Language   : TypeScript                             │
│  File Parse : mammoth (docx), pdf-parse (pdf)       │
│  Storage    : Redis (temp diff storage for sharing)  │
│  WebSocket  : Socket.io (for real-time collab)      │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│                    DEPLOYMENT                        │
│  Hosting    : Vercel / Netlify (frontend)           │
│  Backend    : Railway / Render / AWS Lambda          │
│  CDN        : Cloudflare                             │
│  CI/CD      : GitHub Actions                         │
└─────────────────────────────────────────────────────┘
```

### 3.2 Architecture Diagram

```
User Browser
    │
    ├── Upload File A ──┐
    ├── Upload File B ──┤
    │                   ▼
    │           ┌──────────────┐
    │           │  File Reader  │  (FileReader API - client-side)
    │           │  & Parser     │
    │           └──────┬───────┘
    │                  ▼
    │           ┌──────────────┐
    │           │  Diff Engine  │  (diff npm package)
    │           │  (Client)     │
    │           └──────┬───────┘
    │                  ▼
    │           ┌──────────────┐
    │           │  Diff Render  │  (diff2html + Monaco)
    │           │  & Highlight  │
    │           └──────┬───────┘
    │                  ▼
    │           ┌──────────────┐
    │           │  UI Display   │  (React Components)
    │           │  & Controls   │
    │           └──────────────┘
    │
    ├── (Optional) Share Diff ──► Backend API ──► Redis/DB
    └── (Optional) Export ──► Generate PDF/HTML/Patch
```

---

## 4. 📁 Project Folder Structure

```
DiffZ/
├── public/
│   ├── favicon.ico
│   └── assets/
│       └── logo.svg
│
├── src/
│   ├── main.tsx                    # App entry point
│   ├── App.tsx                     # Root component + routing
│   ├── index.css                   # Global styles + Tailwind
│   │
│   ├── components/                 # Reusable UI components
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Sidebar.tsx
│   │   │
│   │   ├── upload/
│   │   │   ├── FileUploader.tsx        # Drag-and-drop upload
│   │   │   ├── TextInputPanel.tsx      # Direct text paste
│   │   │   └── FileTypeSelector.tsx    # File type override
│   │   │
│   │   ├── diff/
│   │   │   ├── DiffViewer.tsx          # Main diff display
│   │   │   ├── SideBySideView.tsx      # Two-column diff
│   │   │   ├── InlineView.tsx          # Single-column diff
│   │   │   ├── DiffLine.tsx            # Individual diff line
│   │   │   ├── DiffStats.tsx           # Summary statistics
│   │   │   ├── DiffNavigator.tsx       # Next/prev change nav
│   │   │   └── CharacterDiff.tsx       # Char-level highlight
│   │   │
│   │   ├── editor/
│   │   │   ├── MonacoWrapper.tsx       # Monaco editor wrapper
│   │   │   ├── MergeEditor.tsx         # Accept/reject changes
│   │   │   └── SyntaxHighlighter.tsx   # Language detection
│   │   │
│   │   ├── controls/
│   │   │   ├── DiffOptions.tsx         # Ignore whitespace, etc
│   │   │   ├── ViewToggle.tsx          # Side-by-side vs inline
│   │   │   ├── ThemeToggle.tsx         # Dark/Light mode
│   │   │   ├── SearchBar.tsx           # Search within diff
│   │   │   └── ExportMenu.tsx          # Export options
│   │   │
│   │   └── common/
│   │       ├── Button.tsx
│   │       ├── Modal.tsx
│   │       ├── Tooltip.tsx
│   │       └── LoadingSpinner.tsx
│   │
│   ├── pages/
│   │   ├── HomePage.tsx                # Landing + upload
│   │   ├── DiffPage.tsx                # Diff results view
│   │   ├── HistoryPage.tsx             # Past comparisons
│   │   └── AboutPage.tsx               # Info/help
│   │
│   ├── hooks/
│   │   ├── useDiff.ts                  # Core diff computation
│   │   ├── useFileReader.ts            # File reading logic
│   │   ├── useTheme.ts                 # Theme management
│   │   ├── useKeyboardShortcuts.ts     # Shortcut bindings
│   │   └── useLocalHistory.ts          # localStorage history
│   │
│   ├── services/
│   │   ├── diffEngine.ts              # Diff algorithm wrapper
│   │   ├── fileParser.ts              # Parse different file types
│   │   ├── languageDetector.ts        # Auto-detect file language
│   │   ├── exportService.ts           # Generate export formats
│   │   └── shareService.ts            # Create shareable links
│   │
│   ├── store/
│   │   ├── diffStore.ts               # Zustand diff state
│   │   ├── uiStore.ts                 # UI preferences state
│   │   └── historyStore.ts            # History state
│   │
│   ├── types/
│   │   ├── diff.types.ts              # Diff-related types
│   │   ├── file.types.ts              # File-related types
│   │   └── ui.types.ts                # UI-related types
│   │
│   ├── utils/
│   │   ├── constants.ts               # App constants
│   │   ├── helpers.ts                 # Utility functions
│   │   └── formatters.ts             # Data formatting utils
│   │
│   └── styles/
│       ├── diff-theme.css             # Diff-specific styles
│       └── animations.css             # Transitions & animations
│
├── tests/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── e2e/
│
├── .env.example
├── .gitignore
├── .eslintrc.cjs
├── .prettierrc
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
├── README.md
└── PROJECT_PLAN.md                    # ← This file
```

---

## 5. 📐 UI/UX Wireframe (Text-Based)

### 5.1 Home Page (Upload)
```
┌──────────────────────────────────────────────────────────────┐
│  🔀 DiffZ    [Home] [History] [About]        [🌙 Theme] │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│              Compare Files Instantly                         │
│         Upload two files or paste text to see differences    │
│                                                              │
│   ┌─────────────────────┐    ┌─────────────────────┐        │
│   │                     │    │                     │        │
│   │   📁 Drop File A    │    │   📁 Drop File B    │        │
│   │   or click to       │    │   or click to       │        │
│   │   browse             │    │   browse             │        │
│   │                     │    │                     │        │
│   └─────────────────────┘    └─────────────────────┘        │
│                                                              │
│   [📝 Switch to Text Input]                                  │
│                                                              │
│              [ 🔍 Compare Files ]                            │
│                                                              │
│   Options: ☐ Ignore whitespace  ☐ Ignore case               │
│            ☐ Ignore blank lines ☐ Ignore comments            │
│                                                              │
├──────────────────────────────────────────────────────────────┤
│  Recent: file1.js ↔ file2.js (2 min ago) | config ↔ ...    │
└──────────────────────────────────────────────────────────────┘
```

### 5.2 Diff Results Page
```
┌──────────────────────────────────────────────────────────────┐
│  🔀 DiffZ    [Home] [History] [About]        [🌙 Theme] │
├──────────────────────────────────────────────────────────────┤
│  fileA.js ↔ fileB.js   +12 lines  -5 lines  ~8 modified    │
│  [Side-by-Side | Inline] [⬆ Prev] [⬇ Next] [🔍 Search]    │
│  [📥 Export ▾] [🔗 Share] [📋 Copy Merged]                  │
├─────────────────────────────┬────────────────────────────────┤
│  fileA.js (Original)        │  fileB.js (Modified)           │
│─────────────────────────────│────────────────────────────────│
│  1 │ const app = express();  │  1 │ const app = express();   │
│  2 │ const port = 3000;      │  2 │ const port = 8080;       │ ← highlighted
│  3 │                         │  3 │ const host = 'localhost'; │ ← added
│  4 │ app.get('/', (req) => { │  4 │ app.get('/', (req) => {  │
│  5 │   res.send('Hello');    │  5 │   res.send('Welcome');   │ ← modified
│  6 │ });                     │  6 │ });                      │
│  7 │ app.listen(port);       │  7 │                          │ ← deleted
│    │                         │  8 │ app.listen(port, host);  │ ← added
├─────────────────────────────┴────────────────────────────────┤
│  Minimap: ████░░██░░░████░░░░██░░░░░░████░░░░░░░░          │
└──────────────────────────────────────────────────────────────┘
```

---

## 6. 📅 Development Phases & Timeline

### Phase 1: Foundation (Week 1-2) 🔴 MVP
- [ ] Project setup (Vite + React + TypeScript + Tailwind)
- [ ] Basic layout (Header, Footer, Page routing)
- [ ] File upload component (drag-and-drop)
- [ ] Text input panels
- [ ] Core diff engine integration
- [ ] Side-by-side diff view
- [ ] Inline/unified diff view
- [ ] Diff stats (additions, deletions, modifications)
- [ ] Basic responsive design

### Phase 2: Enhanced Diffing (Week 3-4) 🟡
- [ ] Syntax highlighting (Monaco Editor)
- [ ] Character-level diff highlighting
- [ ] Diff navigation (next/prev change)
- [ ] Ignore options (whitespace, case, blank lines)
- [ ] Search within diff
- [ ] Dark/Light theme toggle
- [ ] Export as HTML report
- [ ] Export as patch file

### Phase 3: Power Features (Week 5-6) 🟢
- [ ] Smart merge editor (accept/reject changes)
- [ ] Folder/ZIP comparison
- [ ] JSON/XML structured diff (tree view)
- [ ] Comparison history (localStorage)
- [ ] Keyboard shortcuts
- [ ] Export as PDF
- [ ] File type auto-detection

### Phase 4: Advanced & Social (Week 7-8) 🔵
- [ ] Backend API for shareable links
- [ ] Image diff (overlay, slider)
- [ ] Three-way merge view
- [ ] PDF/DOCX text extraction & diff
- [ ] Real-time collaborative annotations
- [ ] User accounts (optional)
- [ ] Analytics dashboard

---

## 7. 📦 Key Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "@monaco-editor/react": "^4.6.0",
    "diff": "^5.1.0",
    "diff2html": "^3.4.0",
    "react-dropzone": "^14.2.0",
    "zustand": "^4.4.0",
    "lucide-react": "^0.292.0",
    "tailwind-merge": "^2.0.0",
    "clsx": "^2.0.0",
    "jszip": "^3.10.0",
    "file-saver": "^2.0.5"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.2.0",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "eslint": "^8.54.0",
    "prettier": "^3.1.0",
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.1.0"
  }
}
```

---

## 8. 🔐 Security Considerations

| Concern | Mitigation |
|---|---|
| **File Size Limits** | Max 10MB per file (client-side validation) |
| **File Type Validation** | Validate MIME types before processing |
| **XSS in Diff Output** | Sanitize all rendered diff content |
| **Client-Side Processing** | All diffing happens in browser — no files sent to server (Phase 1) |
| **Shared Links (Phase 4)** | Auto-expiry (24h), encryption at rest |
| **Rate Limiting** | Backend API rate limiting for share feature |
| **CSP Headers** | Strict Content Security Policy |

---

## 9. ⚡ Performance Optimization

| Strategy | Details |
|---|---|
| **Web Workers** | Run diff computation in a Web Worker to avoid UI blocking |
| **Virtual Scrolling** | Use virtualized lists for large files (10K+ lines) |
| **Lazy Loading** | Code-split Monaco Editor (heavy dependency) |
| **Chunked Processing** | Process large files in chunks |
| **Memoization** | Cache diff results for same inputs |
| **Debounced Re-diff** | For live text input mode |

---

## 10. 🧪 Testing Strategy

| Type | Tools | Coverage Target |
|---|---|---|
| **Unit Tests** | Vitest | Diff engine, parsers, utilities (90%) |
| **Component Tests** | Testing Library + Vitest | All UI components (80%) |
| **Integration Tests** | Testing Library | Upload → Diff → Display flow |
| **E2E Tests** | Playwright | Critical user journeys |
| **Visual Regression** | Playwright screenshots | Diff view accuracy |
| **Performance Tests** | Lighthouse + custom | Large file handling |

---

## 11. 🌐 SEO & Accessibility

- Semantic HTML structure
- ARIA labels on all interactive elements
- Keyboard navigation throughout
- Screen reader compatible diff descriptions
- Meta tags and Open Graph for shared links
- Progressive Web App (PWA) support

---

## 12. 💡 Unique Selling Points vs. Competitors

| Feature | DiffZ | diffchecker.com | text-compare.com |
|---|---|---|---|
| Fully client-side (privacy) | ✅ | ❌ | ❌ |
| Monaco-powered editor | ✅ | ❌ | ❌ |
| Smart merge editor | ✅ | ❌ | ❌ |
| Folder comparison | ✅ | ✅ (paid) | ❌ |
| JSON/XML tree diff | ✅ | ❌ | ❌ |
| Image diff | ✅ | ✅ (paid) | ❌ |
| Free, no sign-up | ✅ | Partial | ✅ |
| Open source | ✅ | ❌ | ❌ |
| Three-way merge | ✅ | ❌ | ❌ |

---

## 13. 🚀 Quick Start Commands

```bash
# Initialize project
npm create vite@latest . -- --template react-ts

# Install dependencies
npm install

# Install core libraries
npm install diff diff2html @monaco-editor/react react-dropzone zustand react-router-dom lucide-react

# Install Tailwind
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Start development
npm run dev
```

---

## 14. ✅ Definition of Done (MVP)

- [ ] User can upload two files via drag-and-drop
- [ ] User can paste text directly into two panels
- [ ] Side-by-side diff view renders correctly
- [ ] Inline diff view renders correctly
- [ ] Diff stats are displayed accurately
- [ ] Navigation between changes works
- [ ] Responsive on desktop and tablet
- [ ] Dark/Light theme works
- [ ] No console errors or warnings
- [ ] Loads in under 2 seconds
- [ ] Works in Chrome, Firefox, Safari, Edge

---

*Created: Project DiffZ — File Difference Checker*
*Last Updated: $(date)*
