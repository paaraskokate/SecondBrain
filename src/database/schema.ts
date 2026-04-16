import { getDatabase } from './client';

const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS folders (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    parent_id TEXT,
    color TEXT NOT NULL DEFAULT '#6B7280',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (parent_id) REFERENCES folders(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    folder_id TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    is_pinned INTEGER NOT NULL DEFAULT 0,
    is_archived INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL UNIQUE,
    color TEXT NOT NULL DEFAULT '#3B82F6'
  );

  CREATE TABLE IF NOT EXISTS note_tags (
    note_id TEXT NOT NULL,
    tag_id TEXT NOT NULL,
    PRIMARY KEY (note_id, tag_id),
    FOREIGN KEY (note_id) REFERENCES notes(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS note_links (
    source_note_id TEXT NOT NULL,
    target_note_id TEXT NOT NULL,
    PRIMARY KEY (source_note_id, target_note_id),
    FOREIGN KEY (source_note_id) REFERENCES notes(id) ON DELETE CASCADE,
    FOREIGN KEY (target_note_id) REFERENCES notes(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_notes_folder ON notes(folder_id);
  CREATE INDEX IF NOT EXISTS idx_notes_updated ON notes(updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_notes_pinned ON notes(is_pinned);
  CREATE INDEX IF NOT EXISTS idx_notes_archived ON notes(is_archived);
  CREATE INDEX IF NOT EXISTS idx_folders_parent ON folders(parent_id);
  CREATE INDEX IF NOT EXISTS idx_note_tags_note ON note_tags(note_id);
  CREATE INDEX IF NOT EXISTS idx_note_tags_tag ON note_tags(tag_id);
  CREATE INDEX IF NOT EXISTS idx_note_links_source ON note_links(source_note_id);
  CREATE INDEX IF NOT EXISTS idx_note_links_target ON note_links(target_note_id);

  CREATE VIRTUAL TABLE IF NOT EXISTS notes_fts USING fts5(
    title,
    content,
    content='notes',
    content_rowid='rowid'
  );

  CREATE TRIGGER IF NOT EXISTS notes_ai AFTER INSERT ON notes BEGIN
    INSERT INTO notes_fts(rowid, title, content)
    VALUES (NEW.rowid, NEW.title, NEW.content);
  END;

  CREATE TRIGGER IF NOT EXISTS notes_ad AFTER DELETE ON notes BEGIN
    INSERT INTO notes_fts(notes_fts, rowid, title, content)
    VALUES('delete', OLD.rowid, OLD.title, OLD.content);
  END;

  CREATE TRIGGER IF NOT EXISTS notes_au AFTER UPDATE ON notes BEGIN
    INSERT INTO notes_fts(notes_fts, rowid, title, content)
    VALUES('delete', OLD.rowid, OLD.title, OLD.content);
    INSERT INTO notes_fts(rowid, title, content)
    VALUES (NEW.rowid, NEW.title, NEW.content);
  END;
`;

async function seedData(): Promise<void> {
  const db = await getDatabase();

  // Check if we already have notes
  const existing = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM notes'
  );
  if (existing && existing.count > 0) return;

  // IDs
  const folderId = 'seed-folder-general';
  const noteIds = {
    welcome: 'seed-note-welcome',
    knowledgeGraph: 'seed-note-knowledge-graph',
    studyTechniques: 'seed-note-study-techniques',
    projectIdeas: 'seed-note-project-ideas',
    markdownBasics: 'seed-note-markdown-basics',
  };
  const tagIds = {
    visualization: 'seed-tag-visualization',
    connections: 'seed-tag-connections',
    learning: 'seed-tag-learning',
    productivity: 'seed-tag-productivity',
    study: 'seed-tag-study',
    projects: 'seed-tag-projects',
    ideas: 'seed-tag-ideas',
    brainstorming: 'seed-tag-brainstorming',
    markdown: 'seed-tag-markdown',
    reference: 'seed-tag-reference',
    writing: 'seed-tag-writing',
    welcome: 'seed-tag-welcome',
    tutorial: 'seed-tag-tutorial',
  };

  const now = new Date();
  const day = (offset: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    return d.toISOString();
  };

  await db.withTransactionAsync(async () => {
    // Create folder
    await db.runAsync(
      'INSERT INTO folders (id, name, color, created_at) VALUES (?, ?, ?, ?)',
      [folderId, 'General', '#3B82F6', day(3)]
    );

    // Create tags
    const tags = [
      { id: tagIds.visualization, name: 'visualization', color: '#8B5CF6' },
      { id: tagIds.connections, name: 'connections', color: '#3B82F6' },
      { id: tagIds.learning, name: 'learning', color: '#22C55E' },
      { id: tagIds.productivity, name: 'productivity', color: '#F59E0B' },
      { id: tagIds.study, name: 'study', color: '#EF4444' },
      { id: tagIds.projects, name: 'projects', color: '#EC4899' },
      { id: tagIds.ideas, name: 'ideas', color: '#06B6D4' },
      { id: tagIds.brainstorming, name: 'brainstorming', color: '#F97316' },
      { id: tagIds.markdown, name: 'markdown', color: '#8B5CF6' },
      { id: tagIds.reference, name: 'reference', color: '#3B82F6' },
      { id: tagIds.writing, name: 'writing', color: '#22C55E' },
      { id: tagIds.welcome, name: 'welcome', color: '#F59E0B' },
      { id: tagIds.tutorial, name: 'tutorial', color: '#EF4444' },
    ];
    for (const tag of tags) {
      await db.runAsync(
        'INSERT INTO tags (id, name, color) VALUES (?, ?, ?)',
        [tag.id, tag.name, tag.color]
      );
    }

    // Create notes
    const notes = [
      {
        id: noteIds.welcome,
        title: 'Welcome to Your Second Brain',
        content: `# Welcome to Your Second Brain 🧠

This is a Personal Knowledge Management (PKM) app designed to help you organize and connect your ideas.

## Key Features

- **Markdown Notes**: Write in markdown with live preview
- **Bidirectional Links**: Connect notes using [[Note Title]] syntax
- **Tags & Folders**: Organize with flexible categorization
- **Knowledge Graph**: Visualize connections between notes
- **Offline First**: All data stored locally for privacy and speed
- **Search**: Full-text search across all your notes

## Getting Started

1. Create a new note using the + button
2. Use [[double brackets]] to link to other notes
3. Add tags and folders to organize your knowledge
4. Check the Knowledge Graph to see connections

Happy note-taking! 📝`,
        folder_id: folderId,
        is_pinned: 1,
        created_at: day(2),
        updated_at: day(2),
      },
      {
        id: noteIds.knowledgeGraph,
        title: 'Knowledge Graph',
        content: `# Knowledge Graph

The knowledge graph visualizes connections between your notes.

## How It Works

When you create links using [[Note Title]] syntax, the app tracks these connections. The Knowledge Graph displays them as an interactive network.

## Tips

- **Larger nodes** indicate more connections
- Tap on any node to open that note
- Look for clusters of related ideas
- Use links to create a web of knowledge

## Benefits

- See the big picture of your knowledge
- Discover unexpected connections
- Identify gaps in your understanding
- Review and revise more effectively

Related: [[Welcome to Your Second Brain]] [[Study Techniques]] [[Markdown Basics]]`,
        folder_id: folderId,
        is_pinned: 0,
        created_at: day(0),
        updated_at: day(0),
      },
      {
        id: noteIds.studyTechniques,
        title: 'Study Techniques',
        content: `# Study Techniques

Effective learning strategies for students.

## Spaced Repetition

Review material at increasing intervals:
- Day 1: Learn new material
- Day 3: First review
- Day 7: Second review
- Day 14: Third review
- Day 30: Fourth review

## Active Recall

Test yourself instead of passively re-reading:
- Close your notes and try to recall key concepts
- Use flashcards for key terms
- Teach concepts to someone else

## Interleaving

Mix different topics during study sessions rather than focusing on one subject at a time.

## The Feynman Technique

1. Choose a concept
2. Explain it in simple terms
3. Identify gaps in your understanding
4. Review and simplify

Related: [[Welcome to Your Second Brain]] [[Project Ideas]]`,
        folder_id: folderId,
        is_pinned: 0,
        created_at: day(0),
        updated_at: day(0),
      },
      {
        id: noteIds.projectIdeas,
        title: 'Project Ideas',
        content: `# Project Ideas 💡

Random project ideas to explore:

## App Ideas
- Task manager with time blocking
- Recipe organizer with meal planning
- Reading list tracker with notes
- Habit tracker with streaks

## Learning Projects
- Build a markdown parser from scratch
- Create a simple database engine
- Implement a basic search engine
- Design a personal wiki

## Creative Projects
- Digital garden website
- Interactive data visualization
- Generative art with code
- Music recommendation engine

Related: [[Study Techniques]] [[Markdown Basics]]`,
        folder_id: folderId,
        is_pinned: 0,
        created_at: day(0),
        updated_at: day(0),
      },
      {
        id: noteIds.markdownBasics,
        title: 'Markdown Basics',
        content: `# Markdown Basics

Markdown is a lightweight markup language for formatting text.

## Headings

Use # for headings:
- # H1
- ## H2
- ### H3

## Formatting

- **Bold** with \`**text**\`
- *Italic* with \`*text*\`
- ~~Strikethrough~~ with \`~~text~~\`
- \`Code\` with backticks

## Lists

Unordered:
- Item 1
- Item 2
- Item 3

Ordered:
1. First
2. Second
3. Third

## Links & Images

- Links: \`[text](url)\`
- Images: \`![alt](url)\`
- Wiki links: \`[[Note Title]]\`

## Blockquotes

> This is a blockquote
> It can span multiple lines

## Code Blocks

\`\`\`javascript
function hello() {
  console.log("Hello, World!");
}
\`\`\`

Related: [[Welcome to Your Second Brain]] [[Knowledge Graph]]`,
        folder_id: folderId,
        is_pinned: 1,
        created_at: day(1),
        updated_at: day(1),
      },
    ];

    for (const note of notes) {
      await db.runAsync(
        'INSERT INTO notes (id, title, content, folder_id, is_pinned, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [note.id, note.title, note.content, note.folder_id, note.is_pinned, note.created_at, note.updated_at]
      );
    }

    // Create note-tag associations
    const noteTagPairs = [
      [noteIds.welcome, tagIds.welcome],
      [noteIds.welcome, tagIds.tutorial],
      [noteIds.knowledgeGraph, tagIds.visualization],
      [noteIds.knowledgeGraph, tagIds.connections],
      [noteIds.studyTechniques, tagIds.learning],
      [noteIds.studyTechniques, tagIds.productivity],
      [noteIds.studyTechniques, tagIds.study],
      [noteIds.projectIdeas, tagIds.projects],
      [noteIds.projectIdeas, tagIds.ideas],
      [noteIds.projectIdeas, tagIds.brainstorming],
      [noteIds.markdownBasics, tagIds.markdown],
      [noteIds.markdownBasics, tagIds.reference],
      [noteIds.markdownBasics, tagIds.writing],
    ];

    for (const [noteId, tagId] of noteTagPairs) {
      await db.runAsync(
        'INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)',
        [noteId, tagId]
      );
    }

    // Create note links (bidirectional)
    const links = [
      // Welcome links to others
      [noteIds.knowledgeGraph, noteIds.welcome],
      [noteIds.knowledgeGraph, noteIds.studyTechniques],
      [noteIds.knowledgeGraph, noteIds.markdownBasics],
      [noteIds.studyTechniques, noteIds.welcome],
      [noteIds.studyTechniques, noteIds.projectIdeas],
      [noteIds.projectIdeas, noteIds.studyTechniques],
      [noteIds.projectIdeas, noteIds.markdownBasics],
      [noteIds.markdownBasics, noteIds.welcome],
      [noteIds.markdownBasics, noteIds.knowledgeGraph],
    ];

    for (const [source, target] of links) {
      await db.runAsync(
        'INSERT OR IGNORE INTO note_links (source_note_id, target_note_id) VALUES (?, ?)',
        [source, target]
      );
    }
  });
}

export async function initializeDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(CREATE_TABLES_SQL);
  await seedData();
}
