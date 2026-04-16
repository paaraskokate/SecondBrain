import { getDatabase } from './client';
import type { Note } from '@/src/types';

export async function syncNoteLinks(noteId: string, linkedNoteIds: string[]): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM note_links WHERE source_note_id = ?', [noteId]);
    for (const targetId of linkedNoteIds) {
      if (targetId !== noteId) {
        await db.runAsync(
          'INSERT OR IGNORE INTO note_links (source_note_id, target_note_id) VALUES (?, ?)',
          [noteId, targetId]
        );
      }
    }
  });
}

export async function getBacklinks(noteId: string): Promise<Note[]> {
  const db = await getDatabase();
  return db.getAllAsync<Note>(
    `SELECT n.* FROM notes n
     INNER JOIN note_links nl ON n.id = nl.source_note_id
     WHERE nl.target_note_id = ?
     ORDER BY n.updated_at DESC`,
    [noteId]
  );
}

export async function getForwardLinks(noteId: string): Promise<Note[]> {
  const db = await getDatabase();
  return db.getAllAsync<Note>(
    `SELECT n.* FROM notes n
     INNER JOIN note_links nl ON n.id = nl.target_note_id
     WHERE nl.source_note_id = ?
     ORDER BY n.title ASC`,
    [noteId]
  );
}

export async function resolveNoteTitleMap(): Promise<Map<string, string>> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ id: string; title: string }>(
    'SELECT id, title FROM notes WHERE is_archived = 0'
  );
  const map = new Map<string, string>();
  for (const row of rows) {
    map.set(row.title.toLowerCase(), row.id);
  }
  return map;
}

export interface GraphLink {
  source_note_id: string;
  target_note_id: string;
}

export async function getAllLinks(): Promise<GraphLink[]> {
  const db = await getDatabase();
  return db.getAllAsync<GraphLink>(
    'SELECT source_note_id, target_note_id FROM note_links'
  );
}

export async function getLinkCount(): Promise<number> {
  const db = await getDatabase();
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM note_links'
  );
  return result?.count ?? 0;
}
