import { getDatabase } from './client';
import { generateId } from '@/src/utils/id-generator';
import type { Tag, CreateTagInput } from '@/src/types';

export interface TagWithCount extends Tag {
  note_count: number;
}

export async function getAllTags(): Promise<Tag[]> {
  const db = await getDatabase();
  return db.getAllAsync<Tag>('SELECT * FROM tags ORDER BY name ASC');
}

export async function getTagsWithNoteCounts(): Promise<TagWithCount[]> {
  const db = await getDatabase();
  return db.getAllAsync<TagWithCount>(`
    SELECT t.*,
      (SELECT COUNT(*) FROM note_tags nt
       INNER JOIN notes n ON n.id = nt.note_id
       WHERE nt.tag_id = t.id AND n.is_archived = 0
      ) as note_count
    FROM tags t
    ORDER BY t.name ASC
  `);
}

export async function getTagsForNote(noteId: string): Promise<Tag[]> {
  const db = await getDatabase();
  return db.getAllAsync<Tag>(
    'SELECT t.* FROM tags t INNER JOIN note_tags nt ON t.id = nt.tag_id WHERE nt.note_id = ? ORDER BY t.name',
    [noteId]
  );
}

export async function setNoteTags(noteId: string, tagIds: string[]): Promise<void> {
  const db = await getDatabase();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM note_tags WHERE note_id = ?', [noteId]);
    for (const tagId of tagIds) {
      await db.runAsync('INSERT INTO note_tags (note_id, tag_id) VALUES (?, ?)', [noteId, tagId]);
    }
  });
}

export async function createTag(input: CreateTagInput): Promise<string> {
  const db = await getDatabase();
  const id = generateId();
  await db.runAsync(
    'INSERT INTO tags (id, name, color) VALUES (?, ?, ?)',
    [id, input.name, input.color ?? '#3B82F6']
  );
  return id;
}

export async function updateTag(id: string, updates: Partial<CreateTagInput>): Promise<void> {
  const db = await getDatabase();
  const fields: string[] = [];
  const values: string[] = [];

  if (updates.name !== undefined) { fields.push('name = ?'); values.push(updates.name); }
  if (updates.color !== undefined) { fields.push('color = ?'); values.push(updates.color); }

  if (fields.length === 0) return;
  values.push(id);

  await db.runAsync(`UPDATE tags SET ${fields.join(', ')} WHERE id = ?`, values);
}

export async function deleteTag(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM tags WHERE id = ?', [id]);
}
