// ─── Database Row Types ─────────────────────────────────────────

export interface Note {
  id: string;
  title: string;
  content: string;
  folder_id: string | null;
  created_at: string;
  updated_at: string;
  is_pinned: number; // 0 or 1
  is_archived: number; // 0 or 1
}

export interface Folder {
  id: string;
  name: string;
  parent_id: string | null;
  color: string;
  created_at: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface NoteTag {
  note_id: string;
  tag_id: string;
}

export interface NoteLink {
  source_note_id: string;
  target_note_id: string;
}

// ─── Derived / View Types ───────────────────────────────────────

export interface NoteWithMeta extends Note {
  tags: Tag[];
  folder_name: string | null;
  backlink_count: number;
}

export interface FolderWithCount extends Folder {
  note_count: number;
  subfolder_count: number;
}

// ─── Input Types ────────────────────────────────────────────────

export interface CreateNoteInput {
  title: string;
  content: string;
  folder_id?: string | null;
  tag_ids?: string[];
}

export interface UpdateNoteInput {
  id: string;
  title?: string;
  content?: string;
  folder_id?: string | null;
  is_pinned?: number;
  is_archived?: number;
}

export interface CreateFolderInput {
  name: string;
  parent_id?: string | null;
  color?: string;
}

export interface CreateTagInput {
  name: string;
  color?: string;
}

// ─── Search Types ───────────────────────────────────────────────

export interface SearchFilters {
  query: string;
  tag_ids: string[];
  folder_id: string | null;
  include_archived: boolean;
}

// ─── Editor Types ───────────────────────────────────────────────

export type EditorMode = 'edit' | 'preview';

// ─── Wiki Link Types ────────────────────────────────────────────

export interface ParsedWikiLink {
  raw: string;
  title: string;
  start: number;
  end: number;
}
