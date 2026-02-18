import { getDatabase } from './client';
import { generateId } from '@/src/utils/id-generator';
import type { FolderWithCount, CreateFolderInput } from '@/src/types';

export async function getAllFolders(): Promise<FolderWithCount[]> {
  const db = await getDatabase();
  return db.getAllAsync<FolderWithCount>(`
    SELECT f.*,
      (SELECT COUNT(*) FROM notes WHERE folder_id = f.id AND is_archived = 0) as note_count,
      (SELECT COUNT(*) FROM folders WHERE parent_id = f.id) as subfolder_count
    FROM folders f
    ORDER BY f.name ASC
  `);
}

export async function getFoldersByParent(parentId: string | null): Promise<FolderWithCount[]> {
  const db = await getDatabase();
  if (parentId === null) {
    return db.getAllAsync<FolderWithCount>(`
      SELECT f.*,
        (SELECT COUNT(*) FROM notes WHERE folder_id = f.id AND is_archived = 0) as note_count,
        (SELECT COUNT(*) FROM folders WHERE parent_id = f.id) as subfolder_count
      FROM folders f
      WHERE f.parent_id IS NULL
      ORDER BY f.name ASC
    `);
  }
  return db.getAllAsync<FolderWithCount>(`
    SELECT f.*,
      (SELECT COUNT(*) FROM notes WHERE folder_id = f.id AND is_archived = 0) as note_count,
      (SELECT COUNT(*) FROM folders WHERE parent_id = f.id) as subfolder_count
    FROM folders f
    WHERE f.parent_id = ?
    ORDER BY f.name ASC
  `, [parentId]);
}

export async function getFolderById(id: string): Promise<FolderWithCount | null> {
  const db = await getDatabase();
  return db.getFirstAsync<FolderWithCount>(`
    SELECT f.*,
      (SELECT COUNT(*) FROM notes WHERE folder_id = f.id AND is_archived = 0) as note_count,
      (SELECT COUNT(*) FROM folders WHERE parent_id = f.id) as subfolder_count
    FROM folders f
    WHERE f.id = ?
  `, [id]);
}

export async function createFolder(input: CreateFolderInput): Promise<string> {
  const db = await getDatabase();
  const id = generateId();
  await db.runAsync(
    'INSERT INTO folders (id, name, parent_id, color) VALUES (?, ?, ?, ?)',
    [id, input.name, input.parent_id ?? null, input.color ?? '#6B7280']
  );
  return id;
}

export async function renameFolder(id: string, name: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE folders SET name = ? WHERE id = ?', [name, id]);
}

export async function deleteFolder(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM folders WHERE id = ?', [id]);
}
