# 🧠 SecondBrain — Personal Knowledge Management App

A cross-platform (iOS, Android, Web) mobile application built with **React Native + Expo** that functions as a **Personal Knowledge Management (PKM)** system. Users can create, organize, search, and interlink markdown notes — inspired by tools like Obsidian and Notion — with everything stored **offline-first** in a local SQLite database.

---

## Table of Contents

1. [Tech Stack & Why Each Was Chosen](#1-tech-stack--why-each-was-chosen)
2. [Project Structure — Complete File Map](#2-project-structure--complete-file-map)
3. [Architecture Overview](#3-architecture-overview)
4. [App Startup Flow — What Happens When You Open the App](#4-app-startup-flow)
5. [Navigation Architecture](#5-navigation-architecture)
6. [Database Layer — The Heart of the App](#6-database-layer--the-heart-of-the-app)
7. [State Management with Zustand](#7-state-management-with-zustand)
8. [Screens — What Each Screen Does](#8-screens--what-each-screen-does)
9. [Components — Every Reusable Piece](#9-components--every-reusable-piece)
10. [Custom Hooks](#10-custom-hooks)
11. [The Wiki-Link System (Bidirectional Linking)](#11-the-wiki-link-system-bidirectional-linking)
12. [The Knowledge Graph — How It Actually Works](#12-the-knowledge-graph--how-it-actually-works)
13. [Search System — Full-Text Search with FTS5](#13-search-system--full-text-search-with-fts5)
14. [Theming System — Dark & Light Mode](#14-theming-system--dark--light-mode)
15. [Auto-Save Mechanism](#15-auto-save-mechanism)
16. [Markdown Rendering Pipeline](#16-markdown-rendering-pipeline)
17. [Type System](#17-type-system)
18. [Utility Functions](#18-utility-functions)
19. [How to Run](#19-how-to-run)
20. [Potential Evaluation Questions & Answers](#20-potential-evaluation-questions--answers)

---

## 1. Tech Stack & Why Each Was Chosen

| Technology | Version | Purpose |
|---|---|---|
| **React Native** | 0.81.5 | Cross-platform mobile development (single codebase → iOS, Android, Web) |
| **Expo** | SDK 54 | Managed workflow — handles native build configs, OTA updates, and dev tooling |
| **Expo Router** | v6 | File-based routing (like Next.js, but for React Native). Each file in `app/` = a route |
| **TypeScript** | 5.9 | Type safety across the entire codebase. Strict mode enabled |
| **Zustand** | 5.x | Lightweight state management (chosen over Redux for simplicity — no boilerplate) |
| **expo-sqlite** | 16.x | Local SQLite database with **FTS5** full-text search. Offline-first data persistence |
| **react-native-svg** | 15.12 | Renders the interactive Knowledge Graph visualization using SVG primitives |
| **react-native-markdown-display** | 7.x | Renders markdown content with full styling support |
| **react-native-gesture-handler** | 2.28 | Powers drawer navigation swipe gestures |
| **react-native-reanimated** | 4.x | Smooth, native-thread animations |
| **expo-crypto** | 15.x | Generates cryptographically random UUIDs for entity IDs |
| **expo-haptics** | 15.x | Tactile feedback on interactions |

---

## 2. Project Structure — Complete File Map

```
SecondBrain/
├── app/                              # ← ROUTING LAYER (Expo Router — file = route)
│   ├── _layout.tsx                   #    Root layout: initializes DB, theme, splash screen
│   ├── (drawer)/                     #    Drawer navigation group
│   │   ├── _layout.tsx               #    Drawer config + custom drawer component
│   │   ├── all-notes.tsx             #    Screen: lists all notes
│   │   ├── favorites.tsx             #    Screen: lists pinned/favorite notes
│   │   ├── knowledge-graph.tsx       #    Screen: interactive node graph
│   │   └── search.tsx                #    Screen: full-text search + tag browsing
│   ├── note/
│   │   ├── [id].tsx                  #    Screen: view/edit a single note (dynamic route)
│   │   └── create.tsx                #    Screen: create new note (modal)
│   └── folder/
│       └── [id].tsx                  #    Screen: view folder contents (dynamic route)
│
├── src/                              # ← BUSINESS LOGIC LAYER
│   ├── database/                     #    SQLite data access
│   │   ├── client.ts                 #    Singleton DB connection (WAL mode, FK enabled)
│   │   ├── schema.ts                 #    Table creation + FTS5 triggers + seed data
│   │   ├── notes-repository.ts       #    CRUD + search queries for notes
│   │   ├── folders-repository.ts     #    CRUD for folders
│   │   ├── tags-repository.ts        #    CRUD for tags + note-tag associations
│   │   └── links-repository.ts       #    Wiki-link management + graph data queries
│   │
│   ├── stores/                       #    Zustand global state stores
│   │   ├── notes-store.ts            #    Notes state + actions (load, create, delete, etc.)
│   │   ├── folders-store.ts          #    Folders state + actions
│   │   ├── tags-store.ts             #    Tags state + actions
│   │   └── editor-store.ts           #    Editor mode (edit/preview), unsaved changes tracking
│   │
│   ├── hooks/                        #    Custom React hooks
│   │   ├── use-database.ts           #    Initializes DB on app start, returns readiness flag
│   │   ├── use-note.ts               #    Fetches a single note by ID
│   │   ├── use-notes.ts              #    (thin wrapper for notes store)
│   │   ├── use-folders.ts            #    (thin wrapper for folders store)
│   │   ├── use-tags.ts               #    (thin wrapper for tags store)
│   │   ├── use-backlinks.ts          #    Fetches notes that link TO a given note
│   │   └── use-search.ts             #    Debounced search with multi-filter support
│   │
│   ├── components/                   #    Feature-specific components
│   │   ├── custom-drawer-content.tsx  #    Sidebar: nav links, folders, new note button
│   │   ├── knowledge-graph-view.tsx   #    SVG force-directed graph visualization
│   │   ├── note-card.tsx             #    Card showing note title, preview, tags, date
│   │   ├── note-editor.tsx           #    Markdown editor with formatting toolbar
│   │   ├── markdown-preview.tsx      #    Renders markdown + resolves wiki-links to tappable links
│   │   ├── tag-picker.tsx            #    Modal to select/create tags for a note
│   │   ├── tag-chip.tsx              #    Small colored tag badge
│   │   ├── folder-picker.tsx         #    Modal to assign a note to a folder
│   │   ├── folder-item.tsx           #    Row item for folder lists
│   │   ├── backlinks-list.tsx        #    Shows incoming links on note detail page
│   │   ├── search-bar.tsx            #    Search input with tag/folder filter chips
│   │   ├── empty-state.tsx           #    Illustrated empty state placeholder
│   │   ├── confirm-dialog.ts         #    Cross-platform delete confirmation (uses Alert.alert)
│   │   └── prompt-modal.tsx          #    Cross-platform text input modal (replaces Alert.prompt)
│   │
│   ├── types/
│   │   └── index.ts                  #    All TypeScript interfaces & types
│   │
│   └── utils/
│       ├── wiki-link-parser.ts       #    Regex parser for [[wiki links]]
│       ├── id-generator.ts           #    UUID generation via expo-crypto
│       └── dates.ts                  #    Relative date formatting ("3d ago", "Just now")
│
├── components/                       # ← SHARED UI PRIMITIVES (from Expo template)
│   ├── themed-text.tsx               #    Text component with automatic theme colors
│   ├── themed-view.tsx               #    View component with automatic theme colors
│   ├── haptic-tab.tsx                #    Tab bar button with haptic feedback
│   └── ui/
│       ├── icon-symbol.tsx           #    Cross-platform icon component (MaterialIcons on Android/Web)
│       └── icon-symbol.ios.tsx       #    iOS-specific icon using SF Symbols
│
├── hooks/                            # ← SHARED HOOKS (from Expo template)
│   ├── use-color-scheme.ts           #    Native: useColorScheme from react-native
│   ├── use-color-scheme.web.ts       #    Web: media query listener for prefers-color-scheme
│   └── use-theme-color.ts            #    Returns a specific color for current theme
│
├── constants/
│   └── theme.ts                      #    Complete color palette (light + dark) + font config
│
├── app.json                          #    Expo app config (name, icons, plugins, EAS project ID)
├── eas.json                          #    EAS Build profiles (preview APK, production AAB)
├── package.json                      #    Dependencies and scripts
└── tsconfig.json                     #    TypeScript config (strict mode, path aliases)
```

---

## 3. Architecture Overview

The app follows a **clean layered architecture**:

```
┌──────────────────────────────────────────┐
│                 SCREENS                   │   app/(drawer)/*.tsx, app/note/*.tsx
│          (UI + User Interaction)          │   app/folder/*.tsx
├──────────────────────────────────────────┤
│              COMPONENTS                   │   src/components/*.tsx
│        (Reusable UI Building Blocks)      │   components/*.tsx
├──────────────────────────────────────────┤
│            ZUSTAND STORES                 │   src/stores/*-store.ts
│       (Global State Management)           │
├──────────────────────────────────────────┤
│          REPOSITORIES                     │   src/database/*-repository.ts
│     (Data Access / SQL Queries)           │
├──────────────────────────────────────────┤
│           SQLite DATABASE                 │   src/database/client.ts
│      (expo-sqlite — secondbrain.db)       │   src/database/schema.ts
└──────────────────────────────────────────┘
```

**Data flows downward** (screens → stores → repositories → SQLite).
**Data surfaces upward** via Zustand subscriptions and React hooks.

### Why This Architecture?
- **Separation of concerns**: Screens don't write SQL; repositories don't know about React.
- **Testability**: Each layer can be tested independently.
- **Zustand as the bridge**: Stores call repository functions, then update reactive state that screens auto-subscribe to.

---

## 4. App Startup Flow

Here's exactly what happens when the app opens:

```
1. app/_layout.tsx renders
   │
2. SplashScreen.preventAutoHideAsync()  — keeps splash visible
   │
3. useDatabase() hook called
   │  └→ Calls initializeDatabase() from schema.ts
   │     │
   │     ├→ Opens SQLite DB: "secondbrain.db"
   │     ├→ Sets PRAGMA journal_mode = WAL (write-ahead logging for performance)
   │     ├→ Sets PRAGMA foreign_keys = ON (enforces referential integrity)
   │     ├→ CREATE TABLE IF NOT EXISTS for: folders, notes, tags, note_tags, note_links
   │     ├→ Creates 9 indexes for query performance
   │     ├→ Creates FTS5 virtual table + 3 triggers (auto-sync search index)
   │     └→ Seeds 5 demo notes + 13 tags + 1 folder + tag associations + wiki-links
   │        (only if the DB is empty — checks COUNT(*) first)
   │
4. isReady becomes true
   │
5. SplashScreen.hideAsync() — reveals the app
   │
6. GestureHandlerRootView + ThemeProvider wrap the entire app
   │
7. Stack navigator renders with 4 routes:
      ├→ (drawer)     — the main drawer navigation group
      ├→ note/[id]    — note detail (pushed on top of drawer)
      ├→ note/create  — new note modal
      └→ folder/[id]  — folder detail (pushed on top of drawer)
```

**Key Detail**: The splash screen stays visible until the database is fully initialized. If DB init fails, the app shows nothing (renders `null`).

---

## 5. Navigation Architecture

The app uses a **Stack → Drawer** nested navigation pattern:

```
Stack Navigator (Root — app/_layout.tsx)
├── (drawer) group ← Drawer Navigator (app/(drawer)/_layout.tsx)
│   ├── all-notes     ← Default/home screen
│   ├── knowledge-graph
│   ├── search
│   └── favorites
│
├── note/[id]         ← Pushed as a Stack screen on top of drawer
├── note/create       ← Pushed as a modal (presentation: 'modal')
└── folder/[id]       ← Pushed as a Stack screen on top of drawer
```

### Why This Pattern?
- The **drawer** provides sidebar navigation between the 4 main sections.
- Note detail, note creation, and folder views are **stack screens** so the user gets a back button and the drawer is hidden — focusing attention on the content.
- `note/create` uses `presentation: 'modal'` so it slides up from the bottom — the standard pattern for "create" flows in mobile apps.

### Drawer Behavior
- `drawerType: 'front'` — the drawer slides over the content (doesn't push it).
- `swipeEnabled: true` with `swipeEdgeWidth: 50` — users can swipe from the left edge to open.
- Custom drawer content (`CustomDrawerContent`) replaces the default — it shows a branded header, "New Note" button, nav items, and a collapsible folder tree.

---

## 6. Database Layer — The Heart of the App

### 6.1 Database Client (`src/database/client.ts`)

A **singleton pattern** — `getDatabase()` returns the same db instance every time.

```typescript
// Opens DB only once, reuses for all subsequent calls
let db: SQLiteDatabase | null = null;

export async function getDatabase() {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('secondbrain.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');    // Better concurrent read/write
  await db.execAsync('PRAGMA foreign_keys = ON;');     // Enforces CASCADE deletes
  return db;
}
```

### 6.2 Schema (`src/database/schema.ts`)

Five tables with carefully designed relationships:

```
┌───────────┐       ┌───────────────┐       ┌──────────┐
│  folders   │       │     notes      │       │   tags    │
├───────────┤       ├───────────────┤       ├──────────┤
│ id (PK)   │◄──────│ folder_id (FK) │       │ id (PK)  │
│ name      │       │ id (PK)       │       │ name     │
│ parent_id │──┐    │ title         │       │ color    │
│ color     │  │    │ content       │       └────┬─────┘
│ created_at│  │    │ created_at    │            │
└───────────┘  │    │ updated_at    │     ┌──────┴──────┐
    Self-ref ──┘    │ is_pinned     │     │  note_tags   │
    (hierarchical   │ is_archived   │     │ (join table) │
     folders)       └──────┬────────┘     ├─────────────┤
                           │              │ note_id (FK) │──→ notes.id
                    ┌──────┴──────┐       │ tag_id (FK)  │──→ tags.id
                    │  note_links  │       └──────────────┘
                    ├─────────────┤
                    │ source_note_id│──→ notes.id
                    │ target_note_id│──→ notes.id
                    └──────────────┘
```

**Key Design Decisions:**

| Decision | Rationale |
|---|---|
| `TEXT PRIMARY KEY` (UUIDs) | No auto-incrementing integers — UUIDs are generated client-side via `expo-crypto`, allowing offline-safe ID generation |
| `FOREIGN KEY ON DELETE CASCADE` on `note_tags` and `note_links` | When a note is deleted, all its tag associations and link connections are automatically cleaned up |
| `FOREIGN KEY ON DELETE SET NULL` on `notes.folder_id` | When a folder is deleted, notes become "unfiled" rather than deleted |
| `FOREIGN KEY ON DELETE CASCADE` on `folders.parent_id` | Deleting a parent folder cascades to subfolders |
| `is_pinned` and `is_archived` as `INTEGER (0/1)` | SQLite has no native boolean type — standard pattern |
| Ordering by `is_pinned DESC, updated_at DESC` | Pinned notes always appear first, then most-recently-edited |

### 6.3 Full-Text Search (FTS5)

The schema creates a **virtual table** and **3 triggers** for automatic search indexing:

```sql
-- Virtual table mirroring notes
CREATE VIRTUAL TABLE notes_fts USING fts5(title, content, content='notes', content_rowid='rowid');

-- Auto-sync triggers:
-- After INSERT → add to search index
-- After DELETE → remove from search index  
-- After UPDATE → remove old entry + add new entry
```

**Why FTS5?** It's built into SQLite, supports prefix matching (`"search"*` matches "searching"), and ranks results by relevance. No external search library needed.

### 6.4 Seed Data

On first launch (when `notes` table is empty), the schema inserts:
- **1 folder**: "General"
- **13 tags**: visualization, connections, learning, productivity, etc. — each with a unique color
- **5 notes**: Welcome, Knowledge Graph, Study Techniques, Project Ideas, Markdown Basics — all with markdown content
- **13 note-tag associations**: linking notes to relevant tags
- **9 note-link records**: establishing wiki-link connections between notes

This ensures the app feels "alive" on first open, demonstrating all features.

### 6.5 Repository Pattern

Each entity has its own repository file with pure async functions (no classes):

#### Notes Repository (`notes-repository.ts`)
| Function | Purpose |
|---|---|
| `getAllNotes(includeArchived?)` | Get all notes, optionally including archived |
| `getFavoriteNotes()` | Get notes where `is_pinned = 1` |
| `getNotesByFolder(folderId)` | Get notes in a specific folder |
| `getNoteById(id)` | Get single note by ID |
| `createNote(input)` | Insert note + generate UUID + timestamp |
| `updateNote(input)` | Partial update (only sent fields are changed) |
| `deleteNote(id)` | Delete by ID (cascades via FK) |
| `searchNotes(query)` | FTS5 prefix matching search |
| `searchNotesWithFilters(query, tagIds, folderId, includeArchived)` | Complex search: combines FTS5 + tag intersection + folder filter |
| `getNoteCount()` | Count non-archived notes |
| `searchNotesByTag(tagId)` | Get all notes with a specific tag |

**Notable: `searchNotesWithFilters`** — This is the most complex query. It dynamically builds a WHERE clause:
```sql
-- When filtering by multiple tags, it requires ALL selected tags (AND logic):
WHERE n.id IN (
  SELECT nt.note_id FROM note_tags nt
  WHERE nt.tag_id IN (?, ?, ?)
  GROUP BY nt.note_id
  HAVING COUNT(DISTINCT nt.tag_id) = 3   -- Must have ALL 3 tags
)
```

#### Links Repository (`links-repository.ts`)
| Function | Purpose |
|---|---|
| `syncNoteLinks(noteId, linkedNoteIds)` | Delete old links → insert new ones (transactional) |
| `getBacklinks(noteId)` | Which notes link TO this note? |
| `getForwardLinks(noteId)` | Which notes does this note link TO? |
| `resolveNoteTitleMap()` | Returns `Map<lowercase_title, note_id>` for wiki-link resolution |
| `getAllLinks()` | All link pairs (for the knowledge graph) |
| `getLinkCount()` | Total number of connections |

---

## 7. State Management with Zustand

The app uses **4 Zustand stores** — each managing a specific domain:

### 7.1 Notes Store (`notes-store.ts`)

```
State:
├── notes: Note[]         ← Currently loaded notes (could be all, or folder-filtered)
├── favorites: Note[]     ← Pinned/favorite notes
├── isLoading: boolean
└── error: string | null

Actions:
├── loadNotes()           ← Fetches all non-archived notes from DB
├── loadFavoriteNotes()   ← Fetches pinned notes
├── loadNotesByFolder()   ← Fetches notes in a specific folder
├── createNote(input)     ← Creates note → syncs wiki-links → reloads list
├── updateNote(input)     ← Updates note → syncs wiki-links → reloads list
├── deleteNote(id)        ← Deletes → reloads list
├── togglePin(id)         ← Flips is_pinned between 0 and 1
├── toggleFavorite(id)    ← Same as togglePin (favorites = pinned notes)
└── toggleArchive(id)     ← Flips is_archived between 0 and 1
```

**Critical: Wiki-Link Syncing** — Every time a note is created or its content is updated, the store calls `syncLinksForContent()`:

```typescript
async function syncLinksForContent(noteId: string, content: string) {
  // 1. Parse [[wiki links]] from the content
  const links = parseWikiLinks(content);
  
  // 2. Build a title → ID lookup map from all notes
  const titleMap = await LinksRepo.resolveNoteTitleMap();
  
  // 3. Resolve link titles to actual note IDs
  const targetIds = links
    .map(l => titleMap.get(l.title.toLowerCase()))
    .filter(id => id !== undefined);
  
  // 4. Delete old links and insert new ones (atomic transaction)
  await LinksRepo.syncNoteLinks(noteId, targetIds);
}
```

### 7.2 Folders Store (`folders-store.ts`)

```
State: folders: FolderWithCount[], isLoading, error
Actions: loadFolders(), createFolder(), renameFolder(), deleteFolder()
```

`FolderWithCount` enriches the base folder with computed `note_count` and `subfolder_count` (via SQL subqueries).

### 7.3 Tags Store (`tags-store.ts`)

```
State: tags: Tag[], isLoading, error
Actions: loadTags(), createTag(), updateTag(), deleteTag()
```

### 7.4 Editor Store (`editor-store.ts`)

This store manages the **note editor state** — it's separate from the notes store because it tracks transient editing state:

```
State:
├── mode: 'edit' | 'preview'    ← Toggle between writing and viewing
├── hasUnsavedChanges: boolean   ← Dirty flag for auto-save
├── currentTitle: string         ← Current title being edited
└── currentContent: string       ← Current content being edited

Actions:
├── toggleMode()                 ← Switches edit ↔ preview
├── setTitle(title)              ← Updates title + marks dirty
├── setContent(content)          ← Updates content + marks dirty
├── markSaved()                  ← Clears dirty flag after successful save
├── initFromNote(title, content) ← Loads existing note data into editor
└── reset()                      ← Clears everything when leaving editor
```

---

## 8. Screens — What Each Screen Does

### 8.1 All Notes (`app/(drawer)/all-notes.tsx`)

**Default home screen.** Shows a `FlatList` of all non-archived notes.

- **Header**: Hamburger menu button (opens drawer) + "Notes" title + note count
- **Data Loading**: `useFocusEffect` triggers `loadNotes()` and `loadFolders()` every time the screen gets focus — ensures data is always fresh after navigating back
- **Pull-to-refresh**: `refreshing` + `onRefresh` on `FlatList`
- **Empty state**: Shows when no notes exist
- **Actions on each card**: Tap → navigate to note, Star → toggle favorite, Trash → confirm delete

### 8.2 Favorites (`app/(drawer)/favorites.tsx`)

Identical layout to All Notes but only shows notes where `is_pinned = 1`.

**Key difference**: When toggling favorite or deleting here, it calls `loadFavoriteNotes()` after the action to refresh the filtered list.

### 8.3 Knowledge Graph (`app/(drawer)/knowledge-graph.tsx`)

Shows an interactive SVG-based node graph visualizing connections between notes.

- **Stats header**: Shows "Visualizing X notes and Y connections"
- **Graph**: Rendered by `KnowledgeGraphView` component
- **Footer tip**: Explains interactions (click, drag, scroll)
- **Dark background**: Uses `colors.graphBackground` (always dark for visual effect)

### 8.4 Search (`app/(drawer)/search.tsx`)

The most complex screen. Two tabs — "Search Results" and "Browse by Tags".

**Search Results tab:**
- Debounced text search (300ms delay) using FTS5
- Results update as user types

**Browse by Tags tab:**
- Shows all tags as selectable pills with color dots and note counts
- Selecting tags filters notes (AND logic — note must have ALL selected tags)
- "Clear all" button to reset selection

### 8.5 Note Detail (`app/note/[id].tsx`)

The note viewing/editing screen. Two modes:

**Preview Mode (default):**
- Shows rendered markdown with the `MarkdownPreview` component
- Tags displayed as colored chips with "Edit" button
- Folder assignment with chevron indicator
- Backlinks section at the bottom (which other notes link here?)
- Header buttons: Toggle edit/preview, Pin/Unpin, Delete

**Edit Mode:**
- Full markdown editor with formatting toolbar
- Title input at top
- Content area with monospace font
- Tag and folder pickers still accessible

**Auto-save**: 1-second debounce — after 1 second of no typing, changes are saved automatically.

### 8.6 Create Note (`app/note/create.tsx`)

Modal screen for creating a new note.

- Title + content editor (same `NoteEditor` component)
- "Save" button in header
- Supports `prefillTitle` param — when clicking a broken wiki-link, the title is pre-filled
- Auto-focuses title (or content if title is pre-filled)

### 8.7 Folder Detail (`app/folder/[id].tsx`)

Shows contents of a single folder.

- **Header actions**: Add subfolder, Create note, Delete folder
- **Subfolders section**: Shown above notes with "SUBFOLDERS" label
- **Notes section**: Shown below with "NOTES" label
- Subfolder creation uses `Alert.prompt` (iOS native dialog)
- Folder deletion shows warning: "Notes will become unfiled. Subfolders will also be deleted."

---

## 9. Components — Every Reusable Piece

### 9.1 `CustomDrawerContent` — The Sidebar

The app's navigation hub. Contains:

1. **Brand Header**: "Second Brain" with a doc icon badge
2. **"+ New Note" Button**: Prominent dark button that opens the create screen
3. **Navigation Items**: 4 items with icons — All Notes, Knowledge Graph, Search, Favorites. Active item gets highlighted background + bold text
4. **Folders Section**: Collapsible (chevron toggle). Shows root-level folders with colored dots. "Add Folder" button at the bottom opens a `PromptModal` for cross-platform input.

### 9.2 `NoteCard` — Note List Item

A card component showing:
- **Title** with star (favorite toggle) button
- **Content preview**: First 120 chars, markdown stripped
- **Tags**: Colored chips with dots
- **Bottom metadata**: Date, folder name with color dot, delete button

Loads its own tags and folder data via `useEffect` + repository calls.

### 9.3 `NoteEditor` — Markdown Editor

Full-featured editor with:
- **Title input**: Large font, submits to content on Enter
- **Content input**: Monospace font, multiline, 300px min-height
- **Formatting toolbar**: Horizontal scrollable toolbar with 12 actions:
  - **Bold** (`**text**`), **Italic** (`_text_`)
  - **H1** (`# `), **H2** (`## `)
  - **Bullet list** (`- `), **Numbered list** (`1. `)
  - **Inline code** (`` ` ``), **Code block** (```` ``` ````)
  - **Blockquote** (`> `), **Checklist** (`- [ ] `)
  - **Wiki link** (`[[text]]`), **URL link** (`[text](url)`)

**How toolbar actions work:**
- Tracks cursor `selection` via `onSelectionChange`
- **Line prefix actions** (H1, list, etc.): Inserts prefix at the start of the current line
- **Wrap actions** (bold, italic, etc.): Wraps selected text, or inserts empty markers if nothing selected
- Repositions cursor after insertion using `setNativeProps`

### 9.4 `MarkdownPreview` — Rendered Markdown View

- Uses `react-native-markdown-display` library
- **Wiki-link resolution**: Before rendering, calls `replaceWikiLinksForDisplay()` which converts `[[Note Title]]` into tappable links:
  - If the note exists → links to `secondbrain://note/{id}`
  - If the note doesn't exist → links to `secondbrain://note/new?title=Note%20Title` (creates a new note with that title)
- **Custom link handler**: Intercepts `secondbrain://` links and routes them internally via `expo-router`
- Styled for both light and dark themes with proper code block, blockquote, table styling

### 9.5 `KnowledgeGraphView` — SVG Force-Directed Graph

The most technically complex component. See [Section 12](#12-the-knowledge-graph--how-it-actually-works) for full details.

### 9.6 `TagPicker` — Tag Selection Modal

Presented as a form sheet modal with:
- **Create section**: Text input + color swatch picker (8 preset colors) + "Create" button
- **Existing tags list**: Each row shows a `TagChip` with a checkmark if selected
- Toggle selection by tapping
- "Done" button commits changes → calls `setNoteTags()` in the repository

### 9.7 `FolderPicker` — Folder Assignment Modal

Form sheet modal showing:
- "No Folder (Unfiled)" option with checkmark if currently unfiled
- Hierarchical folder tree with indentation based on depth
- Color dots match folder colors
- Selecting a folder immediately assigns it and closes

### 9.8 `BacklinksList` — Incoming Links Display

Shows at the bottom of note detail pages:
- Queries `getBacklinks(noteId)` — finds all notes that reference current note
- Displays count + list of linking notes with title, content preview, and relative date
- Tapping navigates to the linking note
- Hidden if no backlinks exist

### 9.9 `PromptModal` — Cross-Platform Input Dialog

Replaces `Alert.prompt` (iOS-only) with a custom modal that works on all platforms:
- Transparent overlay with centered card
- Title, optional message, text input, Cancel/Confirm buttons
- Auto-focuses input with a 200ms delay
- Keyboard-aware positioning

### 9.10 `EmptyState` — Placeholder for Empty Lists

Large icon in a circle + title + subtitle. Used in All Notes, Favorites, Search, and Folder screens.

### 9.11 `TagChip` — Small Colored Badge

Renders a tag name with its assigned color:
- Background: tag color at 10% opacity (or 20% when selected)
- Text: tag color at full opacity
- Optional border when selected
- Optional remove (×) button

### 9.12 `FolderItem` — Folder List Row

Shows folder name, color dot, note count, subfolder count, and a chevron.

---

## 10. Custom Hooks

| Hook | File | What It Does |
|---|---|---|
| `useDatabase()` | `src/hooks/use-database.ts` | Calls `initializeDatabase()` on mount. Returns `{ isReady, error }`. The root layout doesn't render until `isReady` is `true`. |
| `useNote(id)` | `src/hooks/use-note.ts` | Fetches a single note by ID. Returns `{ note, isLoading, reload }`. `reload()` can be called to refresh (e.g., after toggling pin). |
| `useBacklinks(noteId)` | `src/hooks/use-backlinks.ts` | Fetches all notes that link to `noteId`. Returns `{ backlinks, isLoading }`. |
| `useSearch()` | `src/hooks/use-search.ts` | Full search with debounced query, tag filter, folder filter, archive toggle. Internally uses `searchNotesWithFilters`. Returns `{ results, isSearching, filters, updateFilters }`. |
| `useColorScheme()` | `hooks/use-color-scheme.ts` | Returns `'light'` or `'dark'`. Has a separate `.web.ts` implementation that uses `window.matchMedia`. |

---

## 11. The Wiki-Link System (Bidirectional Linking)

This is the **core PKM feature**. Here's the complete flow:

### Writing a Link

User types `[[Study Techniques]]` in a note's markdown content.

### Parsing

`wiki-link-parser.ts` uses the regex `/\[\[([^\]]+)\]\]/g` to extract:
```typescript
{
  raw: '[[Study Techniques]]',
  title: 'Study Techniques',
  start: 45,   // character position
  end: 65
}
```

### Syncing (on save)

`syncLinksForContent()` in the notes store:
1. Parses all `[[wiki links]]` from content
2. Builds a `Map<lowercase_title, note_id>` from all notes in DB
3. Resolves each link title to a note ID (case-insensitive)
4. Calls `syncNoteLinks()` which atomically:
   - DELETES all existing outgoing links from this note
   - INSERTS new links for each resolved target

### Rendering

`MarkdownPreview` calls `replaceWikiLinksForDisplay()`:
- `[[Study Techniques]]` → `[Study Techniques](secondbrain://note/abc123)` if the note exists
- `[[Nonexistent Note]]` → `[Nonexistent Note](secondbrain://note/new?title=Nonexistent%20Note)` if it doesn't

When tapped:
- Existing notes → navigates to that note
- Non-existing notes → opens create screen with the title pre-filled (this is how you create new notes from within other notes!)

### Backlinks

When viewing a note, `BacklinksList` queries:
```sql
SELECT n.* FROM notes n
INNER JOIN note_links nl ON n.id = nl.source_note_id
WHERE nl.target_note_id = ?
```
This shows "which notes reference THIS note" — the reverse direction.

---

## 12. The Knowledge Graph — How It Actually Works

The `KnowledgeGraphView` component renders a **force-directed graph** using SVG. Here's the algorithm:

### Step 1: Load Data
```
All notes from DB    → nodes (circles)
All note_links       → edges (lines with arrows)
```

### Step 2: Count Connections
For each note, count how many links it has (both outgoing and incoming). This determines node size:
- **Radius** = `max(24, min(44, 24 + connections * 5))` — more connections = bigger node

### Step 3: Initial Placement
Nodes are placed in a **circle** around the center of the SVG viewport:
```
angle = (index / totalNodes) * 2π - π/2
x = centerX + cos(angle) * spread
y = centerY + sin(angle) * spread
```

### Step 4: Force Simulation (250 iterations)

Each frame applies three forces:

**1. Repulsion** (nodes push each other apart):
```
force = 5000 * alpha / distance²
+ extra spring force if nodes overlap
```

**2. Attraction** (connected nodes pull toward each other):
```
ideal_distance = 160 + average_radius
force = (distance - ideal) * 0.012 * alpha
```

**3. Center Gravity** (prevents graph from drifting):
```
velocity += (center - position) * 0.005 * alpha
```

`alpha` decays from 1.0 to 0.01 over 250 iterations (cooling schedule), and velocities are damped by 0.8 each frame.

### Step 5: Rendering

Each node renders:
- **Selection ring** (dashed circle, only when selected)
- **Glow** (large transparent circle behind)
- **Main circle** with radial gradient (from a 6-color palette)
- **Inner highlight** (small white circle for 3D effect)
- **Connection count** (number in center)
- **Label** (truncated to 14 chars, shown below)

Edges render as:
- **Lines** from source node edge to target node edge (not center-to-center)
- **Arrow heads** using SVG Path triangles at the target end

### Step 6: Interaction

- **Tap a node** → selects it, dims unconnected nodes, highlights connected edges, navigates to note
- **Legend** appears showing connection count

---

## 13. Search System — Full-Text Search with FTS5

### How FTS5 Search Works

When user types "react native":

```typescript
// 1. Split into words and create FTS5 query
const ftsQuery = query.split(/\s+/).map(w => `"${w}"*`).join(' ');
// Result: '"react"* "native"*'

// 2. Execute against FTS5 virtual table
SELECT n.* FROM notes n
INNER JOIN notes_fts fts ON n.rowid = fts.rowid
WHERE notes_fts MATCH '"react"* "native"*'
ORDER BY rank  -- FTS5 built-in relevance ranking
```

The `*` suffix enables **prefix matching**: "react" also matches "reactive", "reactjs", etc.

### Tag Filtering (AND logic)

When multiple tags are selected, the query uses a GROUP BY + HAVING pattern:
```sql
WHERE n.id IN (
  SELECT nt.note_id FROM note_tags nt
  WHERE nt.tag_id IN ('tag1', 'tag2', 'tag3')
  GROUP BY nt.note_id
  HAVING COUNT(DISTINCT nt.tag_id) = 3  -- Must match ALL selected tags
)
```

### Auto-Sync via Triggers

The search index never goes stale because SQLite triggers automatically:
- **INSERT a note** → trigger adds to `notes_fts`
- **DELETE a note** → trigger removes from `notes_fts`
- **UPDATE a note** → trigger removes old + adds new entry

---

## 14. Theming System — Dark & Light Mode

### Color Architecture

`constants/theme.ts` exports a `Colors` object with `light` and `dark` variants:

```typescript
Colors = {
  light: { text: '#171717', background: '#FAFAFA', ... },
  dark:  { text: '#FAFAFA', background: '#0A0A0A', ... }
}
```

Each screen/component accesses colors like:
```typescript
const colorScheme = useColorScheme() ?? 'light';
const colors = Colors[colorScheme];
// Then: { backgroundColor: colors.background }
```

### Color Categories

| Category | Purpose |
|---|---|
| **Core** (text, background, tint) | Primary UI elements |
| **Cards** (cardBackground, cardBorder) | Note cards, sections |
| **Status** (destructive, success, muted) | Alerts, secondary text |
| **Favorites** (favoriteActive, favoriteInactive) | Star icon states |
| **Tags** (chipBackground, chipText) | Default tag styling |
| **Drawer** (7 variants) | Sidebar-specific colors |
| **Knowledge Graph** (5 variants) | Graph-specific (always uses dark tones) |

### Platform Fonts

```typescript
Fonts = Platform.select({
  ios: { sans: 'system-ui', mono: 'ui-monospace' },
  android: { sans: 'normal', mono: 'monospace' },
  web: { sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, ..." }
})
```

---

## 15. Auto-Save Mechanism

The note editor uses a **1-second debounce** pattern:

```
User types → setTitle/setContent on editor store → hasUnsavedChanges = true
                                                          │
                                            useEffect fires (dependency: content/title)
                                                          │
                                              setTimeout(1000ms)
                                                          │
                                            ┌─ User types again within 1s?
                                            │   YES → clearTimeout, restart
                                            │   NO  → ↓
                                            │
                                    updateNote() called on notes store
                                            │
                                    Notes repository → SQL UPDATE
                                            │
                                    syncLinksForContent() (re-parse wiki-links)
                                            │
                                    markSaved() → hasUnsavedChanges = false
```

**Why this pattern?** It prevents saving on every keystroke (which would be expensive with link syncing), while ensuring changes are never lost. If the user navigates away, `useEffect` cleanup resets the editor store via `reset()`.

---

## 16. Markdown Rendering Pipeline

```
Raw Content: "# Hello\n\nSee [[Study Techniques]] for more"
       │
       ▼
resolveNoteTitleMap()  →  Map { "study techniques" → "note-id-123" }
       │
       ▼
replaceWikiLinksForDisplay()
       │
       ▼
Processed: "# Hello\n\nSee [Study Techniques](secondbrain://note/note-id-123) for more"
       │
       ▼
react-native-markdown-display renders with custom styles:
  - headings, bold, italic, code, blockquotes, tables, images, lists
  - Custom link handler: intercepts secondbrain:// URLs
       │
       ▼
User taps a link:
  - secondbrain://note/{id}  →  router.push('/note/{id}')
  - secondbrain://note/new?title=X  →  router.push('/note/create', { prefillTitle: X })
  - https://...  →  opens in external browser (returns true)
```

---

## 17. Type System

All types are centralized in `src/types/index.ts`:

### Database Row Types (mirror SQL tables exactly)
- `Note` — id, title, content, folder_id, created_at, updated_at, is_pinned, is_archived
- `Folder` — id, name, parent_id, color, created_at
- `Tag` — id, name, color
- `NoteTag` — note_id, tag_id (junction table)
- `NoteLink` — source_note_id, target_note_id

### Derived/View Types (enriched with computed data)
- `NoteWithMeta` — extends Note with tags[], folder_name, backlink_count
- `FolderWithCount` — extends Folder with note_count, subfolder_count

### Input Types (for create/update operations)
- `CreateNoteInput` — title, content, folder_id?, tag_ids?
- `UpdateNoteInput` — id + optional fields (only provided fields are updated)
- `CreateFolderInput` — name, parent_id?, color?
- `CreateTagInput` — name, color?

### Other Types
- `SearchFilters` — query, tag_ids, folder_id, include_archived
- `EditorMode` — `'edit' | 'preview'`
- `ParsedWikiLink` — raw, title, start, end

---

## 18. Utility Functions

### `wiki-link-parser.ts`
- **`parseWikiLinks(content)`**: Extracts all `[[...]]` patterns with their positions
- **`replaceWikiLinksForDisplay(content, titleToId)`**: Converts wiki-links to markdown links for rendering. Existing notes get `secondbrain://note/{id}`, non-existing get `secondbrain://note/new?title=...`

### `id-generator.ts`
- **`generateId()`**: Returns `Crypto.randomUUID()` — a v4 UUID via expo-crypto

### `dates.ts`
- **`formatRelativeDate(isoString)`**: Formats ISO dates as:
  - `< 1 min` → "Just now"
  - `< 60 min` → "5m ago"
  - `< 24 hours` → "3h ago"
  - `< 7 days` → "2d ago"
  - `>= 7 days` → "Apr 10" (or "Apr 10, 2025" if different year)

---

## 19. How to Run

```bash
# Install dependencies
npm install

# Start Expo dev server
npx expo start

# Platform-specific:
npx expo start --android     # Android emulator/device
npx expo start --ios         # iOS simulator (macOS only)
npx expo start --web         # Web browser

# Build for production:
eas build --profile preview --platform android   # Generates APK
eas build --profile production --platform android # Generates AAB
```

### Prerequisites
- Node.js 18+
- Expo CLI (`npx expo`)
- Android Studio (for Android emulator) or Xcode (for iOS simulator)
- EAS CLI for builds (`npm install -g eas-cli`)

---

## 20. Potential Evaluation Questions & Answers

### Architecture & Design

**Q: Why Expo instead of bare React Native?**
> Expo provides a managed workflow with pre-configured native modules (SQLite, crypto, haptics), OTA updates, and a streamlined build pipeline via EAS. It eliminates native build configuration headaches while still allowing native module access.

**Q: Why SQLite instead of AsyncStorage or a cloud database?**
> SQLite provides **relational data modeling** (joins, foreign keys, cascading deletes), **FTS5 full-text search**, and **ACID transactions** — none of which AsyncStorage supports. It's also offline-first with no network dependency. The WAL journal mode allows concurrent reads during writes.

**Q: Why Zustand instead of Redux or Context API?**
> Zustand has zero boilerplate (no reducers, action types, providers, or dispatch), minimal re-renders (components only re-render when their specific slice changes), and works outside React components (can be called in utility functions). It's ~1KB vs Redux's ~8KB.

**Q: Explain the data flow when a user creates a note.**
> 1. User fills title + content in `CreateNoteScreen`
> 2. Calls `createNote()` on the Zustand notes store
> 3. Store calls `NotesRepo.createNote()` → generates UUID → SQL INSERT
> 4. Store calls `syncLinksForContent()` → parses wiki-links → resolves titles → updates `note_links` table
> 5. Store calls `loadNotes()` → re-fetches all notes → updates store state
> 6. Components subscribed to `useNotesStore` auto-re-render

**Q: How does the app handle the case where a wiki-linked note doesn't exist yet?**
> The `replaceWikiLinksForDisplay()` function checks each `[[title]]` against the title map. If not found, it generates a "create" URL: `secondbrain://note/new?title=EncodedTitle`. When tapped, this navigates to the create screen with the title pre-filled — implementing **forward-linking** (linking to notes that don't exist yet).

### Database

**Q: What happens to notes when a folder is deleted?**
> The foreign key constraint `ON DELETE SET NULL` on `notes.folder_id` automatically sets the folder_id to NULL for all notes in that folder. They become "unfiled" but are not deleted. Subfolders ARE deleted via `ON DELETE CASCADE` on `folders.parent_id`.

**Q: How does full-text search stay in sync?**
> Three SQLite triggers automatically maintain the `notes_fts` virtual table: one fires after INSERT, one after DELETE, and one after UPDATE. The UPDATE trigger deletes the old FTS entry and inserts a new one. This is zero-maintenance — no manual index rebuilding needed.

**Q: Why TEXT primary keys instead of INTEGER auto-increment?**
> UUIDs are generated client-side via `expo-crypto.randomUUID()`. This allows offline-safe ID generation without needing a server or sequence. It also prevents ID collision in potential future sync scenarios.

### Components & UI

**Q: How does the markdown toolbar work?**
> It tracks the cursor's `selection.start` and `selection.end` positions. Line-prefix actions (H1, lists) find the start of the current line using `lastIndexOf('\n')` and insert the prefix there. Wrap actions (bold, italic) insert prefix/suffix around the selected text (or at cursor if nothing selected). After insertion, the cursor is repositioned using `setNativeProps`.

**Q: How does auto-save work? What prevents data loss?**
> The note detail screen watches `currentTitle`, `currentContent`, and `hasUnsavedChanges` in a `useEffect`. When changes are detected, a 1-second setTimeout is set. If the user types again within 1 second, the timeout resets. After 1 second of inactivity, it calls `updateNote()` and then `markSaved()`. The `useEffect` cleanup clears the timeout on unmount.

**Q: How does the Knowledge Graph handle performance with many nodes?**
> The force simulation runs 250 iterations using `requestAnimationFrame`, with a decaying `alpha` (cooling schedule) that reduces force magnitudes over time. It only updates React state every 3rd frame to avoid excessive re-renders. Nodes are bounded within the viewport. The simulation auto-terminates after 250 iterations.

### Cross-Platform

**Q: How does folder creation work across platforms?**
> iOS has `Alert.prompt()` for native text input dialogs, but Android and Web don't support it. The app uses a custom `PromptModal` component instead — a cross-platform React Native Modal with a TextInput, styled to look native on all platforms.

**Q: How does the color scheme work on web?**
> The `useColorScheme` hook has a platform-specific implementation. On native (`use-color-scheme.ts`), it uses React Native's built-in `useColorScheme`. On web (`use-color-scheme.web.ts`), it uses `window.matchMedia('(prefers-color-scheme: dark)')` with a listener for system theme changes.

### State Management

**Q: Why is the editor state in a separate store from the notes store?**
> The editor store tracks **transient UI state** (current editing content, dirty flag, edit/preview mode) that doesn't belong in the persisted notes data. This separation means:
> - The notes store always reflects the last-saved state from the database
> - The editor store can be reset when navigating away without affecting note data
> - Multiple components (header buttons, editor area) can share editor state without prop drilling

**Q: What happens if two screens both use useNotesStore? Do they share state?**
> Yes — Zustand stores are singletons. All components calling `useNotesStore()` share the exact same state. When one component calls `loadNotes()`, all subscribers re-render with the new data. This is how the "All Notes" screen auto-updates after creating a note on the "Create" screen.
