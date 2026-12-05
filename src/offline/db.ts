import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { LessonPlan, StemResource } from '../types/gradflow';

export interface SyncQueueItem {
  id: string;
  schoolId: string;
  entityType: 'lessonPlan';
  entityId: string;
  action: 'upsert' | 'delete';
  payload: LessonPlan;
  retries: number;
  queuedAt: number;
  lastError?: string;
}

interface GradFlowDB extends DBSchema {
  lessonPlans: {
    key: string;
    value: LessonPlan;
    indexes: { 'by-school': string };
  };
  cachedResources: {
    key: string;
    value: StemResource & { cachedAt: number };
    indexes: { 'by-school': string };
  };
  syncQueue: {
    key: string;
    value: SyncQueueItem;
    indexes: { 'by-school': string };
  };
}

let dbPromise: Promise<IDBPDatabase<GradFlowDB>> | null = null;

export function getOfflineDb(): Promise<IDBPDatabase<GradFlowDB>> {
  if (!dbPromise) {
    dbPromise = openDB<GradFlowDB>('gradflow-offline-v1', 1, {
      upgrade(database) {
        const lpStore = database.createObjectStore('lessonPlans', { keyPath: 'id' });
        lpStore.createIndex('by-school', 'schoolId');

        const resStore = database.createObjectStore('cachedResources', { keyPath: 'id' });
        resStore.createIndex('by-school', 'schoolId');

        const queueStore = database.createObjectStore('syncQueue', { keyPath: 'id' });
        queueStore.createIndex('by-school', 'schoolId');
      },
    });
  }
  return dbPromise;
}

export async function saveLessonPlansOffline(plans: LessonPlan[]): Promise<void> {
  const database = await getOfflineDb();
  const tx = database.transaction('lessonPlans', 'readwrite');
  for (const plan of plans) {
    await tx.store.put(plan);
  }
  await tx.done;
}

export async function getOfflineLessonPlans(schoolId: string): Promise<LessonPlan[]> {
  const database = await getOfflineDb();
  return database.getAllFromIndex('lessonPlans', 'by-school', schoolId);
}

export async function saveSingleLessonPlanOffline(plan: LessonPlan): Promise<void> {
  const database = await getOfflineDb();
  await database.put('lessonPlans', plan);
}

export async function deleteLessonPlanOffline(id: string): Promise<void> {
  const database = await getOfflineDb();
  await database.delete('lessonPlans', id);
}

export async function cacheResourceOffline(resource: StemResource): Promise<void> {
  const database = await getOfflineDb();
  await database.put('cachedResources', { ...resource, cachedAt: Date.now() });
}

export async function getCachedResourcesOffline(schoolId: string): Promise<Array<StemResource & { cachedAt: number }>> {
  const database = await getOfflineDb();
  return database.getAllFromIndex('cachedResources', 'by-school', schoolId);
}

export async function removeCachedResourceOffline(id: string): Promise<void> {
  const database = await getOfflineDb();
  await database.delete('cachedResources', id);
}
