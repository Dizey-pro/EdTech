import { getOfflineDb, type SyncQueueItem } from './db';

export async function enqueueSyncItem(item: SyncQueueItem): Promise<void> {
  const db = await getOfflineDb();
  await db.put('syncQueue', item);
}

export async function listPendingSyncItems(schoolId: string): Promise<SyncQueueItem[]> {
  const db = await getOfflineDb();
  return db.getAllFromIndex('syncQueue', 'by-school', schoolId);
}

export async function removeSyncItem(id: string): Promise<void> {
  const db = await getOfflineDb();
  await db.delete('syncQueue', id);
}

export async function markSyncItemRetry(item: SyncQueueItem, errorMessage: string): Promise<void> {
  const db = await getOfflineDb();
  await db.put('syncQueue', {
    ...item,
    retries: item.retries + 1,
    lastError: errorMessage,
  });
}
