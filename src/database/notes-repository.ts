import { getDatabase } from './client';
import { generateId } from '@/src/utils/id-generator';
import type { Note, CreateNoteInput, UpdateNoteInput } from '@/src/types';

export async function getAllNotes(includeArchived = false): Promise<Note[]> {
  const db = await getDatabase();
  const query = includeArchived
    ? 'SELECT * FROM notes ORDER BY is_pinned DESC, updated_at DESC'
    : 'SELECT * FROM notes WHERE is_archived = 0 ORDER BY is_pinned DESC, updated_at DESC';
  return db.getAllAsync<Note>(query);
}

export async function getFavoriteNotes(): Promise<Note[]> {
  const db = await getDatabase();
  return db.getAllAsync<Note>(
    'SELECT * FROM notes WHERE is_pinned = 1 AND is_archived = 0 ORDER BY updated_at DESC'
  );
}

export async function getNotesByFolder(folderId: string): Promise<Note[]> {
  const db = await getDatabase();
  return db.getAllAsync<Note>(
    'SELECT * FROM notes WHERE folder_id = ? AND is_archived = 0 ORDER BY is_pinned DESC, updated_at DESC',
    [folderId]
  );
}

export async function getNoteById(id: string): Promise<Note | null> {
  const db = await getDatabase();
  return db.getFirstAsync<Note>('SELECT * FROM notes WHERE id = ?', [id]);
}

export async function createNote(input: CreateNoteInput): Promise<string> {
  const db = await getDatabase();
  const id = generateId();
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO notes (id, title, content, folder_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [id, input.title, input.content, input.folder_id ?? null, now, now]
  );
  return id;
}

export async function updateNote(input: UpdateNoteInput): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];

  if (input.title !== undefined) { fields.push('title = ?'); values.push(input.title); }
  if (input.content !== undefined) { fields.push('content = ?'); values.push(input.content); }
  if (input.folder_id !== undefined) { fields.push('folder_id = ?'); values.push(input.folder_id); }
  if (input.is_pinned !== undefined) { fields.push('is_pinned = ?'); values.push(input.is_pinned); }
  if (input.is_archived !== undefined) { fields.push('is_archived = ?'); values.push(input.is_archived); }

  if (fields.length === 0) return;

  fields.push('updated_at = ?');
  values.push(new Date().toISOString());
  values.push(input.id);

  await db.runAsync(`UPDATE notes SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM notes WHERE id = ?', [id]);
}

export async function searchNotes(query: string): Promise<Note[]> {
  const db = await getDatabase();
  if (!query.trim()) return [];

  const ftsQuery = query.trim().split(/\s+/).map(w => `"${w}"*`).join(' ');
  return db.getAllAsync<Note>(
    `SELECT n.* FROM notes n
     INNER JOIN notes_fts fts ON n.rowid = fts.rowid
     WHERE notes_fts MATCH ?
     AND n.is_archived = 0
     ORDER BY rank`,
    [ftsQuery]
  );
}

export async function searchNotesWithFilters(
  query: string,
  tagIds: string[],
  folderId: string | null,
  includeArchived: boolean
): Promise<Note[]> {
  const db = await getDatabase();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (!includeArchived) {
    conditions.push('n.is_archived = 0');
  }

  if (query.trim()) {
    const ftsQuery = query.trim().split(/\s+/).map(w => `"${w}"*`).join(' ');
    conditions.push('n.rowid IN (SELECT rowid FROM notes_fts WHERE notes_fts MATCH ?)');
    params.push(ftsQuery);
  }

  if (folderId) {
    conditions.push('n.folder_id = ?');
    params.push(folderId);
  }

  if (tagIds.length > 0) {
    const placeholders = tagIds.map(() => '?').join(',');
    conditions.push(`n.id IN (
      SELECT nt.note_id FROM note_tags nt
      WHERE nt.tag_id IN (${placeholders})
      GROUP BY nt.note_id
      HAVING COUNT(DISTINCT nt.tag_id) = ?
    )`);
    params.push(...tagIds, tagIds.length);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  return db.getAllAsync<Note>(
    `SELECT n.* FROM notes n ${whereClause} ORDER BY n.is_pinned DESC, n.updated_at DESC`,
    params
  );
}

export async function getNoteCount(): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM notes WHERE is_archived = 0'
  );
  return result?.count ?? 0;
}

export async function searchNotesByTag(tagId: string): Promise<Note[]> {
  const db = await getDatabase();
  return db.getAllAsync<Note>(
    `SELECT n.* FROM notes n
     INNER JOIN note_tags nt ON n.id = nt.note_id
     WHERE nt.tag_id = ? AND n.is_archived = 0
     ORDER BY n.updated_at DESC`,
    [tagId]
  );
}
